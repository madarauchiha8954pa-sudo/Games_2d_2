export class Predator {
  constructor(x, y) {
    this.start = { x, y };
    this.position = { x, y };
    this.velocity = { x: 0, y: 0 };
    this.state = "IDLE";
    this.visibility = 0;
    this.awareness = 0;
    this.alertTimer = 0;
    this.captureProgress = 0;
    this.captureProgress = 0;
    this.reset();
  }

  reset() {
    this.position.x = this.start.x;
    this.position.y = this.start.y;
    this.velocity.x = 0;
    this.velocity.y = 0;
    this.state = "IDLE";
    this.visibility = 0;
    this.awareness = 0;
    this.alertTimer = 0;
  }

  update(dt, player, platforms) {
    const dx = player.position.x - this.position.x;
    const dy = player.position.y - this.position.y;
    const distance = Math.hypot(dx, dy);
    if (this.state === "RESET/RECOVERY") {
      this.state = "IDLE";
    }
    if (distance < 220) {
      this.awareness = Math.min(1, this.awareness + dt * .7);
      if (distance < 150) this.state = "WATCHING";
      if (distance < 90) {
        this.state = "ALERT";
        this.alertTimer += dt;
        if (this.alertTimer >= .65) this.state = "HUNTING";
      } else {
        this.alertTimer = Math.max(0, this.alertTimer - dt);
      }
    } else {
      this.awareness = Math.max(0, this.awareness - dt * .45);
      if (this.state !== "HUNTING") this.state = "IDLE";
    }
    if (this.state === "WATCHING" || this.state === "ALERT" || this.state === "HUNTING") {
      this.visibility = Math.min(1, this.visibility + dt * (this.state === "ALERT" ? 2 : 1));
    } else {
      this.visibility = Math.max(0, this.visibility - dt * 1.5);
    }
    if (this.state === "HUNTING") {
      this.velocity.x += (Math.sign(dx) * 170 - this.velocity.x) * Math.min(1, dt * 5);
      this.velocity.y += (dy > 0 ? 1 : -1) * 30 * dt;
      this.position.x += this.velocity.x * dt;
      this.position.y += this.velocity.y * dt;
      for (const platform of platforms) {
        if (this.position.x + 30 > platform.x
          && this.position.x < platform.x + platform.width
          && this.position.y + 42 >= platform.y
          && this.position.y + 42 - this.velocity.y * dt <= platform.y + 8
          && this.velocity.y >= 0) {
          this.position.y = platform.y - 42;
          this.velocity.y = 0;
        }
        if (distance < 28) this.captureProgress = Math.min(1, this.captureProgress + dt);
        else this.captureProgress = Math.max(0, this.captureProgress - dt * .8);
      }
    }
  }

  render(ctx, time) {
    const hiddenAlpha = .12 + this.visibility * .72;
    ctx.save();
    ctx.globalAlpha = hiddenAlpha;
    ctx.translate(this.position.x + 17, this.position.y);
    ctx.fillStyle = "#153b2a";
    ctx.beginPath();
    ctx.ellipse(0, 25, 22, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#88a66a";
    ctx.beginPath();
    ctx.ellipse(-8, 12, 13, 22, -.2, 0, Math.PI * 2);
    ctx.ellipse(9, 12, 13, 22, .2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.max(.35, this.visibility);
    ctx.fillStyle = this.state === "HUNTING" ? "#ff6b5e" : "#ffda6a";
    ctx.beginPath();
    ctx.arc(-7, 0, 3.5 + Math.sin(time * 8) * .4, 0, Math.PI * 2);
    ctx.arc(7, 0, 3.5 + Math.sin(time * 8) * .4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
