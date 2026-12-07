// Zoom dans un nœud (B10) : le graphe grossit vers la carte, sa fenêtre grandit depuis le même point. Rien n'est écrit.
import { NOEUDS, LARGEUR, HAUTEUR } from './graphe.mjs';
import { equipe } from './equipe.mjs';

// Un nœud zoomable de plus (Porte, Xamxam) : une entrée ici. cartes(etat) -> [{ nom, etat, champs, gestes }].
export const FENETRES = { a: { titre: 'Équipe', cartes: equipe } };

export function origine(id, largeur, hauteur) {
  const n = NOEUDS.find(n => n.id === id);
  return `${Math.round(n.x * largeur / LARGEUR)}px ${Math.round(n.y * hauteur / HAUTEUR)}px`;
}

export function installer(doc) {
  const el = (tag, texte = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const bouton = (texte, geste) => {
    const b = el('button', texte);
    b.type = 'button';
    if (geste) b.addEventListener('click', () => geste(b));
    return b;
  };
  const retour = bouton('Circuit', () => fermer()), ici = el('span'), liste = el('ul'), inspecteur = el('aside');
  ici.setAttribute('aria-current', 'page');
  inspecteur.setAttribute('aria-label', 'Inspecteur de la carte');
  inspecteur.hidden = true;
  const fil = el('nav', '', retour, ici);
  fil.setAttribute('aria-label', 'Fil d’Ariane');
  const fenetre = el('section', '', fil, liste, inspecteur);
  fenetre.id = 'zoom';
  fenetre.setAttribute('aria-hidden', 'true');
  doc.body.append(fenetre);
  let graphe = null, id = null, etat = null, choisi = null, cartes = [], vu = '';
  const boutons = new Map();
  let commandes = []; // boutons de l'inspecteur
  const commande = (texte, geste) => { const b = bouton(texte, geste); commandes.push(b); return b; };
  const focusables = () => [...boutons.values(), ...commandes];

  const champs = c => el('dl', '', ...c.champs.flatMap(([k, v]) => [el('dt', k), el('dd', v)]));

  function geste({ libelle, motif, resultat }) {
    if (motif) {
      const b = commande(libelle);
      b.disabled = true;
      return el('div', '', b, el('p', motif));
    }
    if (resultat.erreur) return el('div', '', el('p', `${libelle} : refusé, ${resultat.erreur}`));
    // Dans la promesse : presse-papiers absent (HTTP hors localhost) donne aussi « Copie refusée ».
    const copier = b => new Promise(ok => ok(doc.defaultView.navigator.clipboard.writeText(resultat.ligne)))
      .then(() => { b.textContent = 'Copié'; }, () => { b.textContent = 'Copie refusée : sélectionner la ligne'; });
    return el('div', '', el('p', libelle), el('code', resultat.ligne), el('p', resultat.ou), commande('Copier', copier));
  }

  function inspecter() {
    const c = cartes.find(c => c.nom === choisi);
    inspecteur.hidden = !c;
    for (const [nom, b] of boutons) b.setAttribute('aria-pressed', String(nom === choisi));
    commandes = [];
    if (c) inspecteur.replaceChildren(commande('Fermer', () => choisir(choisi)), el('h2', c.nom), el('p', c.etat), champs(c), ...c.gestes.map(geste));
  }

  // Même carte : referme, et rend le focus à son bouton.
  function choisir(nom) {
    const ferme = choisi === nom;
    choisi = ferme ? null : nom;
    inspecter();
    if (ferme) boutons.get(nom)?.focus({ preventScroll: true });
  }

  // Rien n'est refait sans changement : le focus et « Copié » survivent à la relecture.
  function peindre() {
    cartes = FENETRES[id].cartes(etat);
    const signature = JSON.stringify(cartes);
    if (signature === vu) return;
    vu = signature;
    const rang = focusables().indexOf(doc.activeElement);
    boutons.clear();
    liste.replaceChildren(...cartes.map((c, i) => {
      const b = bouton('Détails'), mention = el('span', c.etat);
      boutons.set(c.nom, b);
      mention.className = 'etat';
      mention.setAttribute('data-etat', c.etat);
      const li = el('li', c.nom, mention, champs(c), b);
      li.style.setProperty('--i', i);
      li.addEventListener('click', () => choisir(c.nom)); // le clic du bouton remonte ici
      return li;
    }));
    inspecter();
    if (rang >= 0) focusables()[rang]?.focus({ preventScroll: true }); // même rang : le bouton équivalent
  }

  function montrer(ouvert) {
    fenetre.classList.toggle('ouvert', ouvert);
    fenetre.setAttribute('aria-hidden', String(!ouvert));
    graphe?.classList.toggle('zoome', ouvert);
    graphe?.setAttribute('aria-hidden', String(ouvert));
  }

  // La mesure se fait sans transition ni échelle, sinon la boîte lue est celle du graphe agrandi.
  function placer() {
    graphe.classList.remove('anime', 'zoome');
    const r = graphe.getBoundingClientRect(), vue = doc.defaultView;
    Object.assign(fenetre.style, { left: `${r.left + vue.scrollX}px`, top: `${r.top + vue.scrollY}px`, width: `${r.width}px`, minHeight: `${r.height}px` });
    graphe.style.transformOrigin = fenetre.style.transformOrigin = origine(id, r.width, r.height);
  }

  function fermer() {
    if (!id) return;
    const quitte = id;
    id = null;
    graphe.classList.add('anime');
    montrer(false);
    graphe.querySelector(`.noeud[data-id="${quitte}"]`)?.focus({ preventScroll: true });
  }

  // Échap : l'inspecteur d'abord, la fenêtre ensuite.
  doc.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (id && choisi) choisir(choisi);
    else fermer();
  });
  doc.defaultView.addEventListener?.('resize', () => { if (id) { placer(); montrer(true); } });

  return {
    // false : ce nœud n'a pas de fenêtre.
    ouvrir(noeud) {
      if (!graphe || !Object.hasOwn(FENETRES, noeud)) return false;
      id = noeud;
      ici.textContent = FENETRES[id].titre;
      choisi = null;
      vu = ''; // cartes neuves : la cascade rejoue
      peindre();
      placer();
      graphe.classList.add('anime');
      montrer(true);
      retour.focus({ preventScroll: true });
      return true;
    },
    // Le SVG est neuf à chaque relecture : la fenêtre ouverte est reposée sans rejouer la transition.
    rafraichir(nouveau, lu = null) {
      graphe = nouveau;
      etat = lu;
      if (!graphe) id = null;
      else if (id) { peindre(); placer(); }
      if (!graphe || id) montrer(!!id);
    },
  };
}
