// Cartes des agents (B10) : partie pure. Tout vient de l'état lu ; champ absent = « n/d ».
import { AGENTS } from './graphe.mjs';
import { preparer, lu } from './interaction.mjs';

// Identifiants de agents.json (ceux de branches[].agent), dans l'ordre de AGENTS.
const IDS = ['developpeur', 'testeur', 'controleur', 'base-donnees', 'redacteur', 'conformite', 'designer'];
const ETATS = ['actif', 'en attente', 'repos', 'absent'];
const objets = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
const texte = v => Array.isArray(v) ? v.map(lu).join(', ') || 'n/d' : lu(v);
// Lot ouvert : sa passation est dans son worktree ; à la fusion elle passe dans Xamxam.
const passation = b => b.statut_lot === 'merged' ? `.xamxam/passations/HANDOFF-${b.lot}.md` : `.scratch/worktrees/${b.lot}/.claude/HANDOFF-${b.lot}.md`;

export function equipe(etat) {
  const branches = objets(etat?.branches);
  const connu = branches.some(b => typeof b.agent === 'string');
  return AGENTS.map((nom, i) => {
    const dit = objets(etat?.equipe).find(a => a.id === IDS[i]) ?? {};
    const siens = branches.filter(b => b.agent === IDS[i]);
    const ouverts = siens.filter(b => b.statut_lot !== 'merged');
    const nommes = siens.filter(b => typeof b.lot === 'string' && b.lot); // sans nom de lot : aucune passation à viser
    const deduit = !connu ? 'état inconnu' : ouverts.some(b => b.statut_lot === 'active') ? 'actif' : ouverts.length ? 'en attente' : 'repos';
    return {
      nom,
      etat: ETATS.includes(dit.etat) ? dit.etat : deduit,
      champs: [
        ['fonction', texte(dit.fonction)],
        ['travail en cours', !connu ? 'n/d' : ouverts.map(b => `${lu(b.lot)} (${lu(b.statut_lot)})`).join(', ') || 'aucun'],
        ['skills', texte(dit.skills)],
        ['périmètre', texte(dit.perimetre)],
      ],
      gestes: [
        { libelle: 'Pause', motif: 'hors liste fermée : sans exécution' },
        ...nommes.map(b => ({
          libelle: `Voir son HANDOFF : ${lu(b.lot)}`,
          resultat: preparer({ action: 'preuve', args: { chemin: passation(b) }, ou: `dans le dépôt ${lu(etat.projet?.nom)}` }),
        })),
        ...(nommes.length ? [] : [{ libelle: 'Voir son HANDOFF', motif: 'aucun lot relevé' }]),
        { libelle: 'Envoyer au contexte', motif: 'pas encore disponible (B8)' },
      ],
    };
  });
}
