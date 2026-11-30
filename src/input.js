export class Input {
  constructor() {
    this.keys = new Set();
    window.addEventListener("keydown", (event) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
        event.preventDefault();
      }
      this.keys.add(event.code);
    });
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
  }

  down(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  consume(code) {
    if (!this.keys.has(code)) return false;
    this.keys.delete(code);
    return true;
  }
}
