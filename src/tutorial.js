export class Tutorial {
  constructor() {
    this.step = 0;
    this.steps = [
      "Move with A / D or the arrow keys.",
      "Press E near the cargo to carry it.",
      "Use [ and ] to switch pigment nodes.",
      "Use Up / Down to grade the cargo balance.",
      "Keep the stability high while climbing the switchbacks.",
      "Carry the cargo to the illuminated destination.",
    ];
  }

  advance(player, cargo) {
    if (this.step === 0 && Math.abs(player.velocity.x) > 20) this.step = 1;
    if (this.step === 1 && cargo.carried) this.step = 2;
    if (this.step === 2 && cargo.carried) this.step = 3;
  }

  render(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(7, 24, 15, .9)";
    ctx.strokeStyle = "#69c798";
    ctx.roundRect(20, 36, 360, 82, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#eaffdf";
    ctx.font = "700 14px system-ui";
    ctx.fillText(`TUTORIAL ${this.step + 1}/${this.steps.length}`, 38, 58);
    ctx.fillStyle = "#bcebcf";
    ctx.font = "14px system-ui";
    ctx.fillText(this.steps[this.step], 38, 82, 324);
    ctx.fillStyle = "#7da38e";
    ctx.fillText("Press R to restart", 38, 104);
    ctx.restore();
  }
}
