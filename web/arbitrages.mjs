// Arbitrages : tickets de l'état et panier. Une ligne à copier par projet ; rien n'est envoyé, écrit ni gardé hors de la page.
import { panier, choixDe, exigeOui } from './actions/actions.mjs';

const OU = 'terminal PowerShell ; -Source samm attend la livraison K28c de la trousse';
const lu = v => v !== null && typeof v === 'object' ? JSON.stringify(v) : String(v ?? 'n/d');

const outils = doc => {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const bouton = (texte, action, classe = '') => {
    const b = el('button', texte, classe);
    b.type = 'button';
    b.addEventListener('click', () => action(b));
    return b;
  };
  return { el, bouton };
};

// Champs d'une réponse (aussi dans le menu d'un nœud) : `saisie` est remplie, `modifie` dit qu'elle a changé.
export function champs(doc, ticket, saisie, modifie = () => {}) {
  const { el, bouton } = outils(doc);
  const champ = (cle, libelle) => {
    const i = el('input');
    i.value = saisie[cle] ?? '';
    i.addEventListener('input', () => { saisie[cle] = i.value; modifie(); });
    return el('label', libelle, '', i);
  };
  const choix = choixDe(ticket);
  const boutons = choix.map(o => bouton(`${lu(o.code)} : ${lu(o.texte)}`, b => {
    saisie.choix = o.code;
    for (const autre of boutons) autre.setAttribute('aria-pressed', String(autre === b));
    b.classList.remove('flash');
    void b.offsetWidth; // relance l'animation
    b.classList.add('flash');
    modifie();
  }, 'choix'));
  choix.forEach((o, i) => boutons[i].setAttribute('aria-pressed', String(saisie.choix !== undefined && saisie.choix === o.code)));
  return [el('p', lu(ticket.question)), ...boutons,
    ...(ticket.valeur_a_donner ? [el('p', 'valeur à donner', 'a-donner'), champ('valeur', 'Valeur à donner (ex. D-xx) ')] : []),
    ...(exigeOui(ticket) ? [champ('oui', 'Ticket C : taper OUI ')] : [])];
}

const memoires = new WeakMap();

function installer(doc, boite) {
  const { el, bouton } = outils(doc);
  const liste = el('div', '', 'tickets'), compteur = el('h2'), avis = el('p', '', 'refus'), lignes = el('div');
  const bas = el('div', '', 'panier', compteur, avis, lignes);
  bas.setAttribute('aria-live', 'polite');
  boite.append(liste, bas);
  const ajoutes = new Map(); // clé projet + ticket -> entrée du panier, sa signature et de quoi la défaire
  const saisies = new Map(); // signature -> saisie en cours
  let vu = '', compte = 0;

  function peindrePanier() {
    const n = ajoutes.size;
    compteur.textContent = `Panier (${n})`;
    if (n !== compte) {
      compte = n;
      compteur.classList.remove('impulsion');
      void compteur.offsetWidth; // relance l'animation
      compteur.classList.add('impulsion');
    }
    lignes.replaceChildren(...panier([...ajoutes.values()]).flatMap(({ ligne }) => [
      el('code', ligne), el('p', OU, 'ou'),
      bouton('Copier', b => doc.defaultView.navigator.clipboard.writeText(ligne)
        .then(() => { b.textContent = 'Copié'; }, () => { b.textContent = 'Copie refusée : sélectionner la ligne'; })),
    ]));
  }

  function fiche(projet, ticket) {
    const signature = JSON.stringify([projet, ticket]);
    const cle = JSON.stringify([projet, ticket.id]);
    const saisie = saisies.get(signature) ?? {};
    saisies.set(signature, saisie);
    const refus = el('p', '', 'refus');
    const defaire = () => {
      ajouter.textContent = 'Ajouter au panier';
      if (ajoutes.delete(cle)) peindrePanier();
    };
    const ajouter = bouton('Ajouter au panier', () => {
      const entree = { projet, ticket, ...saisie };
      try { panier([entree]); } catch (e) { refus.textContent = `Refusé : ${e.message}`; return; }
      refus.textContent = '';
      avis.textContent = '';
      ajoutes.set(cle, { ...entree, signature, defaire });
      ajouter.textContent = 'Dans le panier';
      peindrePanier();
    });
    // Liste refaite : l'entrée déjà au panier suit la nouvelle fiche.
    if (ajoutes.has(cle)) {
      ajouter.textContent = 'Dans le panier';
      ajoutes.get(cle).defaire = defaire;
    }
    return el('article', '', exigeOui(ticket) ? 'ticket critique' : 'ticket',
      el('h3', `${lu(ticket.id)} (${lu(ticket.classe)})`),
      ...champs(doc, ticket, saisie, () => { refus.textContent = ''; defaire(); }), ajouter, refus);
  }

  return (projet, tickets) => {
    const signature = JSON.stringify([projet, tickets]);
    if (signature !== vu) { // rien n'est refait sans changement : saisie et focus survivent à la relecture
      vu = signature;
      const presents = new Set(tickets.map(t => JSON.stringify([projet, t])));
      const retires = [...ajoutes].filter(([, e]) => !presents.has(e.signature));
      for (const [cle] of retires) ajoutes.delete(cle);
      for (const s of saisies.keys()) if (!presents.has(s)) saisies.delete(s);
      avis.textContent = retires.length ? `${retires.map(([, e]) => lu(e.ticket.id)).join(', ')} : retiré du panier, ticket modifié ou clos` : '';
      liste.replaceChildren(...tickets.map(t => fiche(projet, t)));
      peindrePanier();
    }
    boite.hidden = !tickets.length && !avis.textContent;
  };
}

export function arbitrer(doc, boite, etat) {
  if (!etat) return; // lecture en échec sans état : rien ne change
  let peindre = memoires.get(boite);
  if (!peindre) memoires.set(boite, peindre = installer(doc, boite));
  const depot = etat.portee === 'depot';
  peindre(depot ? etat.projet.nom : null, depot ? etat.tickets.filter(Boolean) : []);
}
