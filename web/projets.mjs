// Multi-projets (B7), portée amont : onglets tirés de `projets` et une carte par projet. Texte lu par textContent ; rien n'est écrit.
import { age } from './etat.mjs';

const CHAMPS = [['tickets C', 'decisions_c'], ['tickets J', 'tickets_j'], ['tickets S', 'tickets_s'],
  ['lots en cours', 'branches_ouvertes'], ['à faire', 'a_faire'], ['lots fusionnés', 'lots_fusionnes']];

export const pastilles = p => [
  p.kpi?.decisions_c > 0 && ['c', 'C en attente'],
  p.kpi?.branches_ouvertes > 0 && ['lot', 'lot en cours'],
  p.perime === true && ['perime', 'périmé'],
].filter(Boolean);

// La section est posée après `ancre` ; la fonction rendue la redessine à chaque lecture.
export function installerProjets(doc, ancre) {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const vue = el('section');
  vue.id = 'projets';
  vue.hidden = true;
  vue.setAttribute('aria-label', 'Projets');
  ancre.after(vue);
  let etat = null;
  let choix = null; // null : tous les projets
  let boutons = []; // [nom, bouton]

  const marques = p => pastilles(p).map(([code, texte]) => el('span', texte, `marque ${code}`));

  function dessiner() {
    vue.hidden = etat?.portee !== 'amont';
    if (vue.hidden) return vue.replaceChildren();
    const projets = etat.projets;
    if (!projets.length) return vue.replaceChildren(el('p', 'Aucun projet', 'vide'));
    if (!projets.some(p => p.nom === choix)) choix = null;
    const tenu = boutons.find(([, b]) => b === doc.activeElement); // le focus survit à la relecture

    boutons = [null, ...projets].map(p => {
      const nom = p?.nom ?? null;
      const b = el('button', '', '', el('span', nom ?? 'Tous les projets'), ...(p ? marques(p) : []));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(nom === choix));
      b.addEventListener('click', () => { choix = nom; dessiner(); });
      return [nom, b];
    });

    const carte = p => el('article', '', 'carte', el('h3', p.nom), el('p', '', 'marques', ...marques(p)),
      el('dl', '', '', ...[
        ...CHAMPS.map(([nom, cle]) => [nom, String(p.kpi?.[cle] ?? 'n/d')]),
        ['âge du registre', age(p.registre_compile) === 'n/d' ? 'n/d' : `il y a ${age(p.registre_compile)}`],
      ].flatMap(([k, v]) => [el('dt', k), el('dd', v)])));

    vue.replaceChildren(
      el('nav', '', 'onglets', ...boutons.map(([, b]) => b)),
      el('div', '', 'cartes', ...projets.filter(p => choix === null || p.nom === choix).map(carte)));
    if (tenu) boutons.find(([nom]) => nom === tenu[0])?.[1].focus();
  }

  return lu => { etat = lu; dessiner(); };
}
