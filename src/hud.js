export class Hud {
  render(ctx, state) {
    const { level, cargo, inclinometer, unstableTiles, predators } = state;
    ctx.save();
    ctx.fillStyle = "rgba(5, 24, 17, .88)";
    ctx.fillRect(20, 630, 480, 66);
    ctx.strokeStyle = "#82e8b4";
    ctx.strokeRect(20, 630, 480, 66);
    ctx.fillStyle = "#efffdc";
    ctx.font = "700 14px system-ui";
    ctx.fillText(`OBJECTIVE: Carry cargo to ${level === 1 ? "The First Shift" : "Eyes in the Vines"} destination`, 36, 652);
    ctx.fillStyle = cargo.failed ? "#ff7b70" : cargo.stability < .45 ? "#ffd166" : "#86efac";
    ctx.fillRect(36, 664, 260 * cargo.stability, 10);
    ctx.strokeStyle = "#bcebcf";
    ctx.strokeRect(36, 664, 260, 10);
    ctx.fillStyle = "#dfffc8";
    ctx.fillText(`CARGO ${Math.round(cargo.stability * 100)}%`, 310, 674);
    ctx.fillText(`NODE ${inclinometer.activeNode + 1}`, 388, 674);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(
      inclinometer.states.map((state) => ["LOW", "MID", "HIGH"][state]).join(" / "),
      36,
      690
    );

    if (level === 2) {
      ctx.fillStyle = "rgba(5, 24, 17, .88)";
      ctx.fillRect(980, 630, 280, 66);
      ctx.strokeStyle = "#82e8b4";
      ctx.strokeRect(980, 630, 280, 66);
      const nearestWarning = unstableTiles.tiles
        .filter((tile) => tile.state === "cracking")
        .map((tile) => tile.timer)
        .sort((a, b) => a - b)[0];
      const danger = predators.some((predator) => predator.state === "ALERT" || predator.state === "HUNTING");
      ctx.fillStyle = nearestWarning ? "#ffd166" : "#bcebcf";
      ctx.fillText(nearestWarning ? `TILE COLLAPSE ${nearestWarning.toFixed(1)}s` : "TILES STABLE", 996, 652);
      ctx.fillStyle = danger ? "#ff7b70" : "#86efac";
      ctx.fillText(danger ? "PREDATOR WARNING" : "PREDATORS HIDDEN", 996, 676);
      ctx.restore();
      return;
    }
    ctx.restore();
  }
}
