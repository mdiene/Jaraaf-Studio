// Liste fermée (SPEC_SAMM 4) : chaque action donne une ligne à copier. Rien n'est exécuté ni envoyé.
// Les valeurs viennent de l'état lu : motif ASCII strict, refus plutôt qu'échappement.
const NOM = /^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/;
const TICKET = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;
const CODE = /^[A-Za-z0-9][A-Za-z0-9-]{0,19}$/;
const VALEUR = /^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,39}$/;
const FICHIER = /^(\.scratch|\.xamxam|etat)\/[A-Za-z0-9_.][A-Za-z0-9_./-]{0,200}$/;
const BRANCHE = /^lot\/[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/;
export const DEFAUT = 'DÉFAUT';

function sur(v, motif, quoi) {
  if (typeof v !== 'string' || !motif.test(v)) throw new Error(`${quoi} refusé : caractères non admis`);
  return v;
}

const serveur = verbe => a => `samm action ${verbe} ${sur(a.serveur, NOM, 'serveur')}`;

const ACTIONS = {
  passe: a => `jaraaf.ps1 passe -Projet ${sur(a.projet, NOM, 'projet')}`,
  gate: a => `scratch.ps1 gate -Name ${sur(a.lot, NOM, 'lot')}`,
  ranger: () => 'tabax.ps1 xamxam ranger',
  demarrer: serveur('demarrer'),
  arreter: serveur('arreter'),
  relancer: serveur('relancer'),
  repondre({ projet, ticket, choix, valeur, oui }) {
    const id = sur(ticket?.id, TICKET, 'ticket');
    if (choix !== DEFAUT && !(Array.isArray(ticket.options) && ticket.options.some(o => o?.code === choix))) {
      throw new Error('option absente du ticket');
    }
    // Classe inconnue : traitée comme C.
    if (!['R', 'S', 'J'].includes(ticket.classe) && oui !== 'OUI') throw new Error('ticket C : taper OUI');
    let reponse = choix === DEFAUT ? DEFAUT : sur(choix, CODE, 'option');
    if (ticket.valeur_a_donner && choix !== DEFAUT) reponse += ` ${sur(valeur, VALEUR, 'valeur à donner')}`;
    return `jaraaf.ps1 repondre -Projet ${sur(projet, NOM, 'projet')} -Source samm -Reponse "${id} : ${reponse}"`;
  },
  preuve({ chemin }) {
    const admis = typeof chemin === 'string' && !chemin.includes('..') && !/(^|\/)\.env/i.test(chemin);
    if (admis && BRANCHE.test(chemin)) return `git log --oneline -n 5 ${chemin}`;
    if (admis && FICHIER.test(chemin)) return `Get-ChildItem -LiteralPath '${chemin}' -File | Get-Content`;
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

// Entrées du menu d'un nœud : { action, libelle, args, ou }. `repondre` attend encore choix, valeur et OUI.
export function menu(etat, noeud) {
  if (etat?.portee !== 'depot') return [];
  const projet = etat.projet.nom;
  const depot = `dans le dépôt ${projet}`;
  const entree = (action, libelle, args = {}, ou = depot) => ({ action, libelle, args, ou });
  const sorties = [];

  if (noeud === 'j' || noeud === 'o') sorties.push(entree('passe', 'Passe de Jaraaf', { projet }, 'terminal PowerShell'));
  if (noeud === 'x') sorties.push(entree('ranger', 'Ranger Xamxam'));
  if (noeud === 'm' || noeud === 'j') {
    for (const ticket of liste(etat.tickets)) {
      if (noeud === 'm' && ticket.pour !== 'moussa') continue;
      sorties.push(entree('repondre', `Répondre : ${ticket.id} (${ticket.classe})`, { projet, ticket },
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
      sorties.push(entree('gate', `Porte du lot ${b.lot}`, { lot: b.lot }, `dans le worktree du lot ${b.lot}`));
    }
    for (const etape of liste(b.etapes)) {
      if (!ETAPES[noeud]?.includes(etape.n)) continue;
      for (const c of liste(etape.cases)) {
        if (!c.preuve || vues.has(c.preuve)) continue;
        vues.add(c.preuve);
        sorties.push(entree('preuve', `Voir la preuve : ${b.lot}, ${c.texte}`, { chemin: c.preuve },
          String(c.preuve).startsWith('etat/') ? `dans le dossier Jaraaf de ${projet}` : depot));
      }
    }
  }
  return sorties;
}
