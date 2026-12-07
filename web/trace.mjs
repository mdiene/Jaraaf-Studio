// Trace : ce qui a changé entre deux lectures. Rien n'est demandé ni écrit ; tout texte lu passe par textContent.
export const PLAFOND = 100; // ponytail: gardée en mémoire de page, perdue au rechargement.

const lu = v => String(v ?? 'n/d').slice(0, 160);
const liste = v => Array.isArray(v) ? v : [];
const FLUX = { pass: 'PASS', pwsh: 'PWSH' };
const projets = e => e.portee === 'amont' ? e.projets : [e.projet];

// Éléments de `apres` dont la clé n'était pas dans `avant`.
const neufs = (avant, apres, cle) => {
  const vus = new Set(liste(avant).map(cle));
  return liste(apres).filter(x => !vus.has(cle(x)));
};

// [{ tag, texte }] ; sans état précédent, seulement ce qui alerte déjà.
export function changements(avant, apres) {
  const sorties = [];
  const note = (tag, sujet, texte) => sorties.push({ tag, texte: `${lu(sujet)} : ${lu(texte)}` });
  const nom = apres.portee === 'amont' ? 'amont' : apres.projet.nom;

  const dejaPerimes = new Set(avant ? projets(avant).filter(p => p.perime).map(p => p.nom) : []);
  for (const p of projets(apres)) if (p.perime && !dejaPerimes.has(p.nom)) note('FAIL', p.nom, 'état périmé');
  // Niveau dans la clé : une alerte qui s'aggrave est de nouveau signalée.
  for (const a of neufs(avant?.alertes, apres.alertes, a => JSON.stringify([a.niveau, a.texte]))) {
    // La trousse nomme déjà le projet dans le texte d'une alerte : le préfixe n'est pas doublé.
    const texte = String(a.texte ?? '');
    note(a.niveau === 'rouge' ? 'FAIL' : 'INFO', nom, texte.startsWith(`${nom} : `) ? texte.slice(nom.length + 3) : texte);
  }
  if (!avant || apres.portee !== 'depot') return sorties;

  const id = t => t.id;
  const ticket = (t, quoi) => note(t.classe === 'C' ? 'C' : 'INFO', nom, `ticket ${lu(t.id)} ${quoi}`);
  for (const t of neufs(avant.tickets, apres.tickets, id)) ticket(t, `ouvert (${lu(t.classe)})`);
  for (const t of neufs(apres.tickets, avant.tickets, id)) ticket(t, 'clos');

  for (const b of liste(apres.branches)) {
    const a = liste(avant.branches).find(x => x.lot === b.lot);
    if (!a) { note('INFO', nom, `lot ${lu(b.lot)} apparu`); continue; }
    if (a.statut_lot !== b.statut_lot) note(b.statut_lot === 'merged' ? 'PASS' : 'INFO', b.lot, b.statut_lot);
    for (const e of liste(b.etapes)) {
      if (liste(a.etapes).find(x => x.n === e.n)?.etat === e.etat) continue;
      // Étape 3 : la porte.
      note(e.etat === 'echec' ? 'FAIL' : e.etat === 'fait' && e.n === 3 ? 'PASS' : 'INFO', b.lot, `étape ${lu(e.n)} ${lu(e.etat)}`);
    }
  }

  for (const f of neufs(avant.flux, apres.flux, f => JSON.stringify([f.de, f.vers, f.type, f.etiquette]))) {
    const tag = f.type === 'blocage' ? (/\bC\b/.test(f.etiquette) ? 'C' : 'FAIL') : Object.hasOwn(FLUX, f.type) ? FLUX[f.type] : 'INFO';
    note(tag, nom, `${lu(f.de)} → ${lu(f.vers)}, ${lu(f.etiquette)}`);
  }
  return sorties;
}

const memoires = new WeakMap(); // par boîte : dernier état et dernière erreur vus

export function tracer(doc, boite, { etat, erreur }, maintenant = Date.now()) {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  let m = memoires.get(boite);
  if (!m) {
    const ol = el('ol');
    ol.setAttribute('aria-live', 'polite');
    boite.append(el('h2', 'Trace'), ol);
    memoires.set(boite, m = { ol, etat: null, erreur: null });
  }
  const ajouter = (date, { tag, texte }) => {
    const heure = el('time', new Date(date).toLocaleTimeString('fr-FR'));
    heure.setAttribute('datetime', new Date(date).toISOString());
    m.ol.prepend(el('li', '', '', heure, el('span', tag, `etiquette ${tag}`), el('span', texte)));
    if (m.ol.childElementCount > PLAFOND) m.ol.lastElementChild.remove();
  };
  if (erreur && erreur !== m.erreur) ajouter(maintenant, { tag: 'FAIL', texte: `lecture en échec : ${lu(erreur)}` });
  m.erreur = erreur;
  if (etat && etat !== m.etat) {
    for (const c of changements(m.etat?.portee === etat.portee ? m.etat : null, etat)) ajouter(etat.genere, c);
    m.etat = etat;
  }
  boite.hidden = !m.ol.childElementCount;
}
