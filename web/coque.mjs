// Coque (B15a) : rail, barre du haut, une seule vue visible, choisie par l'adresse #/vue.
// Rien n'est demandé ni écrit ; tout texte lu passe par textContent.
import { NOM_PROJET, projets } from './etat.mjs';
import { equipe } from './equipe.mjs';

export const VUES = ['accueil', 'circuit', 'plan', 'lots', 'equipe', 'journal'];
const PAR_PROJET = ['circuit', 'plan', 'lots', 'equipe']; // l'amont n'a ni graphe, ni plan, ni lots, ni équipe

export const vueDe = hash => {
  const v = /^#\/([a-z]+)$/.exec(hash ?? '')?.[1];
  return VUES.includes(v) ? v : 'accueil';
};

// Une seule vue sans `hidden` : un ancêtre caché ne laisse rien de cliquable (display: none, coque.css).
export function montrer(vues, liens, v) {
  for (const [nom, s] of vues) s.hidden = nom !== v;
  for (const [nom, a] of liens) nom === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
}

const bloc = m => m !== null && typeof m === 'object' && !Array.isArray(m);
export const metriquesRelevees = e => e.portee === 'amont'
  ? bloc(e.metriques) || e.projets.some(p => bloc(p.metriques))
  : bloc(e.metriques ?? e.projet.metriques);

// Blocs que la trousse n'écrit pas encore : un seul bandeau au lieu de trous répétés (D3).
export const nonReleves = e => !e ? [] : [
  !metriquesRelevees(e) && 'métriques (K30a)',
  e.portee === 'depot' && !Array.isArray(e.sessions) && 'sessions (K30c)',
].filter(Boolean);

// [valeur, libellé] ; '' : tous les projets. Un nom hors forme n'a pas d'adresse (ADR-003).
export const choixProjets = e => [['', 'Tous les projets'],
  ...(e ? projets(e) : []).map(p => p.nom).filter(n => typeof n === 'string' && NOM_PROJET.test(n)).map(n => [n, n])];

export function installerCoque(doc) {
  const fenetre = doc.defaultView;
  const $ = id => doc.getElementById(id);
  const vues = new Map(VUES.map(v => [v, $(`vue-${v}`)]));
  const liens = new Map(VUES.map(v => [v, doc.querySelector(`.rail a[href="#/${v}"]`)]));
  const [select, ageBoite, bandeau, circuit, cartes, lecture] = ['projet', 'age-donnees', 'non-releve', 'circuit', 'equipe', 'etat-lecture'].map($);
  const el = (tag, texte = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  let vu = '';

  function aller() {
    const v = vueDe(fenetre.location.hash);
    montrer(vues, liens, v);
    doc.body.dataset.vue = v;
    if (v === 'circuit') fenetre.dispatchEvent(new Event('resize')); // le zoom se replace sur le graphe visible
  }
  fenetre.addEventListener('hashchange', aller);
  select.addEventListener('change', () => {
    fenetre.location.search = select.value ? `?projet=${encodeURIComponent(select.value)}` : '';
  });
  aller();

  // Après rendre() : l'âge passe dans la barre, le graphe dans Circuit, les bandeaux (échec, périmé) au-dessus de toutes les vues ;
  // sans état, tout le message. Rend le graphe, ou null.
  return function peindre(etat, racine) {
    lecture.replaceChildren(...(etat ? racine.querySelectorAll(':scope > .bandeau') : racine.children));
    const age = racine.querySelector(':scope > .age');
    ageBoite.replaceChildren(...(age ? [age] : []));
    const graphe = racine.querySelector(':scope > svg.graphe');
    circuit.replaceChildren(...(graphe ? [graphe] : []));
    const absents = nonReleves(etat);
    bandeau.hidden = !absents.length;
    bandeau.textContent = absents.length ? `Non relevé : ${absents.join(', ')}` : '';
    for (const v of PAR_PROJET) vues.get(v).querySelector('.par-projet').hidden = etat?.portee !== 'amont';

    const depot = etat?.portee === 'depot';
    const choix = choixProjets(etat), courant = depot ? etat.projet.nom : '';
    const signature = JSON.stringify([choix, courant, depot && equipe(etat)]);
    if (signature === vu) return graphe; // rien n'est refait : la liste ouverte n'est pas perdue
    vu = signature;
    select.replaceChildren(...choix.map(([valeur, texte]) => {
      const o = el('option', texte);
      o.value = valeur;
      o.selected = valeur === courant;
      return o;
    }));
    cartes.replaceChildren(...(depot ? equipe(etat) : []).map(c => {
      const etatAgent = el('p', c.etat);
      etatAgent.className = 'etat';
      etatAgent.setAttribute('data-etat', c.etat);
      return el('li', '', el('h3', c.nom), etatAgent, el('dl', '', ...c.champs.flatMap(([k, v]) => [el('dt', k), el('dd', v)])));
    }));
    return graphe;
  };
}
