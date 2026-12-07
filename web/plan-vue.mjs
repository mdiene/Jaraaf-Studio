// Plan du projet (B12) : bandeau, filtres, « À traiter en premier » et damier. Texte lu par textContent.
import { ETATS, ETATS_PAQUET, FILTRES, grouper, filtrer, aTraiter } from './plan.mjs';

// La section est posée après `ancre` ; la fonction rendue la redessine quand le plan change.
export function installerPlan(doc, ancre) {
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
  let filtre = 'tout', modele = null, vu = null;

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

  const bouton = ([cle, nom]) => {
    const b = avec(el('button', `${nom} (${filtrer(modele.paquets, cle).length})`), { 'aria-pressed': String(cle === filtre), type: 'button' });
    b.onclick = () => {
      filtre = cle;
      dessiner()[Object.keys(FILTRES).indexOf(cle)]?.focus?.();
    };
    return b;
  };

  const caseDe = l => {
    const dit = `${l.nom} : ${ETATS[l.etat]}${l.urgent ? ', urgent' : ''}`;
    return avec(el('span', '', l.urgent ? 'case urgent' : 'case'), { 'data-etat': l.etat, role: 'img', 'aria-label': dit, title: dit });
  };

  const ligne = p => avec(el('li', '', p.urgent ? 'paquet urgent' : 'paquet',
    el('div', '', 'nom', el('strong', p.titre), el('small', [p.package, ETATS[p.etat],
      p.priorite && `priorité ${p.priorite}`, p.urgent && 'urgent', p.enAvant && 'en avant'].filter(Boolean).join(' · '))),
    el('div', '', 'cases', ...p.lots.map(caseDe)),
    el('span', `${p.pct} %`, 'pct')), { 'data-etat': p.etat });

  // Rend les boutons de filtre, pour rendre le focus à celui qu'on vient d'activer.
  function dessiner() {
    const boutons = Object.entries(FILTRES).map(bouton);
    const choisis = filtrer(modele.paquets, filtre);
    const premiers = aTraiter(modele.paquets);
    vue.replaceChildren(...[
      el('h2', 'Plan du projet'),
      modele.releve ? null : el('p', 'plan non relevé', 'non-releve'),
      modele.paquets.length ? null : el('p', 'Aucun paquet', 'vide'),
      ...(modele.paquets.length ? [
        bandeau(modele),
        premiers.length ? el('div', '', 'premiers', el('h3', 'À traiter en premier'), el('ul', '', '', ...premiers.map(p =>
          el('li', `${p.titre} : ${ETATS[p.etat]}${p.urgent ? ', urgent' : ''}`)))) : null,
        avec(el('div', '', 'filtres', ...boutons), { role: 'group', 'aria-label': 'Filtre' }),
        choisis.length ? el('ul', '', 'damier', ...choisis.map(ligne)) : el('p', 'Aucun paquet pour ce filtre', 'vide'),
      ] : []),
    ].filter(Boolean));
    return boutons;
  }

  return etat => {
    vue.hidden = etat?.portee !== 'depot'; // l'amont n'a ni branches ni plan
    if (vue.hidden) {
      vu = null;
      return vue.replaceChildren();
    }
    const m = grouper(etat);
    const cle = JSON.stringify(m);
    if (cle === vu) return; // rien n'a changé : le focus, le défilement et la pulsation restent
    const focalise = [...vue.querySelectorAll?.('.filtres button') ?? []].indexOf(doc.activeElement);
    vu = cle;
    modele = m;
    dessiner()[focalise]?.focus({ preventScroll: true });
  };
}
