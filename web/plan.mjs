// Plan du projet (B12) : regroupement pur. L'état est une donnée non sûre ; rien n'est écrit.
import { liste, texte } from './lots.mjs';

export const ETATS = { fait: 'fait', en_cours: 'en cours', relecture_perimee: 'relecture périmée', bloque: 'bloqué', a_venir: 'à venir' };
export const ETATS_PAQUET = ['bloque', 'en_cours', 'a_venir', 'fait'];
export const FILTRES = { tout: 'tout', urgences: 'urgences et C', bloque: 'bloqué', en_cours: 'en cours', a_venir: 'à venir', fait: 'fait' };

const chaine = v => typeof v === 'string' && v ? v : '';
const pourcent = (n, total) => total ? Math.floor(n * 100 / total) : 0; // vers le bas : ne pas surestimer
const bloquant = t => t.classe === 'C' || /coupe-circuit/i.test(chaine(t.question));
const presse = x => x?.urgent === true || x?.classe === 'C';

// Un lot : `etat` imposé par le bloc plan, sinon déduit de sa branche et de ses tickets ouverts.
function lot(nom, branche, tickets, etat) {
  etat ??= branche?.statut_lot === 'merged' ? 'fait'
    : liste(branche?.etapes).some(e => e.etat === 'echec') || tickets.some(bloquant) ? 'bloque'
    : branche?.relecture_perimee === true ? 'relecture_perimee'
    : branche ? 'en_cours' : 'a_venir';
  return { nom: texte(nom), etat, agent: texte(branche?.agent), urgent: etat !== 'fait' && [branche, ...tickets].some(presse) };
}

function paquet(p, lots) {
  const faits = lots.filter(l => l.etat === 'fait').length;
  const etat = lots.some(l => l.etat === 'bloque') ? 'bloque'
    : lots.length && faits === lots.length ? 'fait'
    : lots.some(l => l.etat !== 'a_venir') ? 'en_cours' : 'a_venir';
  return {
    id: texte(p.id), titre: texte(p.titre), package: chaine(p.package) || 'Général', priorite: Number.isFinite(p.priorite) ? String(p.priorite) : chaine(p.priorite),
    enAvant: p.en_avant === true, lots, etat, pct: pourcent(faits, lots.length),
    urgent: etat !== 'fait' && (p.urgent === true || lots.some(l => l.urgent)),
  };
}

function duPlan(etat, ticketsDe, brancheDe) {
  return liste(etat.plan.paquets).map(p => paquet(p, liste(p.lots).map(l => {
    const vu = Object.hasOwn(ETATS, chaine(l.etat)) ? l.etat : 'a_venir';
    const x = lot(l.nom, brancheDe.get(l.nom), ticketsDe(l.nom), vu);
    if (vu !== 'fait' && presse(l)) x.urgent = true;
    return x;
  })));
}

// Sans bloc plan : les branches, puis les tickets sans branche, groupés par `package`.
function deduit(etat, ticketsDe, brancheDe) {
  const groupes = new Map();
  const ranger = (pack, l) => {
    const nom = chaine(pack) || 'Général';
    if (!groupes.has(nom)) groupes.set(nom, []);
    groupes.get(nom).push(l);
  };
  for (const b of liste(etat.branches)) ranger(b.package, lot(b.lot, b, ticketsDe(b.lot)));
  const seuls = new Map(); // une case par lot cité, même avec plusieurs tickets
  for (const t of liste(etat.tickets)) {
    if (brancheDe.has(t.lot)) continue;
    const nom = chaine(t.lot) || t.id;
    seuls.set(nom, [...seuls.get(nom) ?? [], t]);
  }
  for (const [nom, ts] of seuls) ranger(ts.find(t => chaine(t.package))?.package, lot(nom, null, ts));
  return [...groupes].map(([nom, lots]) => paquet({ id: nom, titre: nom, package: nom }, lots));
}

const rang = p => /haute/i.test(p) ? 0 : Number.isNaN(parseFloat(p)) ? Number.MAX_VALUE : parseFloat(p);
const cles = p => [!p.enAvant, !p.urgent, p.etat !== 'bloque', p.etat !== 'en_cours', rang(p.priorite)];
function ordre(a, b) {
  const x = cles(a), y = cles(b);
  const i = x.findIndex((v, k) => v !== y[k]);
  return i < 0 ? 0 : Number(x[i]) - Number(y[i]);
}

export function grouper(etat) {
  const tickets = liste(etat.tickets);
  const brancheDe = new Map(liste(etat.branches).map(b => [b.lot, b]));
  const ticketsDe = nom => tickets.filter(t => t.lot === nom && chaine(nom));
  const releve = Array.isArray(etat.plan?.paquets);
  const paquets = (releve ? duPlan : deduit)(etat, ticketsDe, brancheDe).sort(ordre);
  const lots = paquets.flatMap(p => p.lots);
  return {
    releve, paquets, total: lots.length,
    lots: Object.fromEntries(Object.keys(ETATS).map(e => {
      const n = lots.filter(l => l.etat === e).length;
      return [e, [n, pourcent(n, lots.length)]];
    })),
    parEtat: Object.fromEntries(ETATS_PAQUET.map(e => [e, paquets.filter(p => p.etat === e).length])),
    urgences: paquets.filter(p => p.urgent).length,
  };
}

export const filtrer = (paquets, f) => f === 'tout' ? paquets
  : paquets.filter(p => f === 'urgences' ? p.urgent : p.etat === f);
export const aTraiter = paquets => paquets.filter(p => p.urgent || p.etat === 'bloque');
