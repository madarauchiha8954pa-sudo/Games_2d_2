export class Cargo {
  constructor(x = 220, y = 525) {
    this.position = { x, y };
    this.velocity = { x: 0, y: 0 };
    this.width = 54;
    this.height = 38;
    this.angle = 0;
    this.angularVelocity = 0;
    this.carried = false;
    this.stability = 1;
    this.failed = false;
    this.balanceTarget = 0;
  }

  update(dt, player, platforms) {
    const overlap = player.position.x < this.position.x + this.width
      && player.position.x + player.width > this.position.x
      && player.position.y < this.position.y + this.height
      && player.position.y + player.height > this.position.y;
    if (overlap && player.carryPressed) this.carried = !this.carried;

    if (this.carried) {
      this.position.x = player.position.x + (player.velocity.x >= 0 ? 40 : -52);
      this.position.y = player.position.y - 28;
      this.velocity.x = player.velocity.x;
      this.velocity.y = player.velocity.y;
    } else {
      this.velocity.y += 1250 * dt;
      this.position.x += this.velocity.x * dt;
      this.position.y += this.velocity.y * dt;
      this.angularVelocity += (0 - this.angle) * dt * 1.8;
      this.angle += this.angularVelocity * dt;
      const tilt = Math.abs(this.angle);
      this.angularAcceleration = (-this.angle - this.balanceTarget) * 2.4;
      this.angularVelocity += this.angularAcceleration * dt;
      this.angle += this.angularVelocity * dt;
      this.stability = Math.max(0, 1 - tilt / 0.75);
      if (tilt > 1.05) this.failed = true;
    }
    for (const platform of platforms) {
      if (this.position.x + this.width > platform.x
        && this.position.x < platform.x + platform.width
        && this.position.y + this.height >= platform.y
        && this.position.y + this.height - this.velocity.y * dt <= platform.y + 10
        && this.velocity.y >= 0) {
        this.position.y = platform.y - this.height;
        this.velocity.y = 0;
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.position.x + this.width / 2, this.position.y + this.height / 2);
    ctx.rotate(this.angle);
    ctx.fillStyle = "#d65d4d";
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    ctx.strokeStyle = "#ffe5a6";
    ctx.lineWidth = 4;
    ctx.strokeRect(-this.width / 2 + 5, -this.height / 2 + 5, this.width - 10, this.height - 10);
    ctx.restore();
  }
}
