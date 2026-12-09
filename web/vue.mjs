// Rendu : tout texte lu passe par textContent, jamais par du balisage.
import { SANS_ETAT, age, perimes, projets } from './etat.mjs';
import { dessiner } from './graphe.mjs';
import { tracer } from './trace.mjs';
import { arbitrer } from './arbitrages.mjs';
import { bandeau } from './metriques.mjs';
import { contexte } from './contexte.mjs';
import { metriquesRelevees } from './coque.mjs';

const KPI = { branches_ouvertes: 'lots ouverts', decisions_c: 'décisions C', tickets_j: 'tickets J',
  tickets_s: 'tickets S', a_faire: 'à faire', lots_fusionnes: 'lots fusionnés' };

export function rendre(doc, racine, { etat, erreur }, maintenant = Date.now()) {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const trace = doc.getElementById?.('trace'); // absent du faux DOM des tests
  if (trace) tracer(doc, trace, { etat, erreur }, maintenant);
  const boite = doc.getElementById?.('arbitrages');
  if (boite) arbitrer(doc, boite, etat);
  const chiffres = doc.getElementById?.('metriques');
  if (chiffres) bandeau(doc, chiffres, etat && metriquesRelevees(etat) ? etat : null); // absent : dit par « Non relevé » (B15a)
  const envoi = doc.getElementById?.('contexte');
  if (envoi) contexte(doc, envoi, etat);
  const echec = erreur ? el('p', `Lecture en échec : ${erreur}`, 'bandeau ambre') : null;
  if (!etat) return racine.replaceChildren(el('p', SANS_ETAT, 'vide'), ...(echec ? [echec] : []));

  const vieux = perimes(etat);
  const cartes = projets(etat).map(p => el('section', '', 'carte', el('h2', p.nom),
    el('dl', '', '', ...Object.entries(KPI).flatMap(([cle, nom]) =>
      [el('dt', nom), el('dd', String(p.kpi?.[cle] ?? 'n/d'))]))));
  racine.replaceChildren(...[
    el('p', `Données : il y a ${age(etat.genere, maintenant)} (${etat.genere}) · portée ${etat.portee}`, 'age'),
    vieux.length ? el('p', `État périmé : ${vieux.join(', ')}`, 'bandeau rouge') : null,
    echec,
    // Portée dépôt seulement : l'amont n'a pas d'acteurs. Le faux DOM des tests B1 n'a pas de SVG.
    // `acteurs` est garanti : controler() (etat.mjs) refuse un dépôt sans cette liste, avant tout rendu.
    etat.portee === 'depot' && doc.createElementNS ? dessiner(doc, etat.acteurs) : null,
    ...cartes,
    el('ul', '', '', ...(etat.alertes ?? []).map(a =>
      el('li', String(a.texte), a.niveau === 'rouge' ? 'alerte rouge' : 'alerte ambre'))),
  ].filter(Boolean));
}
