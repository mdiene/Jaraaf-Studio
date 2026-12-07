// Liste fermée (SPEC_SAMM 4) : chaque action donne une ligne à copier. Rien n'est exécuté ni envoyé.
// Les valeurs viennent de l'état lu : motif ASCII strict, refus plutôt qu'échappement.
const NOM = /^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/;
const TICKET = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;
const CODE = /^[A-Za-z0-9][A-Za-z0-9-]{0,19}$/;
const VALEUR = /^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,39}$/;
const FICHIER = /^(\.scratch|\.xamxam|etat|docs\/specs)\/[A-Za-z0-9_.][A-Za-z0-9_./-]{0,200}$/;
const BRANCHE = /^lot\/[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/;
export const DEFAUT = 'DÉFAUT';

const suspect = v => v.includes('..') || /\.env/i.test(v);

function sur(v, motif, quoi) {
  if (typeof v !== 'string' || !motif.test(v) || suspect(v)) throw new Error(`${quoi} refusé : caractères non admis`);
  return v;
}

// La ligne de preuve lit tout ce que le chemin désigne : seulement un fichier de texte, ou un dossier de .scratch/preuves/.
function fichierAdmis(c) {
  if (!FICHIER.test(c) || c.split('/').some(s => s === '' || s.endsWith('.'))) return false;
  if (/^\.scratch\/worktrees\/[^/]+$/i.test(c)) return false;
  return /\.(json|jsonl|md)$/.test(c) || c.startsWith('.scratch/preuves/');
}

// Texte lu repris entre guillemets dans PowerShell : liste d'admis ; guillemets, $, accent grave et retours à la ligne deviennent des espaces.
const dit = v => typeof v === 'string'
  ? v.replace(/’/g, "'").replace(/[^\p{L}\p{M}\p{N} .,:()'?_/-]+/gu, ' ').replace(/ {2,}/g, ' ').trim().slice(0, 200)
  : '';

const serveur = verbe =>a => `samm action ${verbe} ${sur(a.serveur, NOM, 'serveur')}`;

// Ticket écrit sans options. natt.ps1 le marque toujours « valeur à donner » : la valeur y est donc facultative.
export const sansOptions = ticket => Array.isArray(ticket?.options) && !ticket.options.length;

// Choix proposés : les options telles qu'écrites (OUI et NON pour un ticket sans options), puis DÉFAUT.
export function choixDe(ticket) {
  const o = Array.isArray(ticket?.options) ? ticket.options : null;
  const ecrites = sansOptions(ticket) ? [{ code: 'OUI', texte: 'oui' }, { code: 'NON', texte: 'non' }] : (o ?? []).filter(x => typeof x?.code === 'string');
  return [...ecrites, { code: DEFAUT, texte: ticket?.defaut }];
}

// Classe inconnue : traitée comme C.
export const exigeOui = ticket => !['R', 'S', 'J'].includes(ticket?.classe);

// « <id> : <réponse> », tel que jaraaf.ps1 repondre le découpe.
function paire({ ticket, choix, valeur, oui }) {
  const id = sur(ticket?.id, TICKET, 'ticket');
  if (!choixDe(ticket).some(o => o.code === choix)) throw new Error('option absente du ticket');
  if (exigeOui(ticket) && oui !== 'OUI') throw new Error('ticket C : taper OUI');
  if (choix === DEFAUT) return `${id} : ${DEFAUT}`;
  const code = sur(choix, CODE, 'option');
  const avecValeur = ticket.valeur_a_donner && (!sansOptions(ticket) || valeur);
  return `${id} : ${avecValeur ? `${code} ${sur(valeur, VALEUR, 'valeur à donner')}` : code}`;
}

const reponse = (projet, paires) => `jaraaf.ps1 repondre -Projet ${sur(projet, NOM, 'projet')} -Source samm -Reponse "${paires.join(' ; ')}"`;

// [{ projet, ticket, choix, valeur, oui }] -> une ligne par projet ; une entrée refusée refuse tout le panier.
export function panier(entrees) {
  const projets = new Map();
  for (const e of entrees) {
    const paires = projets.get(e.projet) ?? new Map();
    projets.set(e.projet, paires.set(e.ticket?.id, paire(e)));
  }
  return [...projets].map(([projet, paires]) => ({ projet, ligne: reponse(projet, [...paires.values()]) }));
}

const ACTIONS = {
  passe: a => `jaraaf.ps1 passe -Projet ${sur(a.projet, NOM, 'projet')}`,
  gate: a => `scratch.ps1 gate -Name ${sur(a.lot, NOM, 'lot')}`,
  ranger: () => 'tabax.ps1 xamxam ranger',
  demarrer: serveur('demarrer'),
  arreter: serveur('arreter'),
  relancer: serveur('relancer'),
  repondre: a => reponse(a.projet, [paire(a)]),
  // « Envoyer au contexte » : demande structurée tirée d'un ticket ou d'une alerte, jamais un texte saisi.
  idee({ projet, ticket, constat }) {
    const objet = ticket ?? constat;
    const sujet = dit(ticket ? ticket.question : constat?.texte);
    if (!ticket && !sujet) throw new Error('rien à envoyer');
    const tete = ticket ? `ticket ${sur(ticket.id, TICKET, 'ticket')}` : `constat ${constat.niveau === 'rouge' ? 'rouge' : 'ambre'}`;
    const lot = typeof objet.lot === 'string' && NOM.test(objet.lot) && !suspect(objet.lot) ? `, lot ${objet.lot}` : '';
    return `jaraaf.ps1 idee -Projet ${sur(projet, NOM, 'projet')} -Texte "${tete}${lot} : ${sujet}"`;
  },
  preuve({ chemin }) {
    const admis = typeof chemin === 'string' && !suspect(chemin);
    if (admis && BRANCHE.test(chemin)) return `git log --oneline -n 5 ${chemin}`;
    if (admis && fichierAdmis(chemin)) return `Get-ChildItem -LiteralPath '${chemin}' -File | Get-Content`;
    throw new Error('preuve refusée : chemin hors des dossiers admis');
  },
};

export function commande(action, args = {}) {
  if (!Object.hasOwn(ACTIONS, action)) throw new Error('action hors liste');
  return ACTIONS[action](args);
}

const liste = v => Array.isArray(v) ? v.filter(Boolean) : [];
// Étapes dont chaque nœud montre la preuve.
const ETAPES = { s: [0, 1, 2, 6], g: [3, 5], sk: [4] };

// Texte lu mis dans un libellé : borné, sans retour à la ligne ni caractère de direction.
const texte = v => typeof v === 'string' || typeof v === 'number' ? String(v).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').slice(0, 120) : 'n/d';

// Une action dont la ligne serait refusée n'est pas proposée.
function proposable({ action, args }) {
  if (action === 'repondre') return true;
  try { commande(action, args); return true; } catch { return false; }
}

// Entrées du menu d'un nœud : { action, libelle, args, ou }. `repondre` attend encore choix, valeur et OUI.
export function menu(etat, noeud) {
  if (etat?.portee !== 'depot') return [];
  const projet = etat.projet.nom;
  const depot = `dans le dépôt ${texte(projet)}`;
  const entree = (action, libelle, args = {}, ou = depot) => ({ action, libelle, args, ou });
  const sorties = [];

  if (noeud === 'j' || noeud === 'o') sorties.push(entree('passe', 'Passe de Jaraaf', { projet }, 'terminal PowerShell'));
  if (noeud === 'x') sorties.push(entree('ranger', 'Ranger Xamxam'));
  if (noeud === 'm' || noeud === 'j') {
    for (const ticket of liste(etat.tickets)) {
      if (noeud === 'm' && ticket.pour !== 'moussa') continue;
      sorties.push(entree('repondre', `Répondre : ${texte(ticket.id)} (${texte(ticket.classe)})`, { projet, ticket },
        'terminal PowerShell ; -Source samm attend la livraison K28c de la trousse'));
    }
  }
  for (const nom of noeud === 'acc' ? [projet, 'jaraaf'] : noeud === 'j' ? ['jaraaf'] : []) {
    for (const [action, verbe] of [['demarrer', 'Démarrer'], ['arreter', 'Arrêter'], ['relancer', 'Relancer']]) {
      sorties.push(entree(action, `${verbe} le serveur ${nom}`, { serveur: nom }, 'sans effet avant la livraison de Sàmm'));
    }
  }

  const vues = new Set();
  for (const b of liste(etat.branches)) {
    if ((noeud === 's' || noeud === 'g') && ['active', 'paused'].includes(b.statut_lot)) {
      sorties.push(entree('gate', `Porte du lot ${texte(b.lot)}`, { lot: b.lot }, `dans le worktree du lot ${texte(b.lot)}`));
    }
    for (const etape of liste(b.etapes)) {
      if (!Object.hasOwn(ETAPES, noeud) || !ETAPES[noeud].includes(etape.n)) continue;
      for (const c of liste(etape.cases)) {
        if (typeof c.preuve !== 'string' || vues.has(c.preuve)) continue;
        vues.add(c.preuve);
        sorties.push(entree('preuve', `Voir la preuve : ${texte(b.lot)}, ${texte(c.texte)}`, { chemin: c.preuve },
          c.preuve.startsWith('etat/') ? `dans le dossier Jaraaf de ${texte(projet)}` : depot));
      }
    }
  }
  return sorties.filter(proposable);
}
