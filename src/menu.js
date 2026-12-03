export class Menu {
  constructor() {
    this.selected = 1;
  }

  render(ctx, completedLevels) {
    ctx.save();
    ctx.fillStyle = "rgba(4, 16, 10, .92)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = "center";
    ctx.fillStyle = "#efffdc";
    ctx.font = "800 64px system-ui";
    ctx.fillText("CHAMELEON INCLINOMETER", 640, 170);
    ctx.font = "600 18px system-ui";
    ctx.fillStyle = "#91ddb1";
    ctx.fillText("PIGMENT-SHIFT SWITCHBACK TRIAL", 640, 205);
    [1, 2].forEach((level) => {
      const locked = level === 2 && !completedLevels.has(1);
      const y = 280 + level * 110;
      ctx.fillStyle = this.selected === level ? "#baffca" : "#6ea782";
      ctx.fillRect(440, y - 42, 400, 68);
      ctx.fillStyle = locked ? "#33473b" : "#092119";
      ctx.fillText(
        locked ? `LEVEL ${level} - LOCKED` : `PLAY LEVEL ${level}`,
        640,
        y
      );
    });
    ctx.fillStyle = "#eaffdf";
    ctx.fillText("Press 1 or 2 to select • Enter to play", 640, 600);
    ctx.restore();
  }

  handle(input) {
    if (input.consume("Digit1")) this.selected = 1;
    if (input.consume("Digit2")) this.selected = 2;
    if (input.consume("Enter")) return this.selected;
    return null;
  }
}
