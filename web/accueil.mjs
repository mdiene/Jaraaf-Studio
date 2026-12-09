// Accueil « À toi » (B15 lot 2) : ce qui attend Moussa, une action existante par ligne, les lots par avancement.
// Texte posé par textContent ; aucune requête, rien d'écrit. Les actions viennent de l'appelant (app.mjs).
import { sessions, net } from './sessions.mjs';
import { liste, texte } from './lots.mjs';

export const RIEN = 'Rien ne t\'attend';
export const SANS_ETAT = 'état non relevé : rien n\'est encore lu';
export const PUSH = 'GO de push : non relevé';
export const REFUS = 'commandes refusées : non relevé';
const NOM = 'Jaraaf Studio';
export const titre = n => n > 0 ? `(${n}) ${NOM}` : NOM;

// Un lot dans un seul groupe, dans cet ordre de priorité. Étape 4 : relecture (étapes de la trousse 0 à 6).
const GROUPES = ['À trancher', 'En cours', 'Prêt à fusionner', 'Fini'];
function groupe(b) {
  const etapes = liste(b.etapes);
  if (b.statut_lot === 'merged') return 3;
  if (etapes.some(e => e.etat === 'question' || e.etat === 'echec')) return 0;
  if (etapes.some(e => e.n === 4 && e.etat === 'fait')) return 2;
  return 1;
}

// C d'abord, puis le plus ancien ; sans date, après les datés, dans l'ordre lu (tri stable).
const date = l => typeof l.depuis === 'string' && !Number.isNaN(Date.parse(l.depuis)) ? Date.parse(l.depuis) : Infinity;
const ordre = (a, b) => (b.c - a.c) || (date(a) - date(b)) || 0;

export function aToi(etat) {
  const depot = etat?.portee === 'depot';
  const lues = sessions(etat);
  const lignes = [
    ...(depot ? liste(etat.tickets) : []).filter(t => t.classe === 'C').map(t => ({
      type: 'ticket', c: true, depuis: t.depuis, texte: `${net(String(t.id ?? 'n/d'))} : ${net(String(t.question ?? ''))}`,
      action: 'Arbitrer', cible: String(t.id ?? '') })),
    ...lues.sessions.filter(s => s.etat === 'attend une décision').map(s => ({
      type: 'session', c: false, texte: `${s.lot} : ${s.etat}`, action: 'Localiser', cible: s.lot })),
    ...liste(etat?.alertes).filter(a => a.niveau === 'rouge').map(a => {
      const t = net(String(a.texte ?? '')).replace(/\s+/g, ' ');
      return { type: 'alerte', c: false, texte: t, action: 'Copier', cible: t };
    }),
  ].sort(ordre);
  const lots = depot ? liste(etat.branches) : [];
  return {
    lignes,
    nonReleves: [PUSH, REFUS, ...(etat && !lues.releve ? [lues.message] : [])],
    groupes: GROUPES.map((nom, i) => [nom, lots.filter(b => groupe(b) === i).map(b => texte(b.lot))]),
  };
}

// Rend dans `section` ; la fonction rendue redessine à chaque lecture et règle le titre de l'onglet.
export function installerAccueil(doc, section, { arbitrer, localiser, copier }) {
  const el = (tag, txt = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = txt;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const faire = { Arbitrer: arbitrer, Localiser: localiser, Copier: copier };
  const ligne = l => {
    const b = el('button', l.action);
    b.type = 'button';
    // L'exécuteur est synchrone : l'action part au clic ; une cible absente ou un presse-papiers refusé se dit sur le bouton.
    b.addEventListener('click', () => new Promise(ok => ok(faire[l.action](l.cible))).then(
      () => { if (l.action === 'Copier') b.textContent = 'Copié'; },
      () => { b.textContent = l.action === 'Copier' ? 'Copie refusée : sélectionner la ligne' : `${l.action} : absent de la page`; }));
    return el('li', '', `a-toi a-${l.type}${l.c ? ' critique' : ''}`, el('span', l.texte), b);
  };
  let vu = null;
  return etat => {
    const { lignes, nonReleves, groupes } = aToi(etat);
    doc.title = titre(lignes.length);
    // Rien n'est refait sans changement : le focus et le retour d'un bouton (« Copié ») survivent à la relecture.
    const signature = JSON.stringify([Boolean(etat), lignes, nonReleves, groupes]);
    if (signature === vu) return;
    vu = signature;
    section.replaceChildren(
      el('h2', `À toi (${lignes.length})`),
      // Sans état lu, « Rien ne t'attend » serait faux : on dit que rien n'est relevé.
      lignes.length ? el('ul', '', 'a-toi', ...lignes.map(ligne)) : el('p', etat ? RIEN : SANS_ETAT, 'vide'),
      el('ul', '', 'non-releve', ...nonReleves.map(t => el('li', t))),
      el('div', '', 'groupes', ...groupes.map(([nom, lots]) => el('section', '', 'groupe',
        el('h3', `${nom} (${lots.length})`), el('ul', '', '', ...lots.map(n => el('li', n)))))),
    );
  };
}
