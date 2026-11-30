export class JungleEnvironment {
  constructor() {
    this.leaves = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 149 + 73) % 1280,
      y: 35 + ((i * 67) % 250),
      size: 24 + (i * 11) % 34,
      hue: [92, 142, 174, 318][i % 4],
      phase: i * 0.63,
    }));
    this.vines = Array.from({ length: 12 }, (_, i) => ({
      x: 40 + i * 112,
      length: 95 + (i * 37) % 180,
      hue: 82 + i * 13,
    }));
  }

  update(dt) {
    this.time = (this.time || 0) + dt;
  }

  render(ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 720);
    gradient.addColorStop(0, "#071812");
    gradient.addColorStop(.55, "#123e2c");
    gradient.addColorStop(1, "#092217");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.globalAlpha = .18;
    ctx.fillStyle = "#63b77a";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(100 + i * 155, 500 - (i % 3) * 80, 210, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const vine of this.vines) {
      const sway = Math.sin((this.time || 0) * 1.1 + vine.x * .01) * 12;
      ctx.strokeStyle = `hsl(${vine.hue} 48% 38%)`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(vine.x, 0);
      ctx.bezierCurveTo(vine.x + sway, vine.length * .35, vine.x - sway, vine.length * .7, vine.x + sway * .4, vine.length);
      ctx.stroke();
    }

    for (const leaf of this.leaves) {
      const sway = Math.sin((this.time || 0) * 1.35 + leaf.phase) * 4;
      ctx.save();
      ctx.translate(leaf.x + sway, leaf.y);
      ctx.rotate(Math.sin(leaf.phase + (this.time || 0)) * .12);
      ctx.fillStyle = `hsla(${leaf.hue} 70% 48% / .72)`;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * .42, .5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
