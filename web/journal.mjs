// Journal filtrable (B14b, W4) : événements {date, projet, lot, agent, nature, texte}. Texte lu par textContent ; rien n'est écrit.
export const AXES = ['projet', 'lot', 'agent', 'nature'];
export const PLAFOND = 200; // ponytail: affichage seul ; la limite de lecture viendra de la décision C sur la source.
const lu = v => typeof v === 'string' && v ? v : 'n/d';
const liste = v => Array.isArray(v) ? v.filter(e => e && typeof e === 'object') : [];

export const valeurs = evts => Object.fromEntries(AXES.map(a => [a, [...new Set(liste(evts).map(e => lu(e[a])))].sort()]));

// Critères vides ignorés ; du plus récent au plus ancien (dates ISO), les événements sans date à la fin.
export const filtrer = (evts, crit = {}) => liste(evts)
  .filter(e => AXES.every(a => !crit[a] || lu(e[a]) === crit[a]))
  .sort((x, y) => (typeof y.date === 'string' && y.date ? y.date : '').localeCompare(typeof x.date === 'string' && x.date ? x.date : '')); // sans date : en dernier

// Sorties de changements() (web/trace.mjs) : la trace B4 devient un filtre sur `nature`.
export const depuisTrace = (sorties, projet, date) => sorties.map(s => ({ date, projet, lot: 'n/d', agent: 'n/d', nature: s.tag, texte: s.texte }));

// Rend { noeud, rafraichir(evts) } ; `fixe` (objet modifiable) verrouille des axes : pas de liste de choix pour eux. evts non tableau : « non relevé ».
export function installerJournal(el, fixe = {}) {
  const noeud = el('section', '', 'journal'), liste_ = el('ol'), vide = el('p', 'journal non relevé', 'vide');
  const crit = {};
  let evts = null;
  const choix = AXES.filter(a => !(a in fixe)).map(a => {
    const s = el('select');
    s.setAttribute('aria-label', a);
    s.onchange = () => { crit[a] = s.value; peindre(); };
    return [a, s];
  });
  noeud.append(el('h3', 'Journal'), ...choix.map(([, s]) => s), vide, liste_);
  function peindre() {
    vide.hidden = evts !== null;
    liste_.replaceChildren(...filtrer(evts, { ...crit, ...fixe }).slice(0, PLAFOND).map(e => el('li', `${lu(e.date)} · ${lu(e.projet)} · ${lu(e.lot)} · ${lu(e.agent)} · ${lu(e.nature)} : ${lu(e.texte)}`)));
  }
  return {
    noeud,
    rafraichir(lus) {
      evts = Array.isArray(lus) ? lus : null;
      const v = valeurs(evts);
      for (const [a, s] of choix) s.replaceChildren(...['', ...v[a]].map(x => { const o = el('option', x || a); o.value = x; return o; }));
      for (const [a, s] of choix) s.value = v[a].includes(crit[a]) ? crit[a] : (crit[a] = '');
      peindre();
    },
  };
}
