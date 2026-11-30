import { Renderer } from "./renderer.js";
import { Input } from "./input.js";
import { GameState } from "./state.js";
import { JungleEnvironment } from "./environment.js";
import { Player } from "./player.js";
import { renderPlatform } from "./platform.js";
import { Cargo } from "./cargo.js";
import { Inclinometer } from "./inclinometer.js";
import { buildSwitchbackTerrain } from "./terrain.js";

const canvas = document.querySelector("#game");
const renderer = new Renderer(canvas);
const input = new Input();
const environment = new JungleEnvironment();
const player = new Player();
const foundations = buildSwitchbackTerrain();
const cargo = new Cargo();
const inclinometer = new Inclinometer();
player.down = false;
player.carryPressed = false;
let previousTime = performance.now();

function resize() {
  renderer.resize();
}

function update(dt) {
  GameState.time += dt;
  environment.update(dt);
  player.update(dt, input, foundations);
  player.down = input.down("KeyE");
  player.carryPressed = input.consume("KeyE");
  cargo.update(dt, player, foundations);
  if (input.consume("BracketRight")) inclinometer.switchNode(1);
  if (input.consume("BracketLeft")) inclinometer.switchNode(-1);
  if (input.consume("ArrowUp")) inclinometer.shift(1);
  if (input.consume("ArrowDown")) inclinometer.shift(-1);
  inclinometer.update(dt, cargo);
}

function render() {
  renderer.clear();
  const ctx = renderer.context;
  environment.render(ctx);
  foundations.forEach((platform) => renderPlatform(ctx, platform));
  player.render(ctx);
  cargo.render(ctx);
  inclinometer.render(ctx, cargo);
  ctx.fillStyle = "#dfffc8";
  ctx.font = "700 48px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("CHROMATIC JUNGLE", 640, 340);
  ctx.font = "500 20px system-ui";
  ctx.fillStyle = "#8ee0ad";
  ctx.fillText("Phase foundation ready", 640, 380);
  if (input.down("ArrowLeft", "KeyA")) ctx.fillText("←", 80, 380);
  if (input.down("ArrowRight", "KeyD")) ctx.fillText("→", 1200, 380);
}

function frame(now) {
  const dt = Math.min((now - previousTime) / 1000, 0.033);
  previousTime = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

window.addEventListener("resize", resize);
requestAnimationFrame(frame);
