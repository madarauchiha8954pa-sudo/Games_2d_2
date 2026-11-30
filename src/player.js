export class Player {
  constructor(x = 120, y = 542) {
    this.position = { x, y };
    this.velocity = { x: 0, y: 0 };
    this.width = 34;
    this.height = 48;
    this.speed = 220;
    this.jumpSpeed = 520;
    this.grounded = false;
  }

  update(dt, input, platforms) {
    const direction = (input.down("ArrowLeft", "KeyA") ? -1 : 0)
      + (input.down("ArrowRight", "KeyD") ? 1 : 0);
    this.velocity.x += (direction * this.speed - this.velocity.x) * Math.min(1, dt * 12);
    if (direction === 0) this.velocity.x *= Math.pow(.002, dt);

    if (input.consume("Space") && this.grounded) {
      this.velocity.y = -this.jumpSpeed;
      this.grounded = false;
    }
    const previousX = this.position.x;
    const previousY = this.position.y;
    this.velocity.y += 1250 * dt;
    this.position.x += this.velocity.x * dt;
    this.position.x = Math.max(20, Math.min(1260 - this.width, this.position.x));

    for (const platform of platforms) {
      const verticalOverlap = this.position.y < platform.y + (platform.height || 18)
        && this.position.y + this.height > platform.y;
      if (!verticalOverlap) continue;

      if (this.velocity.x > 0
        && previousX + this.width <= platform.x
        && this.position.x + this.width > platform.x) {
        this.position.x = platform.x - this.width;
        this.velocity.x = 0;
      } else if (this.velocity.x < 0
        && previousX >= platform.x + platform.width
        && this.position.x < platform.x + platform.width) {
        this.position.x = platform.x + platform.width;
        this.velocity.x = 0;
      }
    }

    this.position.y += this.velocity.y * dt;

    this.grounded = false;
    for (const platform of platforms) {
      if (this.position.x + this.width > platform.x
        && this.position.x < platform.x + platform.width
        && this.position.y + this.height >= platform.y
        && previousY + this.height <= platform.y + 8
        && this.velocity.y >= 0) {
        this.position.y = platform.y - this.height;
        this.velocity.y = 0;
        this.grounded = true;
      } else if (this.position.x + this.width > platform.x
        && this.position.x < platform.x + platform.width
        && this.velocity.y < 0
        && previousY >= platform.y + (platform.height || 18)
        && this.position.y < platform.y + (platform.height || 18)) {
        this.position.y = platform.y + (platform.height || 18);
        this.velocity.y = 0;
      }
    }
  }

  render(ctx) {
    const bob = this.grounded ? Math.abs(Math.sin(performance.now() * .012)) * 1.5 : 0;
    ctx.save();
    ctx.translate(this.position.x + this.width / 2, this.position.y + bob);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(0, 8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6ee7b7";
    ctx.fillRect(-13, 17, 26, 25);
    ctx.fillStyle = "#12352a";
    ctx.fillRect(-11, 42, 8, 7);
    ctx.fillRect(3, 42, 8, 7);
    ctx.restore();
  }
}
