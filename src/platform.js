export function renderPlatform(ctx, platform) {
  ctx.fillStyle = platform.color || "#315a3a";
  ctx.fillRect(platform.x, platform.y, platform.width, platform.height || 18);
  ctx.fillStyle = "rgba(190, 255, 182, .38)";
  ctx.fillRect(platform.x, platform.y, platform.width, 3);
}
