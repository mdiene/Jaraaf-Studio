// Focus, menu, inspecteur et console. Tout texte lu passe par textContent ; rien n'est envoyé ni écrit.
import { NOEUDS, ARETES, arete } from './graphe.mjs';
import { commande, menu, DEFAUT } from './actions/actions.mjs';

const lu = v => v !== null && typeof v === 'object' ? JSON.stringify(v) : String(v ?? 'n/d');
const nom = id => NOEUDS.find(n => n.id === id)?.nom ?? lu(id);
const phrase = f => `${nom(f.de)} → ${nom(f.vers)} : ${lu(f.etiquette)} (${lu(f.type)})`;
const surArete = (etat, cle) => etat.flux.filter(f => arete(f.de, f.vers)?.cle === cle);

export const basculer = (avant, apres) => JSON.stringify(avant) === JSON.stringify(apres) ? null : apres;

// Ce qui reste plein pendant le focus.
export function lies(sel) {
  const aretes = sel.flux ? [sel.flux.split('|')] : ARETES.filter(a => a.includes(sel.noeud));
  return { noeuds: new Set([...(sel.noeud ? [sel.noeud] : []), ...aretes.flat()]), aretes: new Set(aretes.map(a => a.join('|'))) };
}

// Contenu de l'inspecteur, de la console et du menu ; null si la sélection n'existe plus.
export function fiche(etat, sel) {
  if (etat?.portee !== 'depot' || !sel) return null;
  if (sel.flux) {
    const flux = surArete(etat, sel.flux);
    if (!flux.length) return null;
    return {
      titre: `${nom(flux[0].de)} → ${nom(flux[0].vers)}`,
      parametres: flux.flatMap(f => [['émetteur', nom(f.de)], ['récepteur', nom(f.vers)], ['contenu', lu(f.etiquette)], ['statut', lu(f.type)]]),
      flux: [],
      json: JSON.stringify(flux, null, 2),
      entrees: [...new Set(flux.map(f => f.vers))].flatMap(id => menu(etat, id)),
    };
  }
  const n = NOEUDS.find(n => n.id === sel.noeud);
  if (!n) return null;
  const acteur = etat.acteurs.find(a => a.id === n.id);
  const lus = Object.entries(acteur ?? { etat: 'inconnu' }).filter(([k]) => k !== 'id' && k !== 'nom');
  return {
    titre: n.nom,
    parametres: [['nom', n.nom], ['type', n.prevu ? 'prévu' : 'acteur'], ['rôle', n.role], ...lus.map(([k, v]) => [k, lu(v)])],
    flux: etat.flux.filter(f => f.de === n.id || f.vers === n.id).map(phrase),
    json: JSON.stringify(acteur ?? { id: n.id }, null, 2),
    entrees: menu(etat, n.id),
  };
}

export function preparer(entree, saisie = {}) {
  try {
    return { ligne: commande(entree.action, { ...entree.args, ...saisie }), ou: entree.ou };
  } catch (e) {
    return { erreur: e.message };
  }
}

