import { lire, urlSource } from './etat.mjs';
import { rendre } from './vue.mjs';
import { animateur, poser } from './paquets.mjs';
import { brancher } from './panneaux.mjs';
import { installer } from './zoom.mjs';
import { installerLots } from './lots.mjs';
import { installerProjets } from './projets.mjs';
import { installerPlan } from './plan-vue.mjs';
import { installerAssistant } from './assistant.mjs';
import { installerAccueil } from './accueil.mjs';
import { installerCoque } from './coque.mjs';

const peindre = installerCoque(document);
const zoom = installer(document);
const interaction = brancher(document, {
  menu: document.getElementById('menu'),
  inspecteur: document.getElementById('inspecteur'),
  console: document.getElementById('console'),
}, zoom.ouvrir);
const url = urlSource(location.search);
const racine = document.getElementById('racine');
const lots = installerLots(document, racine);
const projets = installerProjets(document, racine);
const plan = installerPlan(document, racine);
// Une vue par section (B15a) : les modules posent la leur après « racine », la coque la range.
for (const [vue, id] of [['lots', 'lots'], ['plan', 'plan'], ['circuit', 'zoom']]) document.getElementById(`vue-${vue}`).append(document.getElementById(id));
let lecture = { etat: null, erreur: null };
// Accueil : chaque action mène à ce qui existe déjà (fiche d'arbitrage B4, carte de lot B5) ; absent : erreur affichée.
const aller = n => {
  if (!n) throw new Error('absent');
  const vue = n.closest('.vue'); // B15a : la cible peut être dans une vue cachée (Lots) ; on l'ouvre d'abord
  if (vue?.hidden) {
    for (const s of document.querySelectorAll('.vue')) s.hidden = s !== vue; // tout de suite : le défilement vise la vue seule
    location.hash = `#/${vue.id.slice(4)}`;
  }
  n.scrollIntoView({ block: 'center' });
  n.focus({ preventScroll: true });
};
const accueil = installerAccueil(document, document.getElementById('accueil'), {
  arbitrer: id => aller([...document.querySelectorAll('#arbitrages article')]
    .find(a => a.querySelector('h3').textContent.startsWith(`${id} (`))?.querySelector('button')),
  localiser: lot => aller([...document.querySelectorAll('#lots h4 button')].find(b => b.textContent === lot)),
  copier: t => navigator.clipboard.writeText(t),
});

const reglage = document.getElementById('mouvement');
installerAssistant(document, document.getElementById('ancre-nouveau'));
const reduit = matchMedia('(prefers-reduced-motion: reduce)');
let tick = null; // null : pas de graphe affiché
const boucle = animateur(cb => requestAnimationFrame(cb), id => cancelAnimationFrame(id), t => tick?.(t));
function animer() {
  document.body.classList.toggle('sans-mouvement', !reglage.checked);
  reglage.disabled = reduit.matches;
  reglage.parentElement.title = reduit.matches ? 'Coupé par le réglage du système (mouvement réduit)' : '';
  const bouge = tick !== null && reglage.checked && !reduit.matches;
  boucle.regler(bouge);
  if (!bouge) tick?.(null);
}
reglage.addEventListener('change', animer);
reduit.addEventListener('change', animer);

// Chaînage plutôt que setInterval : jamais deux lectures en même temps.
async function tour() {
  try {
    lecture = await lire(lecture, url);
    interaction.avantRendu();
    rendre(document, racine, lecture);
    const graphe = peindre(lecture.etat, racine);
    tick = graphe ? poser(document, graphe, lecture.etat.flux) : null;
    interaction.rafraichir(lecture.etat, graphe);
    zoom.rafraichir(graphe, lecture.etat);
    lots(lecture.etat);
    projets(lecture.etat);
    plan(lecture.etat);
    accueil(lecture.etat);
    animer();
  } catch (e) {
    racine.replaceChildren(Object.assign(document.createElement('p'), { className: 'bandeau rouge', textContent: `Affichage en échec : ${e.message}` }));
    peindre(null, racine);
    interaction.rafraichir(null, null);
    zoom.rafraichir(null);
    lots(null);
    projets(null);
    plan(null);
    tick = null;
    animer();
  } finally {
    setTimeout(tour, 5000);
  }
}
tour();
