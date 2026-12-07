// Actions du plan (B12-2) : lignes à copier. Rien n'est exécuté, écrit ni envoyé.
// Qui a le droit d'exécuter, et depuis quelle trousse `prioriser` existe, viennent de la table passée en argument.
const PROJET = /^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/;
const ITEM = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;

function sur(v, motif, quoi) {
  if (typeof v !== 'string' || !motif.test(v) || v.includes('..') || /\.env/i.test(v)) throw new Error(`${quoi} refusé : caractères non admis`);
  return v;
}

// Texte libre entre guillemets PowerShell : liste de caractères admis, le reste devient une espace.
export const neutre = v => (typeof v === 'string' ? v : '')
  .replace(/[^\p{Script=Latin}\p{M}\p{N} .,:?!()/+_-]+/gu, ' ')
  .replace(/\.env/gi, ' ')
  .replace(/ {2,}/g, ' ').trim().slice(0, 160);

function plein(v) {
  const t = neutre(v);
  if (!t) throw new Error('texte vide ou sans caractère admis');
  return t;
}

const propre = (objet, cle) => objet && Object.hasOwn(objet, cle) ? objet[cle] : undefined;

function autorisation(table, id) {
  const entree = propre(table?.plan, id);
  const libelle = propre(table?.niveaux, entree?.niveau)?.libelle;
  if (typeof libelle !== 'string') throw new Error(`table des autorisations : action ${id} sans niveau connu`);
  return { ...entree, libelle };
}

function atteint(kit, depuis) {
  const parts = v => typeof v === 'string' && /^\d+(\.\d+)*$/.test(v) ? v.split('.').map(Number) : null;
  const a = parts(kit), b = parts(depuis);
  if (!a || !b) return false;
  const i = b.findIndex((n, k) => (a[k] ?? 0) !== n);
  return i < 0 || (a[i] ?? 0) > b[i];
}

const idee = (a, texte, nature = '') => `jaraaf.ps1 idee -Projet ${sur(a.projet, PROJET, 'projet')}${nature} -Texte "${texte}"`;

// action -> (arguments, table) -> [clé de la table, ligne]
const ACTIONS = {
  priorite(a, table) {
    const id = sur(a.id, ITEM, 'identifiant');
    if (atteint(a.kit, propre(table?.plan, 'prioriser')?.depuis_kit)) {
      return ['prioriser', `jaraaf.ps1 prioriser -Projet ${sur(a.projet, PROJET, 'projet')} -Item ${id} ${a.enAvant ? '-Retirer' : '-EnAvant'}`];
    }
    return ['idee', idee(a, `${a.enAvant ? 'Retirer la priorité de' : 'Prioriser'} ${id} : ${neutre(a.titre)}`)];
  },
  // Plan non relevé : le « paquet » est un domaine (« Général », « paie et conformité »), du texte libre.
  remarque: a => ['remarque', idee(a, `Remarque sur ${a.releve === false ? plein(a.id) : sur(a.id, ITEM, 'identifiant')} : ${plein(a.texte)}`, ' -Nature remarque')],
  chercher: a => ['chercher', `jaraaf.ps1 chercher -Projet ${sur(a.projet, PROJET, 'projet')} -Mots "${plein(a.titre)}"`],
};

export function ligne(action, args, table) {
  if (!Object.hasOwn(ACTIONS, action)) throw new Error('action hors liste');
  const [cle, texte] = ACTIONS[action](args, table);
  const { niveau, libelle } = autorisation(table, cle);
  return { ligne: texte, ou: 'terminal PowerShell', niveau, libelle };
}
