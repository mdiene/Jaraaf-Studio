// Assistant « Nouveau projet » : formulaire, puis les textes à copier. La page n'exécute rien et n'écrit rien :
// aucun niveau n'a de bouton d'exécution, et le libellé de qui peut exécuter vient de la table lue.
import { erreurs, etapes } from './actions/nouveau-projet.mjs';

const TOTAL = 7;
const CHAMPS = [
  ['nom', 'Nom'],
  ['dossier', 'Dossier', 'C:\\IT-Mozaic\\…'],
  ['alias', 'Alias (facultatif)'],
  ['criticite', 'Criticité'],
  ['cheminsC', 'Chemins C (facultatif)', 'web/actions/**, db/**'],
  ['depot', 'Dépôt GitHub', 'compte/nom'],
  ['finalite', 'Finalité (facultatif)'],
];

const lireTable = () => fetch('actions/autorisations.json')
  .then(r => r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)));

export function installerAssistant(doc, ancre, { charger = lireTable, copier = t => navigator.clipboard.writeText(t) } = {}) {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const bouton = (texte, clic, type = 'button') => {
    const b = el('button', texte);
    b.type = type;
    if (clic) b.addEventListener('click', clic);
    return b;
  };

  const champs = CHAMPS.map(([cle, nom, indice = '']) => {
    const saisie = el(cle === 'criticite' ? 'select' : 'input');
    if (cle === 'criticite') {
      saisie.append(...['', '1', '2', '3'].map(v => { const o = el('option', v || 'Choisir'); o.value = v; return o; }));
    } else {
      saisie.placeholder = indice;
      saisie.autocomplete = 'off';
      saisie.spellcheck = false;
    }
    saisie.id = `np-${cle}`;
    saisie.value = '';
    const erreur = el('p', '', 'erreur');
    erreur.id = `np-${cle}-erreur`;
    saisie.setAttribute('aria-describedby', erreur.id);
    const etiquette = el('label', nom);
    etiquette.htmlFor = saisie.id;
    return { cle, saisie, erreur, bloc: el('div', '', 'champ', etiquette, saisie, erreur) };
  });

  let liste = null;
  let rang = 1;
  let occupe = false;
  const dialogue = el('dialog');
  dialogue.id = 'assistant';
  dialogue.setAttribute('aria-labelledby', 'assistant-titre');
  const titre = el('h2');
  titre.id = 'assistant-titre';
  titre.tabIndex = -1;
  const corps = el('div', '', 'corps');
  const message = el('p', '', 'erreur');
  message.setAttribute('role', 'alert');
  // Le focus reste dans le dialogue : « Précédent » se masque à l'étape 1.
  const precedent = bouton('Précédent', () => { montrer(rang - 1); titre.focus(); });
  const suivant = bouton('Suivant', null, 'submit');
  const formulaire = el('form', '', '', titre, corps, message,
    el('div', '', 'pied', bouton('Fermer', () => dialogue.close()), precedent, suivant));
  formulaire.noValidate = true;
  dialogue.append(formulaire);

  const texteACopier = ({ ou, texte }) => {
    const suite = el('span');
    suite.setAttribute('role', 'status');
    const copie = bouton('Copier', async () => {
      try { await copier(texte); suite.textContent = 'Copié'; }
      catch { suite.textContent = 'Copie impossible : sélectionner le texte'; }
    });
    return el('section', '', 'a-copier', el('p', ou, 'ou'), el('pre', texte), el('p', '', 'actions', copie, suite));
  };

  function montrer(n) {
    rang = n;
    const etape = n > 1 ? liste[n - 1] : null;
    titre.textContent = `Étape ${n} sur ${TOTAL} : ${etape?.titre ?? 'identité du projet'}`;
    message.textContent = '';
    precedent.hidden = n === 1;
    suivant.textContent = n === TOTAL ? 'Terminer' : 'Suivant';
    corps.replaceChildren(...(etape
      ? [el('p', etape.libelle, 'niveau'), ...etape.blocs.map(texteACopier)]
      : champs.map(c => c.bloc)));
  }

  formulaire.addEventListener('submit', async e => {
    e.preventDefault();
    if (rang === TOTAL) return dialogue.close();
    if (rang > 1) { montrer(rang + 1); return titre.focus(); }
    const saisie = Object.fromEntries(champs.map(c => [c.cle, c.saisie.value]));
    const refus = erreurs(saisie);
    for (const c of champs) {
      c.erreur.textContent = refus[c.cle] ?? '';
      c.saisie.setAttribute('aria-invalid', String(c.cle in refus));
    }
    const fautif = champs.find(c => c.cle in refus);
    if (fautif) return fautif.saisie.focus();
    if (occupe) return;
    occupe = true;
    try {
      liste = etapes(saisie, await charger());
      montrer(2);
      titre.focus();
    } catch (err) {
      message.textContent = `Autorisations illisibles : ${err.message}`;
    } finally {
      occupe = false;
    }
  });
  // Échap ferme le dialogue seul, pas aussi le nœud choisi ou le zoom derrière.
  dialogue.addEventListener('keydown', e => e.stopPropagation());

  // Toujours rouvert sur le formulaire (saisie gardée), jamais sur une étape d'avant.
  const ouvrir = bouton('Nouveau projet', () => { montrer(1); dialogue.showModal(); });
  ouvrir.className = 'ouvrir-assistant';
  ancre.after(ouvrir, dialogue);
  montrer(1);
}
