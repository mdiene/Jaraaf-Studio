// Panneau du paquet (B12-2) : détail et actions. Texte lu par textContent ; la seule requête lit la table, en même origine.
import { ETATS } from './plan.mjs';
import { liste, texte } from './lots.mjs';
import { ligne } from './actions/plan.mjs';
import { sessions } from './sessions.mjs';
import { section as session, duPaquet } from './plan-sessions.mjs';
import { installerVueLot } from './vue-lot.mjs';

// Même règle que web/arbitrages.mjs : un texte de ticket ne se lit pas réordonné.
const net = v => texte(v).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ');
const coupe = t => /coupe-circuit/i.test(texte(t.question));

export const cleDe = p => `${p.id}\n${p.titre}\n${p.package}`;

export function detail(etat, paquet) {
  const noms = new Set(paquet.lots.map(l => l.nom));
  const branches = liste(etat.branches).filter(b => noms.has(b.lot));
  const tickets = liste(etat.tickets).filter(t => noms.has(t.lot || t.id));
  const blocages = paquet.lots.filter(l => l.etat === 'bloque').flatMap(l => {
    const raisons = [
      ...liste(branches.find(b => b.lot === l.nom)?.etapes).filter(e => e.etat === 'echec').map(e => `étape ${net(String(e.n))} en échec`),
      ...tickets.filter(t => (t.lot || t.id) === l.nom && (t.classe === 'C' || coupe(t)))
        .map(t => `${t.classe === 'C' ? 'ticket C' : 'coupe-circuit'} ${net(t.id)}`),
    ];
    return (raisons.length ? raisons : ['bloqué selon le plan']).map(r => `${l.nom} : ${r}`);
  });
  const critiques = tickets.filter(t => t.classe === 'C').map(t => net(t.id));
  return {
    titre: net(paquet.titre),
    resume: `${ETATS[paquet.etat]} · ${paquet.pct} %`,
    lots: paquet.lots.map(l => `${net(l.nom)} : ${ETATS[l.etat]}${l.agent === 'n/d' ? '' : ` · agent ${net(l.agent)}`}`),
    blocages: blocages.map(net),
    preuves: [...new Set(branches.flatMap(b => liste(b.etapes)).flatMap(e => liste(e.cases)).map(c => c.preuve)
      .filter(p => typeof p === 'string' && p).map(net))],
    tickets: tickets.map(t => `${net(t.id)} (classe ${net(t.classe)}) : ${net(t.question)}`),
    critiques,
    noeud: critiques.length ? 'm' : paquet.etat === 'bloque' ? 'g' : 's',
  };
}

const lireTable = () => fetch(new URL('actions/autorisations.json', import.meta.url), { redirect: 'error' })
  .then(r => r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)));

