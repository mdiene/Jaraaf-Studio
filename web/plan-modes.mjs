// Plan du projet (B12) : modes paquets et carte, sur le modèle de grouper(). Texte lu par textContent.
import { ETATS, ETATS_PAQUET } from './plan.mjs';

export const MODES = { damier: 'Damier', paquets: 'Paquets', carte: 'Carte' };
const majuscule = t => t[0].toUpperCase() + t.slice(1);
const detail = (p, debut) => [debut, p.priorite && `priorité ${p.priorite}`, p.urgent && 'urgent', p.enAvant && 'en avant'].filter(Boolean).join(' · ');

export function colonnes({ el, avec, ouvrable }, choisis) {
  const fiche = p => {
    const faits = p.lots.filter(l => l.etat === 'fait').length;
    const dit = `${faits} sur ${p.lots.length} ${p.lots.length > 1 ? 'lots fusionnés' : 'lot fusionné'}`;
    const barre = avec(el('progress'), { 'aria-label': dit });
    barre.max = p.lots.length || 1; // max 0 est refusé par l'élément natif
    barre.value = faits;
    return ouvrable(p, 'fiche', titre => titre, el('small', detail(p, p.package)), barre, el('small', dit));
  };
  return el('div', '', 'colonnes', ...ETATS_PAQUET.map(e => {
    const ici = choisis.filter(p => p.etat === e);
    return el('section', '', 'colonne', el('h3', `${majuscule(ETATS[e])} (${ici.length})`), el('ul', '', '', ...ici.map(fiche)));
  }));
}

// `tous` : la teinte d'une zone ne dépend pas du filtre, et une zone bloquée ne disparaît jamais.
export function carte({ el, caseDe, ouvrable }, choisis, tous) {
  const bloquees = new Set(tous.filter(p => p.etat === 'bloque').map(p => p.package));
  const tuile = p => ouvrable(p, 'tuile', titre => titre,
    el('small', detail(p, `${ETATS[p.etat]} · ${p.pct} %`)), el('div', '', 'cases', ...p.lots.map(caseDe)));
  return el('div', '', 'carte-plan', ...[...new Set([...choisis.map(p => p.package), ...bloquees])].map(zone => {
    const ici = choisis.filter(p => p.package === zone);
    const bloquee = bloquees.has(zone);
    return el('section', '', bloquee ? 'zone blocage' : 'zone',
      el('h3', `${zone} (${ici.length})${bloquee ? ' · blocage' : ''}`), el('ul', '', '', ...ici.map(tuile)));
  }));
}
