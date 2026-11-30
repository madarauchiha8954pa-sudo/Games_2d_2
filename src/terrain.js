export const level1Platforms = [
  { x: 0, y: 590, width: 280, height: 130, color: "#315a3a" },
  { x: 300, y: 530, width: 260, height: 180, color: "#3c7047" },
  { x: 580, y: 470, width: 220, height: 240, color: "#315f43" },
  { x: 820, y: 410, width: 460, height: 300, color: "#47704a" },
];

export function buildSwitchbackTerrain() {
  return level1Platforms.map((platform) => ({ ...platform, slope: 0 }));
}
