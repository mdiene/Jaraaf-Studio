// DOM des panneaux (menu, inspecteur, console) et des zones cliquables. Tout texte lu passe par textContent.
import { arete } from './graphe.mjs';
import { DEFAUT } from './actions/actions.mjs';
import { basculer, lies, fiche, preparer, lu, phrase, surArete } from './interaction.mjs';
import { FENETRES } from './zoom.mjs';

export function brancher(doc, { menu: boite, inspecteur, console: terminal }, zoomer) {
  let etat = null, graphe = null, sel = null, sortie = null, aFocaliser = null;
  let vuMenu = '', vuFiche = '', vuSortie = '';
  const brouillons = new Map(); // saisie par ticket inchangé : elle survit à un menu refait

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

  // Console : seule la ligne préparée est annoncée ; chaque zone n'est refaite que si son contenu change.
  const resultat = el('div'), json = el('pre');
  resultat.setAttribute('aria-live', 'polite');
  terminal.replaceChildren(resultat, json);

  function peindreSortie() {
    const signature = JSON.stringify(sortie);
    if (signature === vuSortie) return;
    vuSortie = signature;
    const { ligne, ou, erreur } = sortie ?? {};
    resultat.replaceChildren(...(ligne ? [
      el('code', ligne), el('p', ou, 'ou'),
      bouton('Copier', b => doc.defaultView.navigator.clipboard.writeText(ligne)
        .then(() => { b.textContent = 'Copié'; }, () => { b.textContent = 'Copie refusée : sélectionner la ligne'; })),
    ] : erreur ? [el('p', `Refusé : ${erreur}`, 'refus')] : []));
  }
  const poserSortie = s => { sortie = s; peindreSortie(); };

  function formulaire(e) {
    const { ticket } = e.args;
    const signature = JSON.stringify(ticket);
    const saisie = brouillons.get(signature) ?? {};
    brouillons.set(signature, saisie);
    const champ = (cle, libelle) => {
      const i = el('input');
      i.value = saisie[cle] ?? '';
      i.addEventListener('input', () => { saisie[cle] = i.value; });
      return el('label', libelle, '', i);
    };
    const choix = [...(Array.isArray(ticket.options) ? ticket.options : []), { code: DEFAUT, texte: lu(ticket.defaut) }];
    const boutons = choix.map(o => bouton(`${lu(o?.code)} : ${lu(o?.texte)}`, b => {
      saisie.choix = o?.code;
      for (const autre of boutons) autre.setAttribute('aria-pressed', String(autre === b));
      b.classList.remove('flash');
      void b.offsetWidth; // relance l'animation
      b.classList.add('flash');
    }, 'choix'));
    choix.forEach((o, i) => boutons[i].setAttribute('aria-pressed', String(saisie.choix !== undefined && saisie.choix === o?.code)));
    const tiroir = el('details', '', '', el('summary', e.libelle), el('div', '', 'formulaire',
      el('p', lu(ticket.question)), ...boutons,
      ...(ticket.valeur_a_donner ? [champ('valeur', 'Valeur à donner ')] : []),
      ...(['R', 'S', 'J'].includes(ticket.classe) ? [] : [champ('oui', 'Ticket C : taper OUI ')]),
      bouton('Préparer la ligne', () => poserSortie(preparer(e, saisie)))));
    tiroir.open = !!saisie.ouvert;
    tiroir.addEventListener('toggle', () => { saisie.ouvert = tiroir.open; });
    return tiroir;
  }

  function peindreMenu(entrees) {
    const action = e => bouton(e.libelle, () => poserSortie(preparer(e)));
    const preuves = entrees.filter(e => e.action === 'preuve').map((e, i) => {
      const li = el('li', '', '', action(e));
      li.style.animationDelay = `${i * 30}ms`;
      return li;
    });
    boite.replaceChildren(
      ...entrees.filter(e => e.action !== 'preuve').map(e => e.action === 'repondre' ? formulaire(e) : action(e)),
      ...(preuves.length ? [el('details', '', 'tiroir', el('summary', `Voir la preuve (${preuves.length})`), el('div', '', 'contenu', el('ul', '', '', ...preuves)))] : []),
      ...(entrees.length ? [] : [el('p', 'Aucune action')]));
  }

  function placerMenu() {
    const ancre = graphe.querySelector(sel.flux ? `[data-touche="${sel.flux}"]` : `.noeud[data-id="${sel.noeud}"]`);
    const r = ancre.getBoundingClientRect(), vue = doc.defaultView;
    const bord = doc.body.clientWidth - parseFloat(vue.getComputedStyle(doc.body).paddingRight);
    boite.style.left = `${Math.max(8, Math.min(r.left + vue.scrollX, bord - boite.offsetWidth))}px`;
    boite.style.top = `${r.bottom + vue.scrollY + 6}px`;
  }

  function appliquer() {
    const l = sel ? lies(sel) : null;
    graphe.classList.toggle('focus', l !== null);
    for (const g of graphe.querySelectorAll('.noeud')) {
      g.classList.toggle('lie', !!l?.noeuds.has(g.getAttribute('data-id')));
      g.setAttribute('aria-pressed', String(sel?.noeud === g.getAttribute('data-id')));
    }
    for (const x of graphe.querySelectorAll('.arete, .paquets > *')) {
      x.classList.toggle('lie', !!l?.aretes.has(x.getAttribute('data-arete') ?? x.getAttribute('data-flux')));
    }
  }

  // Les saisies et le focus des panneaux survivent à la relecture : rien n'est refait sans changement.
  function peindre() {
    const f = graphe ? fiche(etat, sel) : null;
    if (!f) sel = null;
    doc.body.classList.toggle('inspecte', !!f);
    boite.hidden = inspecteur.hidden = terminal.hidden = !f;
    if (graphe) appliquer();
    if (!f) { vuMenu = vuFiche = ''; return; }
    const contenu = JSON.stringify([f.titre, f.parametres, f.flux]);
    if (contenu !== vuFiche) {
      vuFiche = contenu;
      inspecteur.replaceChildren(
        bouton('Fermer', () => choisir(null)),
        el('h2', f.titre),
        el('dl', '', '', ...f.parametres.flatMap(([k, v]) => [el('dt', k), el('dd', v)])),
        ...(f.flux.length ? [el('h3', 'Flux'), el('ul', '', '', ...f.flux.map(t => el('li', t)))] : []));
    }
    const signature = JSON.stringify([sel, f.entrees]);
    if (signature !== vuMenu) { vuMenu = signature; peindreMenu(f.entrees); }
    if (json.textContent !== f.json) json.textContent = f.json;
    peindreSortie();
    placerMenu();
  }

  function choisir(nouvelle) { brouillons.clear(); sel = nouvelle && basculer(sel, nouvelle); peindre(); }

  // Un nœud à fenêtre zoome au lieu d'être choisi ; les panneaux se ferment avant, la mise en page est mesurée après.
  function agir(c) {
    if (!c?.noeud || !Object.hasOwn(FENETRES, c.noeud)) return choisir(c);
    choisir(null);
    zoomer(c.noeud);
  }

  // Nœud, flux (tracé, badge ou paquet) ou fond (null).
  function cible(depuis) {
    const n = depuis.closest('.noeud');
    if (n) return { noeud: n.getAttribute('data-id') };
    const a = depuis.closest('[data-touche], [data-flux], [data-arete]');
    const cle = a && (a.getAttribute('data-touche') ?? a.getAttribute('data-flux') ?? a.getAttribute('data-arete'));
    return cle && surArete(etat, cle).length ? { flux: cle } : null;
  }

  const surligner = (e, actif) => graphe.querySelector(`.arete[data-arete="${cible(e.target)?.flux}"]`)?.classList.toggle('survol', actif);

  // Le SVG est neuf à chaque relecture : zones cliquables, clavier et écouteurs sont reposés.
  function decorer() {
    for (const g of graphe.querySelectorAll('.noeud')) {
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', g.querySelector('title').textContent);
    }
    const premier = graphe.querySelector('.noeud');
    for (const cle of new Set(etat.flux.map(f => arete(f.de, f.vers)?.cle).filter(Boolean))) {
      const detail = surArete(etat, cle).map(phrase).join(' ; ');
      const zone = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      const d = graphe.querySelector(`.arete[data-arete="${cle}"]`).getAttribute('d');
      const attributs = { class: 'touche', d, 'data-touche': cle, tabindex: '0', role: 'button', 'aria-label': detail };
      for (const [k, v] of Object.entries(attributs)) zone.setAttribute(k, v);
      const titre = doc.createElementNS('http://www.w3.org/2000/svg', 'title');
      titre.textContent = detail;
      zone.append(titre);
      graphe.insertBefore(zone, premier);
    }
    graphe.addEventListener('click', e => agir(cible(e.target)));
    graphe.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      agir(cible(e.target));
    });
    graphe.addEventListener('pointerover', e => surligner(e, true));
    graphe.addEventListener('pointerout', e => surligner(e, false));
  }

  doc.addEventListener('keydown', e => { if (e.key === 'Escape' && sel) choisir(null); });

  return {
    avantRendu() {
      const actif = doc.activeElement;
      aFocaliser = null;
      for (const attribut of ['data-id', 'data-touche']) {
        const v = graphe?.contains(actif) ? actif.getAttribute(attribut) : null;
        if (v) aFocaliser = `[${attribut}="${v}"]`;
      }
    },
    rafraichir(nouvelEtat, nouveauGraphe) {
      etat = nouvelEtat;
      graphe = nouveauGraphe;
      if (graphe) decorer();
      peindre();
      if (graphe && aFocaliser) graphe.querySelector(aFocaliser)?.focus({ preventScroll: true });
    },
  };
}
