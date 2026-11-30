import { Renderer } from "./renderer.js";
import { Input } from "./input.js";
import { GameState } from "./state.js";
import { JungleEnvironment } from "./environment.js";
import { Player } from "./player.js";
import { renderPlatform } from "./platform.js";
import { Cargo } from "./cargo.js";
import { Inclinometer } from "./inclinometer.js";
import { buildSwitchbackTerrain, level2Platforms } from "./terrain.js";
import { levels } from "./levels.js";
import { Tutorial } from "./tutorial.js";
import { ParticleSystem } from "./effects.js";
import { Menu } from "./menu.js";
import { Hud } from "./hud.js";
import { AudioSystem } from "./audio.js";
import { Checkpoints } from "./checkpoints.js";
import { UnstableTiles } from "./unstableTiles.js";
import { Predator } from "./predator.js";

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
let levelDestination = levels[1].destination;
let levelComplete = false;
let failed = false;
let gameOverReason = "";
const tutorial = new Tutorial();
const particles = new ParticleSystem();
const menu = new Menu();
const hud = new Hud();
const audio = new AudioSystem();
const checkpoints = new Checkpoints();
const predators = [
  new Predator(520, 408),
  new Predator(990, 268),
];
const unstableTiles = new UnstableTiles([
  { x: 190, y: 520, width: 80, height: 14 },
  { x: 430, y: 450, width: 70, height: 14 },
  { x: 655, y: 380, width: 80, height: 14 },
  { x: 905, y: 310, width: 80, height: 14 },
]);

function resize() {
  renderer.resize();
}

function update(dt) {
  GameState.time += dt;
  if (input.keys.size > 0) audio.unlock();
  if (input.consume("KeyM")) audio.toggle();
  if (GameState.mode === "menu") {
    const selected = menu.handle(input);
    if (selected && (selected === 1 || GameState.completedLevels.has(1))) {
      GameState.mode = "playing";
      GameState.level = selected;
      levelComplete = false;
      failed = false;
      gameOverReason = "";
      cargo.stability = 1;
      cargo.failed = false;
      cargo.carried = false;
      cargo.angle = 0;
      cargo.angularVelocity = 0;
      foundations.splice(
        0,
        foundations.length,
        ...(selected === 2 ? level2Platforms : buildSwitchbackTerrain())
      );
      levelDestination = levels[selected].destination;
      checkpoints.reset(selected);
      if (selected === 2) {
        unstableTiles.reset([
          { x: 190, y: 520, width: 80, height: 14 },
          { x: 430, y: 450, width: 70, height: 14 },
          { x: 655, y: 380, width: 80, height: 14 },
          { x: 905, y: 310, width: 80, height: 14 },
        ]);
        predators.forEach((predator) => predator.reset());
      }
      player.position.x = levels[selected].start.x;
      player.position.y = levels[selected].start.y;
      player.velocity.x = 0;
      player.velocity.y = 0;
      cargo.position.x = levels[selected].cargo.x;
      cargo.position.y = levels[selected].cargo.y;
      cargo.velocity.x = 0;
      cargo.velocity.y = 0;
    }
  }
  if (input.consume("Escape")) GameState.paused = !GameState.paused;
  if (input.consume("KeyR")) {
    levelComplete = false;
    failed = false;
    gameOverReason = "";
    const spawn = checkpoints.spawn();
    player.position.x = spawn.x;
    player.position.y = spawn.y;
    player.velocity.x = 0;
    player.velocity.y = 0;
    cargo.position.x = levels[GameState.level].cargo.x;
    cargo.position.y = levels[GameState.level].cargo.y;
    cargo.velocity.x = 0;
    cargo.velocity.y = 0;
    cargo.angle = 0;
    cargo.angularVelocity = 0;
    cargo.failed = false;
    cargo.carried = false;
    if (GameState.level === 2) {
      unstableTiles.reset([
        { x: 190, y: 520, width: 80, height: 14 },
        { x: 430, y: 450, width: 70, height: 14 },
        { x: 655, y: 380, width: 80, height: 14 },
        { x: 905, y: 310, width: 80, height: 14 },
      ]);
      predators.forEach((predator) => predator.reset());
    }
  }
  if (GameState.mode !== "playing" || GameState.paused) return;
  if (failed) return;
  environment.update(dt);
  particles.update(dt);
  if (GameState.level === 2) unstableTiles.update(dt, player);
  const activePlatforms = GameState.level === 2
    ? foundations.concat(unstableTiles.getCollisionPlatforms())
    : foundations;
  player.update(dt, input, activePlatforms);
  checkpoints.update(player);
  player.down = input.down("KeyE");
  player.carryPressed = input.consume("KeyE");
  if (GameState.level === 2) {
    for (const predator of predators) predator.update(dt, player, activePlatforms);
    if (predators.some((predator) => predator.captureProgress >= 1)) {
      failed = true;
      gameOverReason = "Captured by a camouflage predator";
    }
  }
  if (cargo.failed) {
    failed = true;
    gameOverReason = "Cargo exceeded the tipping threshold";
  }
  if (player.position.y > 760) {
    failed = true;
    gameOverReason = "Lost to the jungle floor";
  }
  cargo.update(dt, player, activePlatforms);
  if (input.consume("BracketRight")) {
    inclinometer.switchNode(1);
    audio.tone(420, .07, .03, "triangle");
  }
  if (input.consume("BracketLeft")) {
    inclinometer.switchNode(-1);
    audio.tone(380, .07, .03, "triangle");
  }
  if (input.consume("ArrowUp")) {
    inclinometer.shift(1);
    audio.tone(520, .07, .03, "triangle");
  }
  if (input.consume("ArrowDown")) {
    inclinometer.shift(-1);
    audio.tone(340, .07, .03, "triangle");
  }
  tutorial.advance(player, cargo);
  inclinometer.update(dt, cargo);
  if (!levelComplete
    && cargo.position.x + cargo.width > levelDestination.x
    && cargo.position.x < levelDestination.x + levelDestination.width
    && cargo.position.y + cargo.height > levelDestination.y
    && cargo.position.y < levelDestination.y + levelDestination.height) {
    levelComplete = true;
    if (GameState.level === 1) GameState.completedLevels.add(1);
    particles.burst(levelDestination.x + 45, levelDestination.y + 20, "#ffd166", 50);
  }
}

