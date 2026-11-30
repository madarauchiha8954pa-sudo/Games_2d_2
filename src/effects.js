export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  burst(x, y, color = "#86efac", count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 130;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: .6 + Math.random() * .8,
        size: 2 + Math.random() * 5,
        color,
      });
    }
  }

  update(dt) {
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 80 * dt;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  render(ctx) {
    for (const particle of this.particles) {
      ctx.globalAlpha = Math.min(1, particle.life);
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;
  }
}
