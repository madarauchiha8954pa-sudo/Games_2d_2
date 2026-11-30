export class Checkpoints {
  constructor(level = 1) {
    this.level = level;
    this.current = 0;
    this.checkpoints = level === 1
      ? [{ x: 120, y: 520 }, { x: 600, y: 400 }]
      : [{ x: 80, y: 520 }, { x: 470, y: 380 }, { x: 930, y: 240 }];
  }

  reset(level) {
    this.level = level;
    this.current = 0;
    this.checkpoints = level === 1
      ? [{ x: 120, y: 520 }, { x: 600, y: 400 }]
      : [{ x: 80, y: 520 }, { x: 470, y: 380 }, { x: 930, y: 240 }];
  }

  update(player) {
    for (let i = this.current + 1; i < this.checkpoints.length; i++) {
      const checkpoint = this.checkpoints[i];
      if (player.position.x > checkpoint.x - 20) this.current = i;
    }
  }

  spawn() {
    return { ...this.checkpoints[this.current] };
  }

  render(ctx) {
    for (let i = 1; i < this.checkpoints.length; i++) {
      const checkpoint = this.checkpoints[i];
      ctx.fillStyle = i <= this.current ? "#86efac" : "#5d8068";
      ctx.beginPath();
      ctx.arc(checkpoint.x, checkpoint.y - 25, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