function render() {
  renderer.clear();
  const ctx = renderer.context;
  if (GameState.mode === "menu") {
    menu.render(ctx, GameState.completedLevels);
    return;
  }
  environment.render(ctx);
  foundations.forEach((platform) => renderPlatform(ctx, platform));
  checkpoints.render(ctx);
  if (GameState.level === 2) unstableTiles.render(ctx);
  if (GameState.level === 2) predators.forEach((predator) => predator.render(ctx, GameState.time));
  player.render(ctx);
  cargo.render(ctx);
  tutorial.render(ctx);
  particles.render(ctx);
  if (GameState.paused) {
    ctx.fillStyle = "rgba(4, 16, 10, .72)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#efffdc";
    ctx.font = "800 52px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", 640, 360);
  }
  if (failed) {
    ctx.fillStyle = "rgba(28, 8, 8, .82)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffe0dc";
    ctx.font = "800 52px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("MISSION FAILED", 640, 330);
    ctx.font = "600 20px system-ui";
    ctx.fillText(gameOverReason, 640, 370);
    ctx.fillStyle = "#ffd166";
    ctx.fillText("Press R to restart", 640, 410);
  }
  hud.render(ctx, {
    level: GameState.level,
    cargo,
    inclinometer,
    unstableTiles,
    predators,
  });
  inclinometer.render(ctx, cargo);
  ctx.fillStyle = "rgba(17, 63, 42, .92)";
  ctx.fillRect(levelDestination.x, levelDestination.y, levelDestination.width, levelDestination.height);
  ctx.fillStyle = "#fff5bd";
  ctx.font = "700 16px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(levelComplete ? `LEVEL ${GameState.level} COMPLETE` : "DESTINATION", levelDestination.x + levelDestination.width / 2, levelDestination.y - 10);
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
