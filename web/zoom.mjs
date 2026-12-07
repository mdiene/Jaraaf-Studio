// Zoom dans un nœud (B10) : le graphe grossit vers la carte, sa fenêtre grandit depuis le même point. Rien n'est écrit.
import { AGENTS, NOEUDS, LARGEUR, HAUTEUR } from './graphe.mjs';

// Un nœud zoomable de plus (Porte, Xamxam) : une entrée ici.
export const FENETRES = { a: { titre: 'Équipe', lignes: () => AGENTS } };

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
  const retour = el('button', 'Circuit'), ici = el('span'), liste = el('ul');
  retour.type = 'button';
  ici.setAttribute('aria-current', 'page');
  const fil = el('nav', '', retour, ici);
  fil.setAttribute('aria-label', 'Fil d’Ariane');
  const fenetre = el('section', '', fil, liste);
  fenetre.id = 'zoom';
  fenetre.setAttribute('aria-hidden', 'true');
  doc.body.append(fenetre);
  let graphe = null, id = null;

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

  retour.addEventListener('click', fermer);
  doc.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  doc.defaultView.addEventListener?.('resize',() => { if (id) { placer(); montrer(true); } });

  return {
    // false : ce nœud n'a pas de fenêtre.
    ouvrir(noeud) {
      if (!graphe || !Object.hasOwn(FENETRES, noeud)) return false;
      id = noeud;
      ici.textContent = FENETRES[id].titre;
      liste.replaceChildren(...FENETRES[id].lignes().map((texte, i) => {
        const li = el('li', texte);
        li.style.setProperty('--i', i);
        return li;
      }));
      placer();
      graphe.classList.add('anime');
      montrer(true);
      retour.focus({ preventScroll: true });
      return true;
    },
    // Le SVG est neuf à chaque relecture : la fenêtre ouverte est reposée sans rejouer la transition.
    rafraichir(nouveau) {
      graphe = nouveau;
      if (!graphe) id = null;
      else if (id) placer();
      if (!graphe || id) montrer(!!id);
    },
  };
}