// `retour(cle)` rend le focus au paquet quitté. Rend { noeud, ouvrir, rafraichir, cacher }.
export function installerPanneau(doc, el, retour, charger = lireTable) {
  const bouton = (nom, action) => {
    const b = el('button', nom);
    b.type = 'button';
    b.onclick = () => action(b);
    return b;
  };
  const panneau = el('aside');
  panneau.id = 'plan-panneau';
  panneau.hidden = true;
  panneau.setAttribute('role', 'dialog');
  panneau.setAttribute('tabindex', '-1'); // un clic sur son texte garde le focus dedans, donc Échap
  const titre = el('h2'), place = el('div'), sortie = el('div');
  sortie.setAttribute('aria-live', 'polite');
  let etat = null, modele = null, cle = null, vu = '', table = null, charge = false, saisie = '';

  const cacher = () => {
    vueLot?.cacher(); // la vue du lot ne survit pas au panneau qui l'a ouverte
    cle = null;
    vu = '';
    panneau.hidden = true;
    place.replaceChildren();
    sortie.replaceChildren();
  };
  const fermer = () => {
    const quittee = cle;
    cacher();
    retour(quittee);
  };
  const x = bouton('Fermer', fermer);
  let origine = null; // bouton « Vue du lot » d'où l'on vient
  const vueLot = installerVueLot(el, () => (origine?.isConnected ? origine : x).focus?.({ preventScroll: true }), doc); // overlay fixe : le panneau reste ouvert dessous
  panneau.append(el('header', '', '', titre, x), place, sortie, vueLot.noeud);
  panneau.onkeydown = e => {
    if (e.key !== 'Escape') return;
    e.stopPropagation(); // le graphe et sa fenêtre gardent leur propre Échap
    fermer();
  };

  const refus = message => sortie.replaceChildren(el('p', `Refusé : ${message}`, 'refus'));
  function preparer(action, p) {
    if (!table) return refus(charge ? 'table des autorisations en cours de lecture, recommencer' : 'table des autorisations illisible');
    let r;
    try {
      r = ligne(action, { projet: etat.projet?.nom, id: p.id, titre: p.titre, enAvant: p.enAvant, releve: modele.releve, kit: etat.trousse?.kit, texte: saisie }, table);
    } catch (e) {
      return refus(e.message);
    }
    sortie.replaceChildren(el('code', r.ligne), el('p', r.ou, 'ou'), el('p', r.libelle, 'ou'),
      // Sans presse-papiers (HTTP hors localhost), l'erreur est synchrone : la promesse l'attrape.
      bouton('Copier', b => new Promise(ok => ok(doc.defaultView.navigator.clipboard.writeText(r.ligne)))
        .then(() => { b.textContent = 'Copié'; }, () => { b.textContent = 'Copie refusée : sélectionner la ligne'; })));
  }

  function arbitrer(id) {
    const fiche = [...doc.querySelectorAll?.('#arbitrages article') ?? []].find(a => a.querySelector('h3').textContent.startsWith(`${id} (`));
    if (!fiche) return refus('fiche d’arbitrage absente de la page');
    cacher();
    fiche.scrollIntoView({ block: 'center' });
    fiche.querySelector('button')?.focus({ preventScroll: true });
  }

  function localiser(id) {
    const n = doc.querySelector?.(`.noeud[data-id="${id}"]`);
    if (!n) return refus('graphe absent de la page');
    cacher();
    n.scrollIntoView({ block: 'center' });
    // Un clic sur un nœud déjà choisi le relâcherait.
    if (n.getAttribute('aria-pressed') !== 'true') n.dispatchEvent(new doc.defaultView.MouseEvent('click', { bubbles: true }));
    n.focus?.({ preventScroll: true });
  }

  const section = (nom, lignes, balise = 'li') => lignes.length ? [el('h3', nom), el('ul', '', '', ...lignes.map(t => el(balise, t)))] : [];

  function peindre() {
    const p = modele?.paquets.find(q => cleDe(q) === cle);
    if (!p) return cacher();
    const d = detail(etat, p);
    const lues = sessions(etat);
    const siennes = duPaquet(lues.sessions, p, modele.paquets);
    const signature = JSON.stringify([d, p.enAvant, modele.releve, etat.trousse?.kit, etat.projet?.nom, lues.releve, siennes]);
    if (signature === vu) return; // la saisie et la ligne préparée survivent à la relecture
    vu = signature;
    const actif = doc.activeElement; // refaire le contenu détruit l'élément focalisé : on rend le focus
    const perdu = place.contains?.(actif) || sortie.contains?.(actif);
    sortie.replaceChildren();
    titre.textContent = d.titre;
    panneau.setAttribute('aria-label', `Paquet ${d.titre}`);
    const champ = el('input');
    champ.value = saisie;
    champ.oninput = () => { saisie = champ.value; sortie.replaceChildren(); };
    place.replaceChildren(
      el('p', d.resume),
      ...session(el, lues, siennes),
      ...section('Lots', d.lots),
      ...section('Blocage', d.blocages),
      ...section('Preuves', d.preuves),
      ...section('Tickets liés', d.tickets),
      el('h3', 'Actions'),
      el('div', '', 'actions',
        modele.releve ? bouton(p.enAvant ? 'Retirer de l’avant' : 'Mettre en avant', () => preparer('priorite', p))
          : el('p', 'Plan non relevé : pas d’entrée de file à mettre en avant.'),
        ...d.critiques.map(id => bouton(`Arbitrer ${id}`, () => arbitrer(id))),
        ...p.lots.map(l => bouton(`Vue du lot ${net(l.nom)}`, b => { origine = b; vueLot.ouvrir(l.nom); })),
        bouton('Localiser dans le graphe', () => localiser(d.noeud)),
        bouton('Voir les tickets', () => preparer('chercher', p)),
        el('label', 'Remarque ', '', champ),
        bouton('Remarque à Bëkk-néeg', () => preparer('remarque', p))));
    if (perdu) (actif.tagName === 'INPUT' ? champ : x).focus({ preventScroll: true });
  }

  return {
    noeud: panneau,
    cacher,
    ouvrir(p) {
      vueLot.cacher();
      cle = cleDe(p);
      vu = '';
      saisie = '';
      panneau.hidden = false;
      panneau.scrollTop = 0;
      peindre();
      x.focus?.({ preventScroll: true });
      // Table lue à la première ouverture ; un échec se redit à l'action et se retente à l'ouverture suivante.
      if (!table && !charge) {
        charge = true;
        charger().then(t => { table = t; }, () => {}).finally(() => { charge = false; });
      }
    },
    rafraichir(nouvelEtat, nouveauModele) {
      etat = nouvelEtat;
      modele = nouveauModele;
      vueLot.rafraichir(nouvelEtat);
      if (cle !== null) peindre();
    },
  };
}
