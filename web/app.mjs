import { lire, urlSource } from './etat.mjs';
import { rendre } from './vue.mjs';
import { animateur, poser } from './paquets.mjs';

const url = urlSource(location.search);
const racine = document.getElementById('racine');
let lecture = { etat: null, erreur: null };

const reglage = document.getElementById('mouvement');
const reduit = matchMedia('(prefers-reduced-motion: reduce)');
let tick = null; // null : pas de graphe affiché
const boucle = animateur(cb => requestAnimationFrame(cb), id => cancelAnimationFrame(id), t => tick?.(t));
function animer() {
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
    rendre(document, racine, lecture);
    const graphe = racine.querySelector('svg.graphe');
    tick = graphe ? poser(document, graphe, lecture.etat.flux) : null;
    animer();
  } catch (e) {
    racine.textContent = `Affichage en échec : ${e.message}`;
    tick = null;
    animer();
  } finally {
    setTimeout(tour, 5000);
  }
}
tour();