export function brancher(doc, { menu: boite, inspecteur, console: terminal }) {
  let etat = null, graphe = null, sel = null, sortie = null, vuMenu = '', aFocaliser = null;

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
  const poserSortie = s => { sortie = s; peindreConsole(fiche(etat, sel)); };

  function formulaire(e) {
    const { ticket } = e.args;
    const saisie = {};
    const champ = (cle, libelle) => {
      const i = el('input');
      i.addEventListener('input', () => { saisie[cle] = i.value; });
      return el('label', libelle, '', i);
    };
    const choix = [...(Array.isArray(ticket.options) ? ticket.options : []), { code: DEFAUT, texte: lu(ticket.defaut) }];
    const boutons = choix.map(o => bouton(`${lu(o?.code)} : ${lu(o?.texte)}`, b => {
      saisie.choix = o?.code;
      for (const autre of boutons) autre.setAttribute('aria-pressed', String(autre === b));
      b.classList.remove('flash');
      void b.offsetWidth; // relance l'animation
      b.classList.add('flash');
    }, 'choix'));
    return el('details', '', '', el('summary', e.libelle), el('div', '', 'formulaire',
      el('p', lu(ticket.question)), ...boutons,
      ...(ticket.valeur_a_donner ? [champ('valeur', 'Valeur à donner ')] : []),
      ...(['R', 'S', 'J'].includes(ticket.classe) ? [] : [champ('oui', 'Ticket C : taper OUI ')]),
      bouton('Préparer la ligne', () => poserSortie(preparer(e, saisie)))));
  }

  function peindreMenu(entrees) {
    const action = e => bouton(e.libelle, () => poserSortie(preparer(e)));
    const preuves = entrees.filter(e => e.action === 'preuve').map((e, i) => {
      const li = el('li', '', '', action(e));
      li.style.animationDelay = `${i * 30}ms`;
      return li;
    });
    boite.replaceChildren(
      ...entrees.filter(e => e.action !== 'preuve').map(e => e.action === 'repondre' ? formulaire(e) : action(e)),
      ...(preuves.length ? [el('details', '', 'tiroir', el('summary', `Voir la preuve (${preuves.length})`), el('div', '', 'contenu', el('ul', '', '', ...preuves)))] : []),
      ...(entrees.length ? [] : [el('p', 'Aucune action')]));
  }

  function placerMenu() {
    const ancre = graphe.querySelector(sel.flux ? `[data-touche="${sel.flux}"]` : `.noeud[data-id="${sel.noeud}"]`);
    if (!ancre) return;
    const r = ancre.getBoundingClientRect(), vue = doc.defaultView;
    boite.style.left = `${Math.max(8, r.left + vue.scrollX)}px`;
    boite.style.top = `${r.bottom + vue.scrollY + 6}px`;
  }

  function peindreConsole(f) {
    if (!f) return;
    const copier = sortie?.ligne ? bouton('Copier', b => doc.defaultView.navigator.clipboard.writeText(sortie.ligne)
      .then(() => { b.textContent = 'Copié'; }, () => { b.textContent = 'Copie refusée : sélectionner la ligne'; })) : null;
    terminal.replaceChildren(...[
      sortie?.ligne ? el('code', sortie.ligne) : null,
      sortie?.ligne ? el('p', sortie.ou, 'ou') : null,
      sortie?.erreur ? el('p', `Refusé : ${sortie.erreur}`, 'refus') : null,
      copier,
      el('pre', f.json),
    ].filter(Boolean));
  }

  function appliquer() {
    const l = sel ? lies(sel) : null;
    graphe.classList.toggle('focus', l !== null);
    for (const g of graphe.querySelectorAll('.noeud')) {
      g.classList.toggle('lie', !!l?.noeuds.has(g.getAttribute('data-id')));
      g.setAttribute('aria-pressed', String(sel?.noeud === g.getAttribute('data-id')));
    }
    for (const x of graphe.querySelectorAll('.arete, .paquets > *')) {
      x.classList.toggle('lie', !!l?.aretes.has(x.getAttribute('data-arete') ?? x.getAttribute('data-flux')));
    }
  }

  function peindre() {
    const f = graphe ? fiche(etat, sel) : null;
    if (!f) sel = null;
    doc.body.classList.toggle('inspecte', !!f);
    boite.hidden = inspecteur.hidden = terminal.hidden = !f;
    if (graphe) appliquer();
    if (!f) { vuMenu = ''; return; }
    inspecteur.replaceChildren(
      bouton('Fermer', () => choisir(null)),
      el('h2', f.titre),
      el('dl', '', '', ...f.parametres.flatMap(([k, v]) => [el('dt', k), el('dd', v)])),
      ...(f.flux.length ? [el('h3', 'Flux'), el('ul', '', '', ...f.flux.map(t => el('li', t)))] : []));
    // Le menu n'est refait que si ses entrées changent : la saisie en cours survit à la relecture.
    const signature = JSON.stringify([sel, f.entrees]);
    if (signature !== vuMenu) { vuMenu = signature; peindreMenu(f.entrees); }
    peindreConsole(f);
    placerMenu();
  }

  function choisir(nouvelle) {
    sel = nouvelle && basculer(sel, nouvelle);
    peindre();
  }

  function cible(depuis) {
    const n = depuis.closest('.noeud');
    if (n) return { noeud: n.getAttribute('data-id') };
    const a = depuis.closest('[data-touche], [data-flux], [data-arete]');
    const cle = a && (a.getAttribute('data-touche') ?? a.getAttribute('data-flux') ?? a.getAttribute('data-arete'));
    return cle && surArete(etat, cle).length ? { flux: cle } : null;
  }

  const surligner = (e, actif) => {
    const cle = cible(e.target)?.flux;
    if (cle) graphe.querySelector(`.arete[data-arete="${cle}"]`).classList.toggle('survol', actif);
  };

  // Le SVG est neuf à chaque relecture : zones cliquables, clavier et écouteurs sont reposés.
  function decorer() {
    for (const g of graphe.querySelectorAll('.noeud')) {
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', g.querySelector('title').textContent);
    }
    const premier = graphe.querySelector('.noeud');
    for (const cle of new Set(etat.flux.map(f => arete(f.de, f.vers)?.cle).filter(Boolean))) {
      const detail = surArete(etat, cle).map(phrase).join(' ; ');
      const zone = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      const d = graphe.querySelector(`.arete[data-arete="${cle}"]`).getAttribute('d');
      for (const [k, v] of Object.entries({ class: 'touche', d, 'data-touche': cle, tabindex: '0', role: 'button', 'aria-label': detail })) {
        zone.setAttribute(k, v);
      }
      const titre = doc.createElementNS('http://www.w3.org/2000/svg', 'title');
      titre.textContent = detail;
      zone.append(titre);
      graphe.insertBefore(zone, premier);
    }
    graphe.addEventListener('click', e => choisir(cible(e.target)));
    graphe.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      choisir(cible(e.target));
    });
    graphe.addEventListener('pointerover', e => surligner(e, true));
    graphe.addEventListener('pointerout', e => surligner(e, false));
  }

  doc.addEventListener('keydown', e => { if (e.key === 'Escape' && sel) choisir(null); });

  return {
    avantRendu() {
      const actif = doc.activeElement;
      aFocaliser = null;
      for (const attribut of ['data-id', 'data-touche']) {
        const v = graphe?.contains(actif) ? actif.getAttribute(attribut) : null;
        if (v) aFocaliser = `[${attribut}="${v}"]`;
      }
    },
    rafraichir(nouvelEtat, nouveauGraphe) {
      etat = nouvelEtat;
      graphe = nouveauGraphe;
      if (graphe) decorer();
      peindre();
      if (graphe && aFocaliser) graphe.querySelector(aFocaliser)?.focus();
    },
  };
}
