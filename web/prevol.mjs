// Pré-vol (b21a) : trois voyants lus dans le bloc facultatif `prevol` d'etat-circuit/1, et un voyant global.
// Module pur et rendu par textContent : aucune requête, rien d'écrit. Seuils lus dans web/seuils.mjs seulement.
import { SEUILS } from './seuils.mjs';

export const ND = 'n/d';
export const NON_RELEVE = 'état de pré-vol non relevé';
const GIT = { propre: 'propre', modifie: 'modifié', conflit: 'conflit' };

const objet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const nombre = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
// Affichage seulement, une décimale tronquée (5,99 Go ne s'écrit pas « 6 Go ») ; les seuils comparent la valeur lue.
const fr = v => String(Math.floor(v * 10) / 10).replace('.', ',');
// Au-delà du seuil rouge, arrondi vers le haut : 60,05 s ne s'écrit pas « 60 s : au-delà de 60 s » (b21b).
const frHaut = v => String(Math.ceil(v * 10) / 10).replace('.', ',');

export function niveauNatt(s, seuils = SEUILS) {
  const v = nombre(s);
  if (v === null) return ND;
  return v < seuils.natt.ambre_des_s ? 'vert' : v <= seuils.natt.rouge_au_dela_s ? 'ambre' : 'rouge';
}
export function niveauRam(go, seuils = SEUILS) {
  const v = nombre(go);
  return v === null ? ND : v >= seuils.ram.vert_des_go ? 'vert' : 'rouge';
}
// L'état est une donnée non sûre : jamais une propriété héritée de la table.
export const niveauGit = (g, seuils = SEUILS) => typeof g === 'string' && Object.hasOwn(seuils.git, g) ? seuils.git[g] : ND;

export function prevol(etat, seuils = SEUILS) {
  const p = objet(etat?.prevol) ? etat.prevol : {};
  const voyant = (id, nom, niveau, valeur, raison) => ({
    id, nom, niveau,
    valeur: niveau === ND ? ND : valeur(),
    raison: niveau === ND ? `${nom} : non relevé` : raison(),
  });
  const { ambre_des_s: ambre, rouge_au_dela_s: rouge } = seuils.natt;
  const go = () => `${fr(p.ram_libre_go)} Go`, git = () => GIT[p.git];
  const nNatt = niveauNatt(p.natt_s, seuils), nRam = niveauRam(p.ram_libre_go, seuils);
  const s = () => `${(nNatt === 'rouge' ? frHaut : fr)(p.natt_s)} s`;
  const voyants = [
    voyant('natt', 'Relevé Natt', nNatt, s, () => `Relevé Natt ${s()} : ${
      { vert: `sous ${fr(ambre)} s`, ambre: `entre ${fr(ambre)} s et ${fr(rouge)} s`, rouge: `au-delà de ${fr(rouge)} s` }[nNatt]}`),
    voyant('ram', 'RAM libre', nRam, go, () => `RAM libre ${go()} : ${nRam === 'vert' ? 'au moins' : 'sous'} ${fr(seuils.ram.vert_des_go)} Go`),
    voyant('git', 'Git', niveauGit(p.git, seuils), git, () => `Git : ${git()}`),
  ];
  const niveaux = voyants.map(v => v.niveau);
  // Un champ non relevé ne laisse pas le global au vert ; un voyant rouge n'est jamais masqué, les deux se disent.
  const manque = niveaux.includes(ND);
  const global = niveaux.includes('rouge') ? 'rouge' : manque || niveaux.includes('ambre') ? 'ambre' : 'vert';
  const raisons = global === 'vert' ? ['pré-vol au vert'] : voyants.filter(v => v.niveau === global).map(v => v.raison);
  if (manque) raisons.push(NON_RELEVE);
  return { voyants, global, message: raisons.join(' ; ') };
}

// Rend dans `section` ; la fonction rendue redessine à chaque lecture, seulement si le pré-vol a changé.
export function installerPrevol(doc, section) {
  const el = (tag, txt = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = txt;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const voyant = ({ nom, valeur, niveau, raison }) => {
    const li = el('li', '', 'voyant', el('span', nom, 'nom'), el('span', valeur, 'valeur'), el('span', niveau, 'niveau'), el('span', raison, 'raison'));
    li.setAttribute('data-niveau', niveau);
    return li;
  };
  section.id = 'prevol'; // web/prevol.css s'y accroche
  section.setAttribute('aria-label', 'Pré-vol');
  let vu = null;
  return etat => {
    const p = prevol(etat);
    const signature = JSON.stringify(p);
    if (signature === vu) return;
    vu = signature;
    section.setAttribute('data-niveau', p.global);
    section.replaceChildren(
      el('h2', 'Pré-vol'),
      el('p', '', 'global', el('span', p.global, 'niveau'), el('span', p.message, 'message')),
      el('ul', '', 'voyants', ...p.voyants.map(voyant)),
    );
  };
}
