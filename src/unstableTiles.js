export class UnstableTiles {
  constructor(definitions = []) {
    this.reset(definitions);
  }

  reset(definitions = this.definitions) {
    this.definitions = definitions.map((tile) => ({ ...tile }));
    this.tiles = definitions.map((tile) => ({
      ...tile,
      state: "solid",
      timer: 0,
      shake: 0,
    }));
  }

  update(dt, player) {
    for (const tile of this.tiles) {
      if (tile.state === "solid") {
        const onTile = player.position.x + player.width > tile.x
          && player.position.x < tile.x + tile.width
          && player.position.y + player.height >= tile.y
          && player.position.y + player.height <= tile.y + 12
          && player.grounded;
        if (onTile) {
          tile.state = "cracking";
          tile.timer = 2;
        }
      } else if (tile.state === "cracking") {
        tile.timer -= dt;
        tile.shake = Math.sin(tile.timer * 45) * 3;
        if (tile.timer <= 0) tile.state = "collapsed";
      }
    }
  }

  getCollisionPlatforms() {
    return this.tiles.filter((tile) => tile.state !== "collapsed");
  }

  render(ctx) {
    for (const tile of this.tiles) {
      if (tile.state === "collapsed") continue;
      ctx.save();
      ctx.translate(tile.shake || 0, 0);
      const warning = tile.state === "cracking"
        ? Math.round(tile.timer * 10) % 2
        : 0;
      ctx.fillStyle = warning ? "#f7c948" : tile.state === "cracking" ? "#b86b45" : "#4f7e55";
      ctx.fillRect(tile.x, tile.y, tile.width, tile.height || 14);
      ctx.strokeStyle = warning ? "#fff1a8" : "#d2e7a8";
      ctx.lineWidth = 2;
      ctx.strokeRect(tile.x, tile.y, tile.width, tile.height || 14);
      if (tile.state === "cracking") {
        ctx.beginPath();
        ctx.moveTo(tile.x + tile.width * .35, tile.y);
        ctx.lineTo(tile.x + tile.width * .48, tile.y + 7);
        ctx.lineTo(tile.x + tile.width * .42, tile.y + 14);
        ctx.moveTo(tile.x + tile.width * .68, tile.y);
        ctx.lineTo(tile.x + tile.width * .61, tile.y + 8);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "700 13px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(tile.timer.toFixed(1), tile.x + tile.width / 2, tile.y - 8);
      }
      ctx.restore();
    }
  }
}
