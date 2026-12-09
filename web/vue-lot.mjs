// Vue du lot (B14a) : bandeau, circuit de 8 étapes, tickets, HANDOFF, porte. Texte lu par textContent ; rien n'est écrit.
import { ETATS, liste, texte, dit } from './lots.mjs';
import { sessions, net, NON_RELEVE } from './sessions.mjs';
import { commande } from './actions/actions.mjs';
import { installerJournal } from './journal.mjs';

export const NOMS = ['Fiche et ticket', 'Spécification', 'Code et tests', 'Porte', 'Décisions de Moussa', 'Double relecture', 'Fusion', 'Clôture'];
const SCHEMA = [0, 1, 2, 3, null, 4, 5, 6]; // étape de la méthode -> `etapes[].n` ; les décisions n'ont pas d'étape relevée
const DECISION = 4;
const RELEVE = 'non relevé';
const cases = e => liste(e?.cases).map(c => ({ fait: c.fait === true, texte: net(c.texte) || 'n/d', preuve: net(c.preuve) || 'n/d' }));
const coche = c => `${c.fait ? '✓' : '✗'} ${c.texte} · ${c.preuve}`;

export function modele(etat, nom) {
  const b = liste(etat?.branches).find(x => texte(x.lot) === nom);
  if (!b) return null;
  const sch = liste(b.etapes);
  const de = n => sch.find(e => e.n === n);
  const tickets = liste(etat.tickets).filter(t => texte(t.lot) === nom);
  const attend = tickets.some(t => t.classe === 'C');
  const etapes = NOMS.map((n, i) => {
    const e = de(SCHEMA[i]);
    const s = !sch.length ? RELEVE : i === DECISION ? (attend ? 'question' : !de(4) ? RELEVE : de(4).etat === 'a_venir' ? 'a_venir' : 'fait') : e?.etat ?? RELEVE;
    return { nom: n, etat: s, halo: false, cases: cases(e) };
  });
  // Le halo va sur le premier blocage du circuit : un échec, puis la décision attendue, puis une question.
  const bloque = !sch.length ? -1 : [etapes.findIndex(e => e.etat === 'echec'), attend ? DECISION : -1, etapes.findIndex(e => e.etat === 'question')].find(i => i >= 0) ?? -1;
  if (bloque >= 0) etapes[bloque].halo = true;
  const courant = bloque >= 0 ? bloque : (i => i < 0 ? etapes.length - 1 : i)(etapes.findIndex(e => e.etat !== 'fait'));
  const porte = de(3)?.etat;
  const mienne = sessions(etat).sessions.find(x => x.lot === nom);
  let gate = [];
  try { gate = [commande('gate', { lot: nom })]; } catch { /* nom refusé : pas de commande */ }
  // L'étape d'un ticket : celle qui le cite, sinon les décisions.
  const etapeDe = t => { const i = typeof t.id === 'string' && t.id ? SCHEMA.indexOf(sch.find(e => e.ticket === t.id)?.n) : -1; return i < 0 ? DECISION : i; };
  return {
    nom,
    courant,
    etapes,
    bandeau: [
      ['classe', net(b.classe) || 'n/d'],
      ['étape', sch.length ? `${courant + 1} sur 8` : RELEVE],
      ['porte', porte === 'fait' ? 'PASS' : porte === 'echec' ? 'échec' : porte ? 'pas encore' : RELEVE],
      ['relecture', typeof b.relecture_perimee === 'boolean' ? (b.relecture_perimee ? 'périmée' : 'à jour') : RELEVE],
      ['décisions en attente', String(tickets.length)],
    ],
    tickets: tickets.map(t => ({ id: net(t.id) || 'n/d', question: net(t.question) || 'n/d', classe: net(t.classe) || 'n/d', pour: net(t.pour) || 'n/d', etape: etapeDe(t) })),
    handoff: { lignes: mienne?.resume ?? [], message: mienne ? 'session relevée, sans résumé' : NON_RELEVE, etat: mienne ? `HANDOFF ${mienne.handoff}` : '' },
    porte: { cases: cases(de(3)), rappel: b.classe === 'C' ? 'PASS ne suffit pas sur un lot C : relecture signée et cérémonie C requises' : '' },
    commandes: gate,
  };
}

