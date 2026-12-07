// Arbitrages : tickets de l'état et panier. Une ligne à copier par projet ; rien n'est envoyé, écrit ni gardé hors de la page.
import { panier, choixDe, exigeOui, sansOptions } from './actions/actions.mjs';

const OU = 'terminal PowerShell ; -Source samm attend la livraison K28c de la trousse';
// Sans caractère de contrôle ni de direction : ce qui est lu avant un OUI ne doit pas être réordonné.
const lu = v => (v !== null && typeof v === 'object' ? JSON.stringify(v) : String(v ?? 'n/d')).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ');

const outils = doc => {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const bouton = (texte, action, classe = '') => {
    const b = el('button', texte, classe);
    b.type = 'button';
    b.addEventListener('click', () => action(b));
    return b;
  };
  return { el, bouton };
};

// Champs d'une réponse (aussi dans le menu d'un nœud) : `saisie` est remplie, `modifie` dit qu'elle a changé.
export function champs(doc, ticket, saisie, modifie = () => {}) {
  const { el, bouton } = outils(doc);
  const champ = (cle, libelle) => {
    const i = el('input');
    i.value = saisie[cle] ?? '';
    i.addEventListener('input', () => { saisie[cle] = i.value; modifie(); });
    return el('label', libelle, '', i);
  };
  const choix = choixDe(ticket);
  const boutons = choix.map(o => bouton(`${lu(o.code)} : ${lu(o.texte)}`, b => {
    const change = saisie.choix !== o.code;
    saisie.choix = o.code;
    for (const autre of boutons) autre.setAttribute('aria-pressed', String(autre === b));
    b.classList.remove('flash');
    void b.offsetWidth; // relance l'animation
    b.classList.add('flash');
    if (change) modifie();
  }, 'choix'));
  choix.forEach((o, i) => boutons[i].setAttribute('aria-pressed', String(saisie.choix !== undefined && saisie.choix === o.code)));
  return [el('p', lu(ticket.question)), ...boutons,
    ...(!ticket.valeur_a_donner ? [] : sansOptions(ticket) ? [champ('valeur', 'Valeur, facultative (ex. D-xx) ')]
      : [el('p', 'valeur à donner', 'a-donner'), champ('valeur', 'Valeur à donner (ex. D-xx) ')]),
    ...(exigeOui(ticket) ? [champ('oui', 'Ticket C : taper OUI ')] : [])];
}

const memoires = new WeakMap();

function installer(doc, boite) {
  const { el, bouton } = outils(doc);
  const liste = el('div', '', 'tickets'), compteur = el('h2'), avis = el('p', '', 'refus'), lignes = el('div');
  const bas = el('div', '', 'panier', compteur, avis, lignes);
  bas.setAttribute('aria-live', 'polite');
  boite.append(liste, bas);
  const ajoutes = new Map(); // clé projet + ticket -> entrée du panier, sa signature et de quoi la défaire
  const fiches = new Map(); // signature -> fiche : un ticket inchangé garde la sienne, donc sa saisie
  let vu = '', compte = 0;

  function peindrePanier() {
    const n = ajoutes.size;
    compteur.textContent = `Panier (${n})`;
    if (n !== compte) {
      compte = n;
      compteur.classList.remove('impulsion');
      void compteur.offsetWidth; // relance l'animation
      compteur.classList.add('impulsion');
    }
    lignes.replaceChildren(...panier([...ajoutes.values()]).flatMap(({ ligne }) => [
      el('code', ligne), el('p', OU, 'ou'),
      bouton('Copier', b => new Promise(ok => ok(doc.defaultView.navigator.clipboard.writeText(ligne)))
        .then(() => { b.textContent = 'Copié'; }, () => { b.textContent = 'Copie refusée : sélectionner la ligne'; })),
    ]));
  }

  function fiche(projet, ticket, signature) {
    const cle = JSON.stringify([projet, ticket.id]);
    const saisie = {};
    const refus = el('p', '', 'refus');
    refus.setAttribute('aria-live', 'polite');
    const defaire = () => {
      ajouter.textContent = 'Ajouter au panier';
      // Seulement sa propre entrée : deux tickets de même identifiant partagent la clé.
      if (ajoutes.get(cle)?.signature === signature && ajoutes.delete(cle)) peindrePanier();
    };
    const ajouter = bouton('Ajouter au panier', () => {
      const entree = { projet, ticket, ...saisie };
      try { panier([entree]); } catch (e) { refus.textContent = `Refusé : ${e.message}`; return; }
      refus.textContent = '';
      avis.textContent = '';
      ajoutes.get(cle)?.defaire();
      ajoutes.set(cle, { ...entree, signature, defaire });
      ajouter.textContent = 'Dans le panier';
      peindrePanier();
    });
    return el('article', '', exigeOui(ticket) ? 'ticket critique' : 'ticket',
      el('h3', `${lu(ticket.id)} (${lu(ticket.classe)})`),
      ...champs(doc, ticket, saisie, () => { refus.textContent = ''; defaire(); }), ajouter, refus);
  }

  return (projet, tickets) => {
    const signature = JSON.stringify([projet, tickets]);
    if (signature !== vu) { // rien n'est refait sans changement : saisie et focus survivent à la relecture
      vu = signature;
      const presents = new Map(tickets.map(t => [JSON.stringify([projet, t]), t]));
      const retires = [...ajoutes].filter(([, e]) => !presents.has(e.signature));
      for (const [cle] of retires) ajoutes.delete(cle);
      // L'avis reste jusqu'au prochain ajout ou au prochain retrait.
      if (retires.length) avis.textContent = `${retires.map(([, e]) => lu(e.ticket.id)).join(', ')} : retiré du panier, ticket modifié ou clos`;
      for (const s of fiches.keys()) if (!presents.has(s)) fiches.delete(s);
      for (const [s, t] of presents) if (!fiches.has(s)) fiches.set(s, fiche(projet, t, s));
      const actif = doc.activeElement; // replacer une fiche lui retire le focus
      liste.replaceChildren(...[...presents.keys()].map(s => fiches.get(s)));
      if (actif?.isConnected) actif.focus({ preventScroll: true });
      peindrePanier();
    }
    boite.hidden = !tickets.length && !avis.textContent;
  };
}

export function arbitrer(doc, boite, etat) {
  if (!etat) return; // lecture en échec sans état : rien ne change
  let peindre = memoires.get(boite);
  if (!peindre) memoires.set(boite, peindre = installer(doc, boite));
  const depot = etat.portee === 'depot';
  peindre(depot ? etat.projet.nom : null, depot ? etat.tickets.filter(Boolean) : []);
}
