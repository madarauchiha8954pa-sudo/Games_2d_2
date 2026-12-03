(function () {
  "use strict";

  const canvas = document.querySelector("#game");
  if (!canvas) throw new Error("Game canvas not found");

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const WIDTH = 1280;
  const HEIGHT = 720;
  const keys = new Set();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
  }

  function down(...codes) {
    return codes.some((code) => keys.has(code));
  }

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    keys.add(event.code);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("resize", resize);
  resize();

  function consume(code) {
    if (!keys.has(code)) return false;
    keys.delete(code);
    return true;
  }

  const level1Platforms = [
    { x: 0, y: 590, width: 230, height: 130, color: "#315a3a" },
    { x: 320, y: 530, width: 210, height: 180, color: "#3c7047" },
    { x: 630, y: 470, width: 170, height: 240, color: "#315f43" },
    { x: 900, y: 410, width: 380, height: 300, color: "#47704a" },
  ];
  const level2Platforms = [
    { x: 0, y: 590, width: 170, height: 130, color: "#2f5a3e" },
    { x: 290, y: 520, width: 130, height: 200, color: "#3b6745" },
    { x: 520, y: 450, width: 120, height: 270, color: "#315f43" },
    { x: 750, y: 380, width: 140, height: 340, color: "#3a6d48" },
    { x: 1000, y: 310, width: 280, height: 410, color: "#416d48" },
  ];

  const state = {
    mode: "menu",
    level: 1,
    completedLevel1: false,
    paused: false,
    failed: false,
    failureText: "",
    complete: false,
    menuSelected: 1,
  };

  const player = {
    x: 120, y: 542, vx: 0, vy: 0, width: 34, height: 48,
    grounded: false, carryPressed: false, coyote: 0, jumpBuffer: 0,
    fellThroughTile: false,
    facing: 1,
  };
  const cargo = {
    x: 220, y: 520, vx: 0, vy: 0, width: 54, height: 38,
    angle: 0, angularVelocity: 0, carried: false, stability: 1, failed: false,
  };
  const inclinometer = {
    active: 0,
    states: [0, 1, 2, 0],
  };
  let platforms = level1Platforms;
  let destination = { x: 1120, y: 350, width: 90, height: 60 };
  let unstableTiles = [];
  let predators = [];
  let particles = [];
  let time = 0;
  let previous = performance.now();

  function resetLevel(level) {
    state.level = level;
    state.complete = false;
    state.failed = false;
    state.failureText = "";
    state.paused = false;
    platforms = level === 1 ? level1Platforms : level2Platforms;
    destination = level === 1
      ? { x: 1120, y: 350, width: 90, height: 60 }
      : { x: 1160, y: 240, width: 80, height: 70 };
    player.x = level === 1 ? 120 : 80;
    player.y = 542;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.fellThroughTile = false;
    cargo.x = level === 1 ? 220 : 150;
    cargo.y = level === 1 ? 520 : 520;
    cargo.vx = 0;
    cargo.vy = 0;
    cargo.angle = 0;
    cargo.angularVelocity = 0;
    cargo.carried = false;
    cargo.failed = false;
    cargo.stability = 1;
    inclinometer.active = 0;
    inclinometer.states = [0, 1, 2, 0];
    particles = [];
    unstableTiles = level === 2 ? [
      { x: 190, y: 520, width: 80, height: 14, state: "solid", timer: 0, shake: 0 },
      { x: 430, y: 450, width: 70, height: 14, state: "solid", timer: 0, shake: 0 },
      { x: 655, y: 380, width: 80, height: 14, state: "solid", timer: 0, shake: 0 },
      { x: 905, y: 310, width: 80, height: 14, state: "solid", timer: 0, shake: 0 },
    ] : [];
    predators = level === 2 ? [
      { x: 520, y: 408, startX: 520, startY: 408, vx: 0, vy: 0, state: "IDLE", visibility: 0, awareness: 0, alertTimer: 0, capture: 0 },
      { x: 990, y: 268, startX: 990, startY: 268, vx: 0, vy: 0, state: "IDLE", visibility: 0, awareness: 0, alertTimer: 0, capture: 0 },
    ] : [];
  }

  function roundedRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function updateMenu() {
    if (consume("Digit1")) state.menuSelected = 1;
    if (consume("Digit2")) state.menuSelected = 2;
    if (consume("ArrowUp") || consume("KeyW")) state.menuSelected = 1;
    if (consume("ArrowDown") || consume("KeyS")) state.menuSelected = 2;
    if (consume("Enter")) {
      if (state.menuSelected === 1 || state.completedLevel1) {
        resetLevel(state.menuSelected);
        state.mode = "playing";
      }
    }
  }

  function updatePlayer(dt, activePlatforms) {
    const direction = (down("ArrowLeft", "KeyA") ? -1 : 0)
      + (down("ArrowRight", "KeyD") ? 1 : 0);
    if (direction !== 0) player.facing = direction;

    const targetSpeed = direction * 250;
    const acceleration = player.grounded ? 14 : 7;
    player.vx += (targetSpeed - player.vx) * Math.min(1, dt * acceleration);
    if (direction === 0) {
      player.vx *= Math.pow(player.grounded ? 0.0008 : 0.08, dt);
    }

    if (consume("Space") || consume("KeyW")) player.jumpBuffer = 0.12;
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.grounded) player.coyote = 0.1;
    else player.coyote = Math.max(0, player.coyote - dt);

    if (player.jumpBuffer > 0 && player.coyote > 0) {
      player.vy = -535;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuffer = 0;
    }
    const previousX = player.x;
    const previousY = player.y;
    player.vy += 1250 * dt;
    player.x += player.vx * dt;
    player.x = Math.max(20, Math.min(WIDTH - player.width - 20, player.x));

    for (const platform of activePlatforms) {
      const verticalOverlap = player.y < platform.y + platform.height
        && player.y + player.height > platform.y;
      if (!verticalOverlap) continue;

      if (player.vx > 0
        && previousX + player.width <= platform.x
        && player.x + player.width > platform.x) {
        player.x = platform.x - player.width;
        player.vx = 0;
      } else if (player.vx < 0
        && previousX >= platform.x + platform.width
        && player.x < platform.x + platform.width) {
        player.x = platform.x + platform.width;
        player.vx = 0;
      }
    }

    player.y += player.vy * dt;
    player.grounded = false;
    for (const platform of activePlatforms) {
      if (player.x + player.width > platform.x
        && player.x < platform.x + platform.width
        && player.y + player.height >= platform.y
        && previousY + player.height <= platform.y + 8
        && player.vy >= 0) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.grounded = true;
      } else if (player.x + player.width > platform.x
        && player.x < platform.x + platform.width
        && player.vy < 0
        && previousY >= platform.y + platform.height
        && player.y < platform.y + platform.height) {
        player.y = platform.y + platform.height;
        player.vy = 0;
      }
    }
  }

  function updateCargo(dt, activePlatforms) {
    const overlap = player.x < cargo.x + cargo.width
      && player.x + player.width > cargo.x
      && player.y < cargo.y + cargo.height
      && player.y + player.height > cargo.y;
    if (overlap && consume("KeyE")) cargo.carried = !cargo.carried;

    if (cargo.carried) {
      cargo.x = player.x + (player.vx >= 0 ? 40 : -52);
      cargo.y = player.y - 28;
      cargo.vx = player.vx;
      cargo.vy = player.vy;
    } else {
      cargo.vy += 1250 * dt;
      cargo.x += cargo.vx * dt;
      cargo.y += cargo.vy * dt;
    }

    const balance = inclinometer.states.reduce((sum, value, index) =>
      sum + (value - 1) * (index % 2 ? 1 : -1), 0) * 0.06;
    const angularAcceleration = (-cargo.angle - balance) * 2.4;
    cargo.angularVelocity += angularAcceleration * dt;
    cargo.angle += cargo.angularVelocity * dt;
    cargo.angle = Math.max(-1.2, Math.min(1.2, cargo.angle));
    cargo.stability = Math.max(0, 1 - Math.abs(cargo.angle) / 0.75);
    if (Math.abs(cargo.angle) > 1.05) cargo.failed = true;

    for (const platform of activePlatforms) {
      if (cargo.x + cargo.width > platform.x
        && cargo.x < platform.x + platform.width
        && cargo.y + cargo.height >= platform.y
        && cargo.y + cargo.height - cargo.vy * dt <= platform.y + 10
        && cargo.vy >= 0) {
        cargo.y = platform.y - cargo.height;
        cargo.vy = 0;
      }
    }
  }

  function updateTiles(dt) {
    for (const tile of unstableTiles) {
      if (tile.state === "solid") {
        const onTile = player.x + player.width > tile.x
          && player.x < tile.x + tile.width
          && player.y + player.height >= tile.y
          && player.y + player.height <= tile.y + 12
          && player.grounded;
        if (onTile) {
          tile.state = "cracking";
          tile.timer = 2;
        }
      } else if (tile.state === "cracking") {
        tile.timer -= dt;
        tile.shake = Math.sin(tile.timer * 45) * 3;
        if (tile.timer <= 0) {
          tile.state = "collapsed";
          const playerOnTile = player.x + player.width > tile.x
            && player.x < tile.x + tile.width
            && player.y + player.height >= tile.y - 2
            && player.y + player.height <= tile.y + tile.height + 4
            && player.grounded;
          if (playerOnTile) player.fellThroughTile = true;
        }
      }
    }
  }

  function updatePredators(dt, activePlatforms) {
    for (const predator of predators) {
      const dx = player.x - predator.x;
      const dy = player.y - predator.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 220) {
        predator.awareness = Math.min(1, predator.awareness + dt * 0.7);
        if (distance < 150) predator.state = "WATCHING";
        if (distance < 90) {
          predator.state = "ALERT";
          predator.alertTimer += dt;
          if (predator.alertTimer >= 0.65) predator.state = "HUNTING";
        } else {
          predator.alertTimer = Math.max(0, predator.alertTimer - dt);
        }
      } else {
        predator.awareness = Math.max(0, predator.awareness - dt * 0.45);
        predator.state = "IDLE";
      }
      if (predator.state === "WATCHING" || predator.state === "ALERT" || predator.state === "HUNTING") {
        predator.visibility = Math.min(1, predator.visibility + dt * 1.5);
      } else {
        predator.visibility = Math.max(0, predator.visibility - dt * 1.5);
      }
      if (predator.state === "HUNTING") {
        predator.vx += (Math.sign(dx) * 170 - predator.vx) * Math.min(1, dt * 5);
        predator.x += predator.vx * dt;
        predator.y += (dy > 0 ? 18 : -18) * dt;
        for (const platform of activePlatforms) {
          if (predator.x + 34 > platform.x
            && predator.x < platform.x + platform.width
            && predator.y + 42 >= platform.y
            && predator.y + 42 - predator.vy * dt <= platform.y + 8) {
            predator.y = platform.y - 42;
            predator.vy = 0;
          }
        }
        if (distance < 28) predator.capture = Math.min(1, predator.capture + dt);
      } else {
        predator.capture = Math.max(0, predator.capture - dt * 0.8);
      }
      if (predator.capture >= 1) {
        state.failed = true;
        state.failureText = "Captured by a camouflage predator";
      }
    }
  }

  function updateParticles(dt) {
    for (const particle of particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 80 * dt;
    }
    particles = particles.filter((particle) => particle.life > 0);
  }

  function burst(x, y) {
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 150;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.8 + Math.random(), size: 2 + Math.random() * 4 });
    }
  }

  function update(dt) {
    time += dt;
    updateParticles(dt);
    if (state.mode === "menu") {
      updateMenu();
      return;
    }
    if (consume("Escape")) state.paused = !state.paused;
    if (consume("KeyR")) resetLevel(state.level);
    if (state.complete) {
      if (consume("Enter") && state.level === 1) {
        state.mode = "menu";
        state.menuSelected = 2;
      }
      if (consume("Digit2") && state.level === 1 && state.completedLevel1) {
        resetLevel(2);
        state.mode = "playing";
      }
      return;
    }
    if (state.paused || state.failed) return;

    if (state.level === 2) updateTiles(dt);
    const activePlatforms = platforms.concat(
      state.level === 2 ? unstableTiles.filter((tile) => tile.state !== "collapsed") : []
    );
    updatePlayer(dt, activePlatforms);
    updateCargo(dt, activePlatforms);
    if (state.level === 2) updatePredators(dt, activePlatforms);

    if (consume("BracketRight")) inclinometer.active = (inclinometer.active + 1) % 4;
    if (consume("BracketLeft")) inclinometer.active = (inclinometer.active + 3) % 4;
    if (consume("ArrowUp")) inclinometer.states[inclinometer.active] = (inclinometer.states[inclinometer.active] + 1) % 3;
    if (consume("ArrowDown")) inclinometer.states[inclinometer.active] = (inclinometer.states[inclinometer.active] + 2) % 3;

    if (cargo.failed) {
      state.failed = true;
      state.failureText = "Cargo exceeded the tipping threshold";
    }
    if (player.y > HEIGHT + 40) {
      state.failed = true;
      state.failureText = player.fellThroughTile
        ? "Fell after an unstable tile collapsed"
        : "Lost to the jungle floor";
    }
    if (!state.complete
      && cargo.x + cargo.width > destination.x
      && cargo.x < destination.x + destination.width
      && cargo.y + cargo.height > destination.y
      && cargo.y < destination.y + destination.height) {
      state.complete = true;
      if (state.level === 1) state.completedLevel1 = true;
      burst(destination.x + destination.width / 2, destination.y);
    }
  }

  function renderEnvironment(context) {
    const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, "#071812");
    gradient.addColorStop(0.55, "#123e2c");
    gradient.addColorStop(1, "#092217");
    context.fillStyle = gradient;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    for (let i = 0; i < 12; i++) {
      const x = 40 + i * 112;
      const sway = Math.sin(time * 1.1 + x * 0.01) * 12;
      context.strokeStyle = `hsl(${82 + i * 13} 48% 38%)`;
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(x, 0);
      context.bezierCurveTo(x + sway, 80, x - sway, 150, x + sway * 0.4, 230);
      context.stroke();
    }
  }

  function renderMenu(context) {
    context.fillStyle = "rgba(4, 16, 10, .96)";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.textAlign = "center";
    context.fillStyle = "#efffdc";
    context.font = "800 64px system-ui";
    context.fillText("CHAMELEON INCLINOMETER", WIDTH / 2, 170);
    context.font = "600 18px system-ui";
    context.fillStyle = "#91ddb1";
    context.fillText("PIGMENT-SHIFT SWITCHBACK TRIAL", WIDTH / 2, 205);
    [1, 2].forEach((level) => {
      const locked = level === 2 && !state.completedLevel1;
      const y = 280 + level * 110;
      context.fillStyle = state.menuSelected === level ? "#baffca" : "#6ea782";
      context.fillRect(440, y - 42, 400, 68);
      context.fillStyle = locked ? "#33473b" : "#092119";
      context.fillText(locked ? "LEVEL 2 - LOCKED" : `PLAY LEVEL ${level}`, WIDTH / 2, y);
    });
    context.fillStyle = "#eaffdf";
    context.fillText("Press 1 or 2 to select • Enter to play", WIDTH / 2, 600);
  }

  function renderPlayer(context) {
    const stride = player.grounded
      ? Math.sin(time * 13) * Math.min(1, Math.abs(player.vx) / 160) * 3
      : 0;
    const bob = player.grounded && Math.abs(player.vx) > 10
      ? Math.abs(Math.sin(time * 13)) * 1.5
      : 0;

    context.save();
    context.translate(player.x + player.width / 2, player.y + bob);
    context.scale(player.facing || 1, 1);

    context.fillStyle = "rgba(0, 0, 0, .22)";
    context.beginPath();
    context.ellipse(0, player.height - 1, 13, 3, 0, 0, Math.PI * 2);
    context.fill();

    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#26352d";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(-5, 35);
    context.lineTo(-6 - stride, 44);
    context.lineTo(-7 - stride, 47);
    context.moveTo(5, 35);
    context.lineTo(6 + stride, 44);
    context.lineTo(7 + stride, 47);
    context.stroke();

    context.fillStyle = "#f4c56a";
    context.beginPath();
    context.ellipse(-7 - stride, 47, 5, 2.5, 0, 0, Math.PI * 2);
    context.ellipse(7 + stride, 47, 5, 2.5, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#76513d";
    roundedRect(context, -14, 18, 8, 17, 3);
    context.fill();
    context.fillStyle = "#4d9c70";
    roundedRect(context, -12, 16, 24, 21, 7);
    context.fill();
    context.strokeStyle = "#c5e7a0";
    context.lineWidth = 1.5;
    context.stroke();

    context.strokeStyle = "#e7b866";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(-10, 21);
    context.lineTo(-14, 29);
    context.moveTo(10, 21);
    context.lineTo(13, 28);
    context.stroke();
    context.fillStyle = "#f2c976";
    context.beginPath();
    context.arc(-14, 30, 2.5, 0, Math.PI * 2);
    context.arc(13, 29, 2.5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#e56d56";
    context.beginPath();
    context.moveTo(-8, 14);
    context.lineTo(8, 14);
    context.lineTo(5, 20);
    context.lineTo(-4, 18);
    context.closePath();
    context.fill();

    context.fillStyle = "#d99b69";
    context.beginPath();
    context.arc(0, 9, 10, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#49362e";
    context.beginPath();
    context.arc(0, 6, 10, Math.PI, Math.PI * 2);
    context.quadraticCurveTo(10, 10, 7, 13);
    context.lineTo(5, 8);
    context.lineTo(-6, 10);
    context.closePath();
    context.fill();

    context.fillStyle = "#fff2d6";
    context.beginPath();
    context.arc(4, 10, 2.1, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#25332d";
    context.beginPath();
    context.arc(4.7, 10, 1, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#8b5a49";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(4, 15);
    context.lineTo(7, 14);
    context.stroke();

    context.restore();
  }

  function render() {
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (state.mode === "menu") {
      renderMenu(ctx);
      return;
    }
    ctx.textAlign = "left";

    renderEnvironment(ctx);
    for (const platform of platforms) {
      ctx.fillStyle = platform.color;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.fillStyle = "rgba(190,255,182,.38)";
      ctx.fillRect(platform.x, platform.y, platform.width, 3);
    }

    for (const tile of unstableTiles) {
      if (tile.state === "collapsed") continue;
      ctx.save();
      ctx.translate(tile.shake || 0, 0);
      ctx.fillStyle = tile.state === "cracking" ? (Math.round(tile.timer * 10) % 2 ? "#f7c948" : "#b86b45") : "#4f7e55";
      ctx.fillRect(tile.x, tile.y, tile.width, tile.height);
      ctx.strokeStyle = "#d2e7a8";
      ctx.strokeRect(tile.x, tile.y, tile.width, tile.height);
      if (tile.state === "cracking") {
        ctx.fillStyle = "#fff";
        ctx.font = "700 13px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(tile.timer.toFixed(1), tile.x + tile.width / 2, tile.y - 8);
      }
      ctx.restore();
    }

    for (const predator of predators) {
      ctx.save();
      ctx.globalAlpha = 0.12 + predator.visibility * 0.72;
      ctx.translate(predator.x + 17, predator.y);
      ctx.fillStyle = "#153b2a";
      ctx.beginPath();
      ctx.ellipse(0, 25, 22, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = Math.max(0.35, predator.visibility);
      ctx.fillStyle = predator.state === "HUNTING" ? "#ff6b5e" : "#ffda6a";
      ctx.beginPath();
      ctx.arc(-7, 0, 3.5, 0, Math.PI * 2);
      ctx.arc(7, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    renderPlayer(ctx);

    ctx.save();
    ctx.translate(cargo.x + cargo.width / 2, cargo.y + cargo.height / 2);
    ctx.rotate(cargo.angle);
    ctx.fillStyle = "#d65d4d";
    ctx.fillRect(-cargo.width / 2, -cargo.height / 2, cargo.width, cargo.height);
    ctx.strokeStyle = "#ffe5a6";
    ctx.lineWidth = 4;
    ctx.strokeRect(-cargo.width / 2 + 5, -cargo.height / 2 + 5, cargo.width - 10, cargo.height - 10);
    ctx.restore();

    ctx.fillStyle = "rgba(17,63,42,.92)";
    ctx.fillRect(destination.x, destination.y, destination.width, destination.height);

    ctx.fillStyle = "rgba(5,24,17,.88)";
    roundedRect(ctx, 20, 620, 480, 80, 10);
    ctx.fill();
    ctx.strokeStyle = "#82e8b4";
    ctx.stroke();
    ctx.fillStyle = "#efffdc";
    ctx.font = "700 14px system-ui";
    ctx.fillText(`OBJECTIVE: Deliver cargo to the Level ${state.level} destination`, 36, 644, 448);
    ctx.fillStyle = cargo.failed ? "#ff7b70" : cargo.stability < 0.45 ? "#ffd166" : "#86efac";
    ctx.fillRect(36, 657, 210 * cargo.stability, 9);
    ctx.strokeStyle = "#bcebcf";
    ctx.strokeRect(36, 657, 210, 9);
    ctx.fillStyle = "#dfffc8";
    ctx.font = "700 12px system-ui";
    ctx.fillText(`CARGO ${Math.round(cargo.stability * 100)}%`, 260, 681);
    ctx.fillText(`NODE ${inclinometer.active + 1}`, 370, 681);

    ctx.fillStyle = "rgba(5,24,17,.88)";
    roundedRect(ctx, 1010, 38, 230, 115, 14);
    ctx.fill();
    ctx.strokeStyle = "#82e8b4";
    ctx.stroke();
    ctx.fillStyle = "#eaffdf";
    ctx.font = "700 15px system-ui";
    ctx.fillText("PIGMENT INCLINOMETER", 1028, 63, 194);
    inclinometer.states.forEach((value, index) => {
      const x = 1035 + index * 50;
      ctx.fillStyle = index === inclinometer.active ? "#ffffff" : "#7da38e";
      ctx.fillRect(x - 10, 77, 20, 20);
      ctx.fillStyle = ["#44d7ff", "#ff62bd", "#ffd166", "#b7a0ff"][index];
      ctx.beginPath();
      ctx.arc(x, 87 + (value - 1) * 18, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    for (const particle of particles) {
      ctx.globalAlpha = Math.min(1, particle.life);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;

    if (state.paused) {
      ctx.fillStyle = "rgba(4,16,10,.72)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = "#efffdc";
      ctx.font = "800 52px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", WIDTH / 2, 360);
    }
    if (state.complete) {
      ctx.fillStyle = "#fff5bd";
      ctx.font = "700 16px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(`LEVEL ${state.level} COMPLETE`, destination.x + destination.width / 2, destination.y - 10);
      ctx.fillStyle = "rgba(5,24,17,.94)";
      ctx.fillRect(390, 270, 500, 170);
      ctx.strokeStyle = "#86efac";
      ctx.strokeRect(390, 270, 500, 170);
      ctx.fillStyle = "#efffdc";
      ctx.font = "800 36px system-ui";
      ctx.fillText(`LEVEL ${state.level} COMPLETE`, WIDTH / 2, 330);
      ctx.font = "600 18px system-ui";
      ctx.fillStyle = "#bcebcf";
      if (state.level === 1) {
        ctx.fillText("Press 2 to enter Eyes in the Vines", WIDTH / 2, 375);
        ctx.fillText("Press Enter to return to the menu", WIDTH / 2, 405);
      } else {
        ctx.fillText("Press R to restart", WIDTH / 2, 375);
      }
    }
    if (state.failed) {
      ctx.fillStyle = "rgba(28,8,8,.82)";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = "#ffe0dc";
      ctx.font = "800 52px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("MISSION FAILED", WIDTH / 2, 330);
      ctx.font = "600 20px system-ui";
      ctx.fillText(state.failureText, WIDTH / 2, 370);
      ctx.fillStyle = "#ffd166";
      ctx.fillText("Press R to restart", WIDTH / 2, 410);
    }
  }

  function frame(now) {
    const dt = Math.min((now - previous) / 1000, 0.033);
    previous = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  resetLevel(1);
  state.mode = "menu";
  requestAnimationFrame(frame);
})();
