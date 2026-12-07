// Vue lots (B5) : chaque lot dans la colonne de son étape. Texte lu par textContent ; rien n'est écrit.
import { installerTiroir } from './tiroir.mjs';
export const COLONNES = ['Cadrage', 'Code', 'Porte', 'Relecture', 'Fusionné'];
const DE_L_ETAPE = [0, 0, 1, 2, 3, 4, 4];
const STATUTS = { active: 'actif', paused: 'en pause', merged: 'fusionné' };
export const ETATS = { fait: 'fait', en_cours: 'en cours', question: 'question', echec: 'échec', pause: 'en pause', a_venir: 'à venir' };
export const liste = v => Array.isArray(v) ? v.filter(Boolean) : [];
// L'état est une donnée non sûre : une chaîne ou rien ; jamais une propriété héritée d'une table.
export const texte = v => typeof v === 'string' && v ? v : 'n/d';
export const dit = (table, v) => Object.hasOwn(table, texte(v)) ? table[v] : texte(v);

// Même règle que la trousse (natt.ps1) : l'étape ouverte, sinon la première après la plus haute faite.
function courante(b) {
  const etapes = liste(b.etapes);
  const haut = Math.max(-1, ...etapes.filter(e => e.etat === 'fait').map(e => e.n));
  return etapes.find(e => e.etat !== 'fait' && e.etat !== 'a_venir') ?? etapes.find(e => e.n > haut) ?? etapes.at(-1);
}

export const colonne = b => b.statut_lot === 'merged' ? 4 : DE_L_ETAPE[courante(b)?.n] ?? 0;

export function carte(b) {
  const e = courante(b);
  const cases = liste(b.etapes).flatMap(x => liste(x.cases));
  const porte = liste(b.etapes).filter(x => x.n === 3).flatMap(x => liste(x.cases)).map(c => c.preuve).filter(p => typeof p === 'string' && p);
  return {
    nom: texte(b.lot),
    etat: texte(e?.etat),
    perimee: b.relecture_perimee === true,
    champs: [
      ['classe', texte(b.classe)],
      ['statut', dit(STATUTS, b.statut_lot)],
      ['étape', Number.isInteger(e?.n) ? `${e.n} : ${dit(ETATS, e.etat)}` : 'n/d'],
      ['agent', texte(b.agent)],
      ['porte', [...new Set(porte)].join(', ') || 'n/d'],
      ['cases', `${cases.filter(c => c.fait === true).length} sur ${cases.length}`],
    ],
  };
}

// La section est posée après `ancre` ; la fonction rendue la redessine à chaque lecture.
export function installerLots(doc, ancre) {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const vue = el('section');
  vue.id = 'lots';
  vue.hidden = true;
  vue.setAttribute('aria-label', 'Lots');
  ancre.after(vue);
  const boutons = new Map(); // nom du lot -> bouton de sa carte, refait à chaque lecture
  const tiroir = installerTiroir(el, vue, nom => boutons.get(nom)?.focus());

  const fiche = c => {
    const b = el('button', c.nom); // clavier : le clic remonte à la carte
    boutons.set(c.nom, b);
    const li = el('li', '', '', el('h4', '', '', b),
      ...(c.perimee ? [el('p', 'relecture périmée', 'perimee')] : []),
      el('dl', '', '', ...c.champs.flatMap(([k, v]) => [el('dt', k), el('dd', v)])));
    li.setAttribute('data-etat', c.etat);
    li.onclick = () => tiroir.ouvrir(c.nom);
    return li;
  };

  return etat => {
    const focalise = [...boutons].find(([, b]) => b === doc.activeElement)?.[0];
    boutons.clear();
    tiroir.rafraichir(etat?.portee === 'depot' ? etat : null);
    vue.hidden = etat?.portee !== 'depot'; // l'amont n'a pas de branches
    if (vue.hidden) return vue.replaceChildren();
    const lots = liste(etat.branches);
    vue.replaceChildren(el('h2', 'Lots'), lots.length
      ? el('div', '', 'colonnes', ...COLONNES.map((nom, i) => {
        const ici = lots.filter(b => colonne(b) === i);
        return el('section', '', 'colonne', el('h3', `${nom} (${ici.length})`), el('ul', '', '', ...ici.map(b => fiche(carte(b)))));
      }))
      : el('p', 'Aucun lot', 'vide'));
    boutons.get(focalise)?.focus({ preventScroll: true });
  };
}
