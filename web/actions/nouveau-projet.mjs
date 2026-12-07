// « Nouveau projet » : contrôle de la saisie et textes à copier. Rien n'est exécuté, écrit ni envoyé.
// Qui a le droit d'exécuter vient de la table passée en argument (autorisations.json), jamais d'ici.
import { commande } from './actions.mjs';

// Saisie non sûre : liste de caractères admis, refus plutôt qu'échappement (aucun guillemet ni séparateur).
const CHAMPS = {
  nom: { requis: true, motif: /^[a-z0-9][a-z0-9-]{0,39}$/, message: 'Minuscules, chiffres et tirets, 40 caractères au plus.' },
  dossier: { requis: true, motif: /^(?=.{1,160}$)C:\\IT-Mozaic(\\[a-z0-9]([a-z0-9 ._-]*[a-z0-9_-])?)+$/i, message: 'Dossier sous C:\\IT-Mozaic\\ : lettres sans accent, chiffres, espaces, points, tirets.' },
  alias: { motif: /^[a-z0-9][a-z0-9 -]{0,39}$/, message: 'Minuscules, chiffres, espaces et tirets.' },
  criticite: { requis: true, motif: /^[123]$/, message: 'Choisir 1, 2 ou 3.' },
  cheminsC: { motif: /^(?=.{1,200}$)[a-z0-9_.*][a-z0-9_.*/-]*(,[a-z0-9_.*][a-z0-9_.*/-]*)*$/i, message: 'Motifs de chemins séparés par des virgules, par exemple web/actions/**.' },
  depot: { requis: true, motif: /^[a-z0-9][a-z0-9-]{0,38}\/(?!\.(git)?$)[a-z0-9_.][a-z0-9._-]{0,99}$/i, message: 'Dépôt GitHub au format compte/nom.' },
  finalite: { motif: /^[\p{Script=Latin}\p{N}][\p{Script=Latin}\p{M}\p{N} .,:()/+-]{0,159}$/u, message: 'Texte court, sans apostrophe, guillemet ni point-virgule.' },
};

function valeur(champ, v) {
  if (champ === 'criticite' && typeof v === 'number') return String(v);
  if (v === undefined || v === null) return '';
  // Contrôlé avant le découpage : trim() effacerait un retour à la ligne en bord de motif.
  if (typeof v !== 'string' || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(v)) return null;
  return champ === 'cheminsC' ? v.split(',').map(m => m.trim()).filter(Boolean).join(',') : v;
}

// { champ: message } ; vide si la saisie est admise.
export function erreurs(saisie) {
  const sorties = {};
  for (const [champ, { requis, motif, message }] of Object.entries(CHAMPS)) {
    const v = valeur(champ, saisie?.[champ]);
    const admis = v === '' ? !requis : v !== null && motif.test(v) && !v.includes('..') && !/\.env/i.test(v);
    if (!admis) sorties[champ] = message;
  }
  return sorties;
}

const bloc = (ou, texte) => ({ ou, texte });
const TERMINAL = 'terminal PowerShell';

const ETAPES = [
  { id: 'identite', titre: 'Identité du projet', blocs: () => [] },
  { id: 'creer', titre: 'Créer le projet', blocs: v => [bloc(`${TERMINAL}, puis taper OUI`,
    `pwsh -File C:\\IT-Mozaic\\scratch-kit\\outils\\nouveau-projet.ps1 -Nom ${v.nom} -Chemin '${v.dossier}' -Criticality ${v.criticite}`
    + [['Alias', v.alias], ['CheminsC', v.cheminsC], ['Finalite', v.finalite]].map(([p, x]) => x ? ` -${p} '${x}'` : '').join(''))] },
  { id: 'github', titre: 'Brancher GitHub', blocs: v => [bloc(TERMINAL, `git -C '${v.dossier}' remote add origin https://github.com/${v.depot.replace(/\.git$/i, '')}.git`)] },
  { id: 'superviser', titre: 'Superviser', blocs: v => [
    bloc(`${TERMINAL} ; sans effet avant la livraison de Sàmm`, commande('demarrer', { serveur: v.nom })),
    bloc('fenêtre Claude Code de Jaraaf', `/jaraaf start ${v.nom}`),
    bloc('fenêtre Claude Code de Bëkk-néeg', `/bekneeg start ${v.nom}`),
  ] },
  { id: 'bekneeg', titre: 'Alimenter Bëkk-néeg', blocs: v => [bloc('session Bëkk-néeg, après /bekneeg start',
    `Projet ${v.nom} (${v.dossier}). Lis le brief du projet, puis ouvre une fiche par bloc : but, découpage en lots, critères vérifiables, tests à préparer. Envoie chaque fiche à Jaraaf.`)] },
  { id: 'cadrage', titre: 'Session S0 : cadrage', blocs: v => [
    bloc(TERMINAL, `Set-Location -LiteralPath '${v.dossier}'`),
    bloc(TERMINAL, 'claude --permission-mode auto'),
    bloc('session Claude Code ouverte', `Tu travailles sur ${v.nom} de Moussa Diene. Lot S0, documentation seulement : charge mozaic-dev-method puis scratch-methode ; brief, ADR, données d’essai, REVIEW.md. Aucun code, aucune action en ligne.`),
  ] },
  { id: 'premier-push', titre: 'Premier push', blocs: v => [bloc(`${TERMINAL}, après la fusion de S0`, `git -C '${v.dossier}' push -u origin main`)] },
];

const propre = (objet, cle) => objet && Object.hasOwn(objet, cle) ? objet[cle] : undefined;

function autorisation(table, id) {
  const code = propre(table?.etapes, id)?.niveau;
  const libelle = propre(table?.niveaux, code)?.libelle;
  if (typeof libelle !== 'string') throw new Error(`table des autorisations : étape ${id} sans niveau connu`);
  return { niveau: code, libelle };
}

// Les 7 étapes ; une saisie ou une table refusée n'en rend aucune.
export function etapes(saisie, table) {
  const refus = Object.keys(erreurs(saisie));
  if (refus.length) throw new Error(`saisie refusée : ${refus.join(', ')}`);
  const v = Object.fromEntries(Object.keys(CHAMPS).map(c => [c, valeur(c, saisie[c])]));
  return ETAPES.map(({ id, titre, blocs }, i) => ({ n: i + 1, id, titre, ...autorisation(table, id), blocs: blocs(v) }));
}
