export const level1Platforms = [
  { x: 0, y: 590, width: 280, height: 130, color: "#315a3a" },
  { x: 300, y: 530, width: 260, height: 180, color: "#3c7047" },
  { x: 580, y: 470, width: 220, height: 240, color: "#315f43" },
  { x: 820, y: 410, width: 460, height: 300, color: "#47704a" },
];

export function buildSwitchbackTerrain() {
  return level1Platforms.map((platform) => ({ ...platform, slope: 0 }));
}

export const level2Platforms = [
  { x: 0, y: 590, width: 210, height: 130, color: "#2f5a3e" },
  { x: 250, y: 520, width: 180, height: 200, color: "#3b6745" },
  { x: 470, y: 450, width: 170, height: 270, color: "#315f43" },
  { x: 680, y: 380, width: 210, height: 340, color: "#3a6d48" },
  { x: 930, y: 310, width: 350, height: 410, color: "#416d48" },
];
