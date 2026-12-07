// « Envoyer au contexte » (B8) : chaque ticket et chaque alerte donne la ligne `jaraaf.ps1 idee` à copier. Rien n'est exécuté.
import { commande } from './actions/actions.mjs';

const liste = v => Array.isArray(v) ? v.filter(Boolean) : [];

export function envois(etat) {
  if (etat?.portee !== 'depot') return [];
  const projet = etat.projet.nom;
  return [...liste(etat.tickets).map(ticket => ({ projet, ticket })), ...liste(etat.alertes).map(constat => ({ projet, constat }))]
    .flatMap(args => {
      try {
        const ligne = commande('idee', args);
        return [{ titre: ligne.slice(ligne.indexOf('"') + 1, -1), ligne }];
      } catch { return []; } // une ligne refusée n'est pas proposée
    });
}

export function contexte(doc, section, etat) {
  const lignes = envois(etat);
  const cle = JSON.stringify(lignes);
  if (section.cle === cle) return; // relecture à état égal : un repli ouvert le reste
  section.cle = cle;
  const el = (tag, texte = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  section.hidden = !lignes.length;
  section.replaceChildren(...(lignes.length ? [
    el('h2', 'Envoyer au contexte'),
    el('p', 'Ligne à copier dans un terminal PowerShell.'),
    ...lignes.map(l => el('details', '', el('summary', l.titre), el('code', l.ligne))),
  ] : []));
}
