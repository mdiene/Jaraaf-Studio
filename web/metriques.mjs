// Bandeau de métriques (B8) : le bloc `metriques` de la trousse, sans rien recalculer. Texte lu par textContent.
const entier = v => Number.isInteger(v) && v >= 0 ? String(v) : 'n/d';
const COMPTES = [['tickets ouverts', 'tickets_ouverts'], ['tickets sans réponse', 'tickets_sans_reponse'],
  ['lots orphelins', 'lots_orphelins'], ['constats majeurs ouverts', 'constats_majeurs_ouverts']];

function delai({ delai_moyen_fusion_h: h, fusions_14j: n }) {
  if (!Number.isFinite(h) || h < 0) return 'n/d';
  const heures = `${h.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} h`;
  return Number.isInteger(n) && n >= 0 ? `${heures} (${n} fusion${n > 1 ? 's' : ''} sur 14 j)` : heures;
}

const ligne = (nom, bloc) => {
  const m = bloc ?? {};
  return { nom: String(nom), champs: [...COMPTES.map(([titre, cle]) => [titre, entier(m[cle])]), ['délai moyen de fusion', delai(m)]] };
};

// Dépôt : une ligne. Amont : une par projet, précédée du total s'il est écrit.
export const lignes = e => e.portee === 'amont'
  ? [...(e.metriques ? [ligne('amont', e.metriques)] : []), ...e.projets.map(p => ligne(p.nom, p.metriques))]
  : [ligne(e.projet.nom, e.metriques ?? e.projet.metriques)];

export function bandeau(doc, section, etat) {
  const el = (tag, texte = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  section.hidden = !etat;
  section.replaceChildren(...(etat ? lignes(etat).map(l => el('div', '', el('h2', l.nom),
    el('dl', '', ...l.champs.map(([titre, v]) => el('div', '', el('dt', titre), el('dd', v)))))) : []));
}