// `retour(nom)` rend le focus au bouton « Vue du lot ». Rend { noeud, ouvrir, rafraichir }.
export function installerVueLot(el, retour, doc) {
  const noeud = el('aside');
  noeud.id = 'vue-lot';
  noeud.hidden = true;
  noeud.setAttribute('role', 'dialog');
  noeud.setAttribute('tabindex', '-1');
  const titre = el('h2'), place = el('div');
  let etat = null, nom = null, sel = 0, vu = '';
  const cacher = () => { nom = fixe.lot = null; vu = ''; noeud.hidden = true; place.replaceChildren(); };
  const fermer = () => { const q = nom; cacher(); retour(q); };
  const x = el('button', 'Fermer');
  x.onclick = fermer;
  const fixe = { lot: '' }, journal = installerJournal(el, fixe); // journal préfiltré sur le lot ouvert
  noeud.append(el('header', '', '', titre, x), place, journal.noeud);
  noeud.onkeydown = e => {
    if (e.key !== 'Escape') return;
    e.stopPropagation(); // le panneau et le graphe gardent leur propre Échap
    fermer();
  };
  const foyers = new Map(); // clé -> bouton du dessin courant : le focus lui est rendu après un clic
  const bouton = (t, action, cle) => { const b = el('button', t); b.type = 'button'; b.onclick = action; b.cle = cle; foyers.set(cle, b); return b; };
  const choisir = i => { sel = i; vu = ''; peindre(); };
  const bloc = (t, lignes, vide) => [el('h3', t), lignes.length ? el('ul', '', '', ...lignes.map(l => el('li', l))) : el('p', vide, 'vide')];

  function peindre() {
    const m = modele(etat, nom);
    if (!m) { vu = ''; return place.replaceChildren(el('p', `lot ${RELEVE} dans l’état lu`, 'vide')); } // lot du plan sans branche : on le dit
    const signature = JSON.stringify([m, sel]);
    if (signature === vu) return;
    vu = signature;
    const avait = doc?.activeElement; // refaire le dessin détruit le bouton focalisé : on lui rend le focus
    const garde = noeud.contains?.(avait) ? avait.cle : null;
    foyers.clear();
    const e = m.etapes[sel];
    const choisies = sel === DECISION ? m.tickets.filter(t => t.classe === 'C' || t.etape === DECISION).map(t => `${t.id} : ${t.question}`) : e.cases.map(coche);
    place.replaceChildren(
      el('dl', '', 'entete', ...m.bandeau.flatMap(([k, v]) => [el('dt', k), el('dd', v)])),
      el('p', 'pas de fusion forcée', 'repere'),
      el('ol', '', 'circuit', ...m.etapes.map((p, i) => {
        const li = el('li', '', `etape${p.halo ? ' halo' : ''}${i === sel ? ' choisie' : ''}`, bouton(p.nom, () => choisir(i), 'e' + i), el('span', dit(ETATS, p.etat), 'etat'));
        li.setAttribute('data-etat', p.etat);
        return li;
      })),
      el('h3', `Étape : ${e.nom}`),
      ...bloc('Cases et preuves', choisies, 'aucune'),
      el('h3', 'Tickets du lot'),
      m.tickets.length ? el('table', '', '', ...m.tickets.map((t, k) => el('tr', '', '', el('td', '', '', bouton(t.id, () => choisir(t.etape), 't' + k)),
        el('td', t.question), el('td', `classe ${t.classe}`), el('td', `pour ${t.pour}`)))) : el('p', 'Aucun ticket', 'vide'),
      el('h3', 'HANDOFF'),
      ...(m.handoff.lignes.length ? [el('p', m.handoff.etat), el('ul', '', 'handoff', ...m.handoff.lignes.map(l => el('li', l)))] : [el('p', m.handoff.message, 'vide')]),
      ...bloc('Porte', m.porte.cases.map(coche), RELEVE),
      ...(m.porte.rappel ? [el('p', m.porte.rappel, 'repere')] : []),
      el('h3', 'Commandes à copier'),
      ...m.commandes.map(c => el('code', c)));
    foyers.get(garde)?.focus?.({ preventScroll: true });
  }

  return {
    noeud,
    cacher,
    ouvrir(choisi) {
      nom = fixe.lot = choisi;
      vu = '';
      titre.textContent = net(nom);
      noeud.setAttribute('aria-label', `Vue du lot ${net(nom)}`);
      noeud.hidden = false;
      sel = modele(etat, nom)?.courant ?? 0;
      journal.rafraichir(etat?.journal);
      peindre();
      x.focus?.({ preventScroll: true });
    },
    rafraichir(lu) {
      etat = lu;
      if (nom !== null) { journal.rafraichir(etat?.journal); peindre(); }
    },
  };
}
