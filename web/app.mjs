import { lire, urlSource } from './etat.mjs';
import { rendre } from './vue.mjs';

const url = urlSource(location.search);
const racine = document.getElementById('racine');
let lecture = { etat: null, erreur: null };

// Chaînage plutôt que setInterval : jamais deux lectures en même temps.
async function tour() {
  try {
    lecture = await lire(lecture, url);
    rendre(document, racine, lecture);
  } catch (e) {
    racine.textContent = `Affichage en échec : ${e.message}`;
  } finally {
    setTimeout(tour, 5000);
  }
}
tour();
