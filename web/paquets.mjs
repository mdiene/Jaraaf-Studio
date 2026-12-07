// Paquets sur les arêtes : moteur getPointAtLength de circuit-reference.html, mouvement de SPEC_SAMM 9.
import { NOEUDS, arete } from './graphe.mjs';

export const CADENCE = {
  blocage: { couleur: '#e4002b', periode: 1200, rayon: 6, rafale: 1 },
  pass: { couleur: '#0f9f6e', periode: 1800, rayon: 4.5, rafale: 1 },
  xamxam: { couleur: '#0f9f6e', periode: 1800, rayon: 4.5, rafale: 1 },
  pwsh: { couleur: '#e08a00', periode: 900, rayon: 3, rafale: 3 },
  info: { couleur: '#8a8d93', periode: 1800, rayon: 4, rafale: 1 },
};
const PRIORITE = ['blocage', 'pwsh', 'pass', 'xamxam', 'info'];
const TRAINEE = [{ recul: 0, opacite: 1, taille: 1 }, { recul: .03, opacite: .4, taille: .75 }, { recul: .06, opacite: .1, taille: .5 }];

export const paquets = flux => flux.flatMap(f => {
  const a = arete(f.de, f.vers);
  const type = PRIORITE.includes(f.type) ? f.type : 'info';
  return a ? [{ ...a, type, couleur: CADENCE[type].couleur, vers: f.vers, etiquette: String(f.etiquette ?? '') }] : [];
});

// cubic-bezier(0.22, 1, 0.36, 1) : x(u) est croissant, on cherche u par dichotomie.
export function impulsion(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bez = (u, a, b) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u ** 2 * b + u ** 3;
  let bas = 0, haut = 1;
  for (let i = 0; i < 20; i++) {
    const u = (bas + haut) / 2;
    if (bez(u, .22, .36) < x) bas = u; else haut = u;
  }
  return bez(bas, 1, 1);
}

// Ajoute les paquets au graphe et rend tick(maintenant) ; tick(null) les fige à t = 0,5.
export function poser(doc, graphe, flux) {
  const svg = (tag, attrs = {}) => {
    const n = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const couche = svg('g', { class: 'paquets', 'aria-hidden': 'true' });
  const mobiles = [], ondes = [], badges = {};
  // Du moins au plus prioritaire : l'arête partagée garde la couleur la plus grave.
  const tries = paquets(flux).sort((a, b) => PRIORITE.indexOf(b.type) - PRIORITE.indexOf(a.type));
  for (const p of tries) {
    const trace = graphe.querySelector(`[data-arete="${p.cle}"]`);
    const longueur = trace.getTotalLength(), c = CADENCE[p.type];
    const point = t => trace.getPointAtLength(longueur * (p.inverse ? 1 - t : t));
    trace.style.stroke = p.couleur;

    const n = NOEUDS.find(n => n.id === p.vers);
    const onde = svg('rect', { class: 'onde', x: n.x - n.l / 2 - 3, y: n.y - n.h / 2 - 3, width: n.l + 6, height: n.h + 6, rx: 31, fill: 'none', stroke: p.couleur, 'stroke-width': 2, opacity: 0, 'data-flux': p.cle });
    ondes.push({ onde, c });
    couche.append(onde);

    for (let i = 0; i < c.rafale; i++) for (const q of TRAINEE) {
      const rond = svg('circle', { r: c.rayon * q.taille, fill: p.couleur, opacity: q.opacite, 'data-arete': p.cle });
      mobiles.push({ rond, point, c, recul: q.recul, decalage: i * .09 });
      couche.append(rond);
    }

    if (p.etiquette) {
      const rang = badges[p.cle] = (badges[p.cle] ?? -1) + 1;
      const milieu = point(.5), y = milieu.y - 14 - rang * 18;
      const l = p.etiquette.length * 6 + 14;
      const texte = svg('text', { class: 'badge', x: milieu.x, y: y + 4, 'data-flux': p.cle });
      texte.textContent = p.etiquette;
      couche.append(svg('rect', { x: milieu.x - l / 2, y: y - 8, width: l, height: 16, rx: 8, fill: p.couleur, 'data-flux': p.cle }), texte);
    }
  }
  graphe.append(couche);

  const tick = maintenant => {
    for (const m of mobiles) {
      const t = maintenant === null ? .5 : impulsion((maintenant / m.c.periode + 1 - m.decalage) % 1);
      const pt = m.point(Math.max(0, t - m.recul));
      m.rond.setAttribute('cx', pt.x);
      m.rond.setAttribute('cy', pt.y);
    }
    // Un paquet arrive à la fin de chaque période : l'onde s'éteint en 400 ms.
    for (const { onde, c } of ondes) {
      const depuis = maintenant === null || maintenant < c.periode ? 400 : maintenant % c.periode;
      onde.setAttribute('opacity', depuis < 400 ? 1 - depuis / 400 : 0);
    }
  };
  tick(null);
  return tick;
}

// Une seule boucle ; regler(false) l'arrête vraiment.
export function animateur(demander, annuler, dessiner) {
  let id = null;
  const tour = maintenant => { id = demander(tour); dessiner(maintenant); };
  return {
    regler(bouge) {
      if (bouge && id === null) id = demander(tour);
      if (!bouge && id !== null) { annuler(id); id = null; }
    },
  };
}
