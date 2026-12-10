// Seuils du pré-vol (b21a). Source : validés par Moussa le 09/12/2026, mission M-20261209-studio-pre-vol-diagnostic.
// Seul endroit où ces valeurs sont écrites ; les changer est une décision de Moussa.
export const SEUILS = Object.freeze({
  // Relevé Natt, en secondes : vert sous 30, ambre de 30 à 60 inclus, rouge au-delà.
  natt: Object.freeze({ ambre_des_s: 30, rouge_au_dela_s: 60 }),
  // RAM libre, en Go : verte à partir de 6, rouge en dessous.
  ram: Object.freeze({ vert_des_go: 6 }),
  // Git : propre, modifié, conflit.
  git: Object.freeze({ propre: 'vert', modifie: 'ambre', conflit: 'rouge' }),
});
