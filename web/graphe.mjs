// Graphe du circuit. La topologie vient du brief (B2) ; seul l'état des nœuds est lu dans `acteurs`.
export const LARGEUR = 960, HAUTEUR = 530;

export const AGENTS = ['Defarkat', 'Jéemkat', 'Saytukat', 'Denckat', 'Bindkat', 'Aar', 'designer (à nommer)'];

// Identifiants de Natt (acteurs et radar-etapes) : m, j, s, g, x, o, a, sk.
const N = (id, ini, nom, role, x, y, plus = {}) => ({ id, ini, nom, role, x, y, l: 172, h: 56, ...plus });
export const NOEUDS = [
  N('m', 'MD', 'Moussa', 'décide les C, pousse', 90, 60),
  N('bk', 'BN', 'Bëkk-néeg', 'idées, benchmarks', 350, 60),
  N('gw', 'GW', 'Gewel', 'marketing (prévu)', 610, 60, { prevu: true }),
  N('sk', 'SK', 'Seetkat', 'relecture des lots C', 870, 60),
  N('acc', 'SM', 'Sàmm', 'sert la page, actions', 90, 260),
  N('j', 'JA', 'Jaraaf', 'supervise, fusionne', 350, 260),
  N('s', 'SL', 'Session de lot', 'code un lot', 610, 260),
  N('a', 'EQ', 'Équipe', '7 agents', 870, 260, { h: 164 }),
  N('o', 'NT', 'Natt', 'relève l’état', 350, 470),
  N('g', 'PN', 'Porte & noyau', 'contrôles scellés', 610, 470),
  N('x', 'XX', 'Xamxam', 'savoir local', 870, 470),
];

export const ARETES = [['m', 'acc'], ['m', 'bk'], ['m', 'j'], ['acc', 'j'], ['acc', 'o'], ['bk', 'j'], ['j', 'gw'], ['j', 's'],
  ['j', 'x'], ['s', 'a'], ['s', 'sk'], ['s', 'o'], ['s', 'g'], ['s', 'x'], ['g', 'o'], ['g', 'j'], ['gw', 'x']];

const parId = Object.fromEntries(NOEUDS.map(n => [n.id, n]));

export const etatNoeud = (acteurs, id) => {
  const e = acteurs.find(a => a.id === id)?.etat;
  return ['actif', 'repos', 'blocage'].includes(e) ? e : 'inconnu';
};

// Arête qui relie deux nœuds, quel que soit le sens ; `inverse` si le flux la remonte.
export function arete(de, vers) {
  for (const [a, b] of ARETES) {
    if (a === de && b === vers) return { cle: `${a}|${b}`, inverse: false };
    if (a === vers && b === de) return { cle: `${a}|${b}`, inverse: true };
  }
  return null;
}

// Point du bord de `a` en direction de `b`.
function bord(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const s = Math.min((a.l / 2 + 4) / Math.max(Math.abs(dx), .001), (a.h / 2 + 4) / Math.max(Math.abs(dy), .001));
  return [a.x + dx * s, a.y + dy * s];
}

export function chemin(de, vers) {
  const [x1, y1] = bord(parId[de], parId[vers]), [x2, y2] = bord(parId[vers], parId[de]);
  const f = v => Math.round(v * 10) / 10;
  return `M${f(x1)} ${f(y1)} Q${f((x1 + x2) / 2 - (y2 - y1) * .08)} ${f((y1 + y2) / 2 + (x2 - x1) * .08)} ${f(x2)} ${f(y2)}`;
}

export function dessiner(doc, acteurs) {
  const svg = (tag, attrs = {}, ...enfants) => {
    const n = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...enfants);
    return n;
  };
  const texte = (contenu, x, y, classe) => {
    const n = svg('text', { x, y, class: classe });
    n.textContent = contenu;
    return n;
  };
  const dessinNoeud = n => {
    const etat = etatNoeud(acteurs, n.id);
    const compte = acteurs.find(a => a.id === n.id)?.compte;
    const mention = `${etat === 'inconnu' ? 'état inconnu' : etat}${compte != null ? ` · ${compte}` : ''}`;
    const titre = svg('title');
    titre.textContent = `${n.nom}, ${n.role}, ${mention}`;
    const x = n.x - n.l / 2, y = n.y - n.h / 2;
    return svg('g', { class: `noeud ${etat}${n.prevu ? ' prevu' : ''}`, 'data-id': n.id }, titre,
      svg('rect', { class: 'pilule', x, y, width: n.l, height: n.h, rx: 28 }),
      svg('circle', { class: 'pastille', cx: x + 28, cy: y + 28, r: 18 }),
      texte(n.ini, x + 28, y + 32, 'initiales'),
      texte(n.nom, x + 52, y + 25, 'nom'),
      texte(n.role, x + 52, y + 41, 'role'),
      texte(mention, n.x, y - 5, 'mention'),
      ...(n.id === 'a' ? AGENTS.map((a, i) => texte(a, x + 28, y + 68 + i * 13, 'agent')) : []));
  };
  return svg('svg', { class: 'graphe', viewBox: `0 0 ${LARGEUR} ${HAUTEUR}`, role: 'group', 'aria-label': 'Circuit Jaraaf' },
    ...ARETES.map(([a, b]) => svg('path', { class: parId[a].prevu || parId[b].prevu ? 'arete prevu' : 'arete', 'data-arete': `${a}|${b}`, d: chemin(a, b) })),
    ...NOEUDS.map(dessinNoeud));
}
