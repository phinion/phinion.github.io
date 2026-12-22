// Shared by the pre-paint cover, animations and gesture detection.
// Durations and quiet periods are in ms. Distances are CSS pixels.
export const motion = {
  navy: '#101930',
  entrance: 1500,
  cloudEase: 'cubic-bezier(.48,0,.6,1)',
  recenter: 520,
  recenterEase: 'cubic-bezier(.25,.7,.25,1)',
  unfold: 950,
  unfoldEase: 'cubic-bezier(.42,0,.18,1)',
  slide: 600,
  close: 400,
  open: 400,
  revealEase: 'cubic-bezier(.16,.75,.24,1)',
  closeEase: 'cubic-bezier(.55,0,.85,.45)',
  slideEase: 'cubic-bezier(.65,0,.35,1)',
  wheelThreshold: 14,
  wheelQuiet: 95,
  momentumQuiet: 190,
  swipeThreshold: 24,
  edgeTolerance: 8,
  assetTimeout: 1500
};
