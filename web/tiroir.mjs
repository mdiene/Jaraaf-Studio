// Tiroir du lot (B6) : cases, preuves et tickets liés. Texte lu par textContent ; aucune requête, rien d'écrit.
import { ETATS, liste, texte, dit } from './lots.mjs';

// Même règle que web/arbitrages.mjs : un texte de ticket ne se lit pas réordonné.
const net = v => texte(v).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ');

export function detail(etat, nom) {
  const b = liste(etat?.branches).find(x => texte(x.lot) === nom);
  if (!b) return null;
  const etapes = liste(b.etapes);
  const cites = new Set(etapes.map(e => e.ticket).filter(Boolean));
  return {
    etapes: etapes.map(e => ({
      titre: `Étape ${Number.isInteger(e.n) ? e.n : 'n/d'} : ${dit(ETATS, e.etat)}`,
      cases: liste(e.cases).map(c => ({ fait: c.fait === true, texte: texte(c.texte), preuve: texte(c.preuve) })),
    })),
    tickets: liste(etat.tickets).filter(t => (b.lot && t.lot === b.lot) || cites.has(t.id)).map(t => ({
      id: net(t.id), classe: net(t.classe), question: net(t.question), defaut: net(t.defaut),
      options: liste(t.options).map(o => `${net(o.code)} : ${net(o.texte)}`),
    })),
  };
}

// Posé après `ancre`. `retour(nom)` rend le focus à la carte du lot.
export function installerTiroir(el, ancre, retour) {
  const tiroir = el('aside');
  tiroir.id = 'tiroir-lot';
  tiroir.hidden = true;
  tiroir.setAttribute('role', 'dialog');
  tiroir.setAttribute('tabindex', '-1');
  const titre = el('h2');
  const x = el('button', 'Fermer');
  const place = el('div');
  tiroir.append(el('header', '', '', titre, x), place);
  ancre.after(tiroir);

  let etat = null, nom = null, vu = '';

  const cacher = () => {
    nom = null;
    vu = '';
    tiroir.hidden = true;
    place.replaceChildren();
  };
  const fermer = () => {
    const quitte = nom;
    cacher();
    retour(quitte);
  };

  // anime : à l'ouverture seulement ; une relecture identique ne touche à rien.
  const peindre = anime => {
    const d = detail(etat, nom);
    if (!d) return cacher();
    const signature = JSON.stringify(d);
    if (signature === vu) return;
    vu = signature;
    let rang = 0;
    const ligne = c => {
      const coche = el('span', c.fait ? '✓' : '✗', 'coche');
      coche.setAttribute('role', 'img');
      coche.setAttribute('aria-label', c.fait ? 'fait' : 'non fait');
      const li = el('li', '', c.fait ? 'fait' : '', coche, el('span', c.texte), el('code', c.preuve));
      li.style?.setProperty('--i', rang++); // CSSOM : un attribut style serait refusé par la CSP
      return li;
    };
    const ticket = t => el('article', '', '', el('h4', `${t.id} (classe ${t.classe})`), el('p', t.question),
      el('ul', '', '', ...t.options.map(o => el('li', o))), el('p', `défaut : ${t.defaut}`));
    place.replaceChildren(el('div', '', anime ? 'contenu anime' : 'contenu', el('div', '', '',
      ...d.etapes.flatMap(e => [el('h3', e.titre), el('ul', '', 'cases', ...e.cases.map(ligne))]),
      el('h3', 'Tickets liés'),
      ...(d.tickets.length ? d.tickets.map(ticket) : [el('p', 'Aucun ticket', 'vide')]))));
  };

  x.onclick = fermer;
  tiroir.onkeydown = e => {
    if (e.key !== 'Escape') return;
    e.stopPropagation(); // le graphe et sa fenêtre gardent leur propre Échap
    fermer();
  };

  return {
    ouvrir(choisi) {
      nom = choisi;
      vu = '';
      titre.textContent = nom;
      tiroir.setAttribute('aria-label', `Lot ${nom}`);
      tiroir.hidden = false;
      tiroir.scrollTop = 0; // lot suivant : titre et Fermer en vue
      peindre(true);
      x.focus?.({ preventScroll: true });
    },
    rafraichir(lu) {
      etat = lu;
      if (nom !== null) peindre(false);
    },
  };
}
