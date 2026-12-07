// Plan du projet (B12) : bandeau, filtres, « À traiter en premier » et damier ; autres modes dans plan-modes.mjs. Texte lu par textContent.
import { ETATS, ETATS_PAQUET, FILTRES, grouper, filtrer, aTraiter } from './plan.mjs';
import { MODES, colonnes, carte } from './plan-modes.mjs';
import { installerPanneau, cleDe } from './plan-panneau.mjs';
import { sessions } from './sessions.mjs';
import { duPaquet, marque, donnees, colonne } from './plan-sessions.mjs';

// La section est posée après `ancre` ; la fonction rendue la redessine quand le plan change.
export function installerPlan(doc, ancre, chargerTable) {
  const el = (tag, texte = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = texte;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const avec = (n, attributs) => {
    for (const [k, v] of Object.entries(attributs)) n.setAttribute(k, v);
    return n;
  };
  const vue = avec(el('section'), { 'aria-label': 'Plan du projet' });
  vue.id = 'plan';
  vue.hidden = true;
  ancre.after(vue);
  let filtre = 'tout', mode = 'damier', modele = null, vu = null;
  const titres = new Map(); // paquet -> bouton de son titre, refait à chaque dessin
  const panneau = installerPanneau(doc, el, cle => titres.get(cle)?.focus?.(), chargerTable);
  const corps = el('div');
  const droite = avec(el('aside', '', 'colonne-sessions'), { 'aria-label': 'Sessions et décisions' });
  let lues = sessions(null), vueDroite = '';

  // Clic n'importe où sur la ligne, la carte ou la tuile ; au clavier, le titre est un bouton.
  const ouvrable = (p, classe, ...reste) => {
    const titre = avec(el('button', p.titre, 'titre'), { type: 'button' });
    titres.set(cleDe(p), titre);
    const li = el('li', '', p.urgent ? `${classe} urgent` : classe, ...reste.length > 1 ? [reste[0](titre), ...reste.slice(1)] : [reste[0](titre)]);
    li.onclick = () => panneau.ouvrir(p);
    const m = marque(duPaquet(lues.sessions, p, modele.paquets));
    if (m) {
      li.setAttribute('data-session', m.cle);
      li.append(el('small', `session : ${m.etat}`, 'pastille'));
    }
    return li;
  };

  const barre = m => avec(el('div', '', 'barre', ...Object.keys(ETATS).map(e => {
    const s = avec(el('span'), { 'data-etat': e });
    s.style.flexGrow = String(m.lots[e][0]);
    return s;
  })), { 'aria-hidden': 'true' });

  const bandeau = m => el('div', '', 'bandeau-plan',
    el('p', `Avancement : ${m.lots.fait[1]} % (${m.lots.fait[0]} sur ${m.total} lots fusionnés)`, 'global'),
    barre(m),
    el('ul', '', 'legende', ...Object.entries(ETATS).map(([e, nom]) =>
      avec(el('li', `${nom} : ${m.lots[e][1]} % (${m.lots[e][0]})`), { 'data-etat': e }))),
    el('p', `Paquets : ${ETATS_PAQUET.map(e => `${ETATS[e]} ${m.parEtat[e]}`).join(' · ')} · urgences ${m.urgences}`));

  // `rang` : place du bouton dans la liste rendue par dessiner(), pour lui rendre le focus.
  const bouton = (nom, presse, rang, choisir) => {
    const b = avec(el('button', nom), { 'aria-pressed': String(presse), type: 'button' });
    b.onclick = () => dessiner(choisir())[rang]?.focus?.();
    return b;
  };

  const caseDe = l => {
    const dit = `${l.nom} : ${ETATS[l.etat]}${l.urgent ? ', urgent' : ''}`;
    return avec(el('span', '', l.urgent ? 'case urgent' : 'case'), { 'data-etat': l.etat, role: 'img', 'aria-label': dit, title: dit });
  };

  const ligne = p => avec(ouvrable(p, 'paquet',
    titre => el('div', '', 'nom', titre, el('small', [p.package, ETATS[p.etat],
      p.priorite && `priorité ${p.priorite}`, p.urgent && 'urgent', p.enAvant && 'en avant'].filter(Boolean).join(' · '))),
    el('div', '', 'cases', ...p.lots.map(caseDe)),
    el('span', `${p.pct} %`, 'pct')), { 'data-etat': p.etat });

  const damier = choisis => el('ul', '', 'damier', ...choisis.map(ligne));
  const VUES = { damier, paquets: p => colonnes({ el, avec, ouvrable }, p), carte: p => carte({ el, caseDe, ouvrable }, p, modele.paquets) };

  // `entre` : on vient de changer de mode, la scène s'anime. Rend les boutons de mode puis de filtre.
  function dessiner(entre) {
    titres.clear();
    const modes = Object.entries(MODES).map(([cle, nom], i) => bouton(nom, cle === mode, i, () => {
      const change = cle !== mode;
      mode = cle;
      return change;
    }));
    const filtres = Object.entries(FILTRES).map(([cle, nom], i) => bouton(`${nom} (${filtrer(modele.paquets, cle).length})`,
      cle === filtre, modes.length + i, () => { filtre = cle; }));
    const choisis = filtrer(modele.paquets, filtre);
    const premiers = aTraiter(modele.paquets);
    corps.replaceChildren(...[
      el('h2', 'Plan du projet'),
      modele.releve ? null : el('p', 'plan non relevé', 'non-releve'),
      modele.paquets.length ? null : el('p', 'Aucun paquet', 'vide'),
      ...(modele.paquets.length ? [
        bandeau(modele),
        premiers.length ? el('div', '', 'premiers', el('h3', 'À traiter en premier'), el('ul', '', '', ...premiers.map(p =>
          el('li', `${p.titre} : ${ETATS[p.etat]}${p.urgent ? ', urgent' : ''}`)))) : null,
        avec(el('div', '', 'filtres modes', ...modes), { role: 'group', 'aria-label': 'Vue' }),
        avec(el('div', '', 'filtres', ...filtres), { role: 'group', 'aria-label': 'Filtre' }),
        el('div', '', entre ? 'scene entre' : 'scene',
          choisis.length || (mode === 'carte' && modele.parEtat.bloque) ? VUES[mode](choisis) : el('p', 'Aucun paquet pour ce filtre', 'vide')),
      ] : []),
    ].filter(Boolean));
    return [...modes, ...filtres];
  }

  return etat => {
    vue.hidden = etat?.portee !== 'depot'; // l'amont n'a ni branches ni plan
    if (vue.hidden) {
      vu = null;
      panneau.cacher();
      return vue.replaceChildren();
    }
    const m = grouper(etat);
    lues = sessions(etat);
    const cle = JSON.stringify([m, lues]);
    // Les preuves et les tickets ne sont pas dans le modèle : le panneau compare lui-même.
    panneau.rafraichir(etat, m);
    // La colonne lit aussi les tickets et le conseil : elle compare ses propres données.
    const d = donnees(etat, lues, m.paquets);
    const cleDroite = JSON.stringify(d);
    if (cleDroite !== vueDroite || vu === null) {
      vueDroite = cleDroite;
      // Refaire la colonne détruit le bouton focalisé : le même libellé reprend le focus.
      const actif = droite.contains?.(doc.activeElement) ? doc.activeElement.textContent : null;
      droite.replaceChildren(...colonne(el, d, panneau.ouvrir));
      if (actif) [...droite.querySelectorAll('button')].find(b => b.textContent === actif)?.focus({ preventScroll: true });
    }
    if (cle === vu) return; // rien n'a changé : le focus, le défilement et la pulsation restent
    const focalise = [...vue.querySelectorAll?.('.filtres button') ?? []].indexOf(doc.activeElement);
    // Posés une fois : redessiner `corps` ne détache jamais le panneau, qui garde focus et défilement.
    if (vu === null) vue.replaceChildren(corps, panneau.noeud, droite);
    vu = cle;
    modele = m;
    dessiner()[focalise]?.focus({ preventScroll: true });
  };
}
