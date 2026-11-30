export const level1Platforms = [
  { x: 0, y: 590, width: 230, height: 130, color: "#315a3a" },
  { x: 320, y: 530, width: 210, height: 180, color: "#3c7047" },
  { x: 630, y: 470, width: 170, height: 240, color: "#315f43" },
  { x: 900, y: 410, width: 380, height: 300, color: "#47704a" },
];

export function buildSwitchbackTerrain() {
  return level1Platforms.map((platform) => ({ ...platform, slope: 0 }));
}

export const level2Platforms = [
  { x: 0, y: 590, width: 170, height: 130, color: "#2f5a3e" },
  { x: 290, y: 520, width: 130, height: 200, color: "#3b6745" },
  { x: 520, y: 450, width: 120, height: 270, color: "#315f43" },
  { x: 750, y: 380, width: 140, height: 340, color: "#3a6d48" },
  { x: 1000, y: 310, width: 280, height: 410, color: "#416d48" },
];
