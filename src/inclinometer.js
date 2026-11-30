export class Inclinometer {
  constructor() {
    this.pigments = ["cyan", "magenta", "amber", "violet"];
    this.states = [0, 1, 2, 0];
    this.activeNode = 0;
  }

  switchNode(direction) {
    this.activeNode = (this.activeNode + direction + this.pigments.length) % this.pigments.length;
  }

  shift(direction) {
    this.states[this.activeNode] = (this.states[this.activeNode] + direction + 3) % 3;
  }

  balanceAdjustment() {
    const nodeOffsets = this.states.map((state, i) => (state - 1) * (i % 2 ? 1 : -1));
    const networkBias = nodeOffsets.reduce((sum, value, i) =>
      sum + value * (1 + i * .08), 0);
    const coherence = this.states.every((state) => state === this.states[0]) ? .018 : 0;
    return (networkBias + coherence) * .06;
  }

  update(dt, cargo) {
    cargo.balanceTarget = this.balanceAdjustment();
  }

  render(ctx, cargo) {
    const x = 1010;
    const y = 38;
    ctx.save();
    ctx.fillStyle = "rgba(5, 24, 17, .88)";
    ctx.strokeStyle = "#82e8b4";
    ctx.lineWidth = 2;
    ctx.roundRect(x, y, 230, 115, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#eaffdf";
    ctx.font = "700 15px system-ui";
    ctx.fillText("PIGMENT INCLINOMETER", x + 18, y + 25);
    this.states.forEach((state, i) => {
      const px = x + 25 + i * 50;
      ctx.fillStyle = i === this.activeNode ? "#ffffff" : "#7da38e";
      ctx.fillRect(px - 10, y + 39, 20, 20);
      ctx.fillStyle = ["#44d7ff", "#ff62bd", "#ffd166", "#b7a0ff"][i];
      ctx.beginPath();
      ctx.arc(px, y + 49 + (state - 1) * 18, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = i === this.activeNode ? "#ffffff" : "transparent";
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 12, y + 37, 24, 24);
    });
    ctx.fillStyle = "#bcebcf";
    ctx.font = "14px system-ui";
    ctx.fillText(`Cargo tilt ${((cargo.angle * 180 / Math.PI)).toFixed(1)}°`, x + 18, y + 102);
    ctx.fillStyle = cargo.failed ? "#ff6b6b" : cargo.stability < .45 ? "#ffd166" : "#86efac";
    ctx.fillText(cargo.failed ? "CARGO LOST" : `STABILITY ${Math.round(cargo.stability * 100)}%`, x + 145, y + 102);
    ctx.restore();
  }
}
