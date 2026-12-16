"use strict";
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.StarforgeCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const WORLD = Object.freeze({ width: 2400, height: 1600 });
  const DIFFICULTY = Object.freeze({
    rookie: { guardianSpeed: 92, chaseRadius: 260, timeLimit: 360, scoreMultiplier: 1 },
    pro: { guardianSpeed: 118, chaseRadius: 320, timeLimit: 300, scoreMultiplier: 1.5 },
    legend: { guardianSpeed: 142, chaseRadius: 390, timeLimit: 240, scoreMultiplier: 2 }
  });
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function seededRandom(seed) {
    let value = (Number(seed) >>> 0) || 1;
    return function () {
      value ^= value << 13; value ^= value >>> 17; value ^= value << 5;
      return ((value >>> 0) % 100000) / 100000;
    };
  }
  function createGame(options) {
    const opts = options || {};
    const difficulty = DIFFICULTY[opts.difficulty] ? opts.difficulty : "pro";
    const settings = DIFFICULTY[difficulty];
    const random = seededRandom(opts.seed || 20261216);
    const shardBases = [[360,300],[720,520],[1050,280],[1390,610],[1720,340],[2050,560],[420,980],[790,1240],[1120,930],[1480,1260],[1840,980],[2160,1280]];
    const shards = shardBases.map(([x,y], index) => ({ id:index, x:x + Math.round((random()-.5)*70), y:y + Math.round((random()-.5)*70), radius:18, collected:false }));
    const switches = [
      { id:0, x:620, y:760, radius:34, active:false, label:"Dawn switch" },
      { id:1, x:1240, y:760, radius:34, active:false, label:"Tide switch" },
      { id:2, x:1880, y:760, radius:34, active:false, label:"Ember switch" }
    ];
    const guardians = [
      { id:0, x:900, y:430, homeX:900, homeY:430, radius:30, angle:0, mode:"patrol" },
      { id:1, x:1580, y:1080, homeX:1580, homeY:1080, radius:30, angle:2, mode:"patrol" },
      { id:2, x:2050, y:820, homeX:2050, homeY:820, radius:34, angle:4, mode:"patrol" }
    ];
    return {
      version:1, status:"ready", difficulty, seed:opts.seed || 20261216,
      timeLeft:settings.timeLimit, elapsed:0, score:0, combo:1, comboTimer:0,
      player:{ x:180, y:800, radius:26, health:3, invulnerable:0, dashCooldown:0, dashTime:0, facing:1 },
      shards, switches, guardians,
      portal:{ x:2240, y:800, radius:52, open:false },
      message:"Collect 12 star shards and wake 3 switches."
    };
  }
  function normalizeInput(input) {
    const safe = input || {};
    let x = clamp(Number(safe.x) || 0, -1, 1);
    let y = clamp(Number(safe.y) || 0, -1, 1);
    const length = Math.hypot(x,y);
    if (length > 1) { x /= length; y /= length; }
    return { x, y, dash:Boolean(safe.dash), interact:Boolean(safe.interact) };
  }
  function step(state, rawInput, rawDt) {
    if (!state || state.status === "won" || state.status === "lost") return state;
    const dt = clamp(Number(rawDt) || 0, 0, 0.05);
    if (dt === 0) return state;
    if (state.status === "ready") state.status = "playing";
    const input = normalizeInput(rawInput);
    const settings = DIFFICULTY[state.difficulty];
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer === 0) state.combo = 1;
    const player = state.player;
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.dashTime = Math.max(0, player.dashTime - dt);
    if (input.dash && player.dashCooldown === 0 && (input.x || input.y)) {
      player.dashTime = 0.18; player.dashCooldown = 1.4;
    }
    const speed = player.dashTime > 0 ? 620 : 285;
    player.x = clamp(player.x + input.x * speed * dt, player.radius, WORLD.width - player.radius);
    player.y = clamp(player.y + input.y * speed * dt, player.radius, WORLD.height - player.radius);
    if (input.x) player.facing = input.x > 0 ? 1 : -1;

    for (const shard of state.shards) {
      if (!shard.collected && distance(player, shard) <= player.radius + shard.radius) {
        shard.collected = true;
        state.score += Math.round(100 * state.combo * settings.scoreMultiplier);
        state.combo = Math.min(5, state.combo + 0.5);
        state.comboTimer = 6;
        state.message = "Star shard secured. Combo rising.";
      }
    }
    for (const item of state.switches) {
      if (!item.active && distance(player, item) <= player.radius + item.radius + 12 && input.interact) {
        item.active = true;
        state.score += Math.round(250 * settings.scoreMultiplier);
        state.message = item.label + " awakened.";
      }
    }
    for (const guardian of state.guardians) {
      const gap = distance(player, guardian);
      guardian.mode = gap <= settings.chaseRadius ? "chase" : "patrol";
      let targetX, targetY;
      if (guardian.mode === "chase") { targetX = player.x; targetY = player.y; }
      else {
        guardian.angle += dt * 0.55;
        targetX = guardian.homeX + Math.cos(guardian.angle) * 190;
        targetY = guardian.homeY + Math.sin(guardian.angle * 1.3) * 130;
      }
      const dx = targetX - guardian.x, dy = targetY - guardian.y;
      const length = Math.hypot(dx,dy) || 1;
      const move = Math.min(length, settings.guardianSpeed * dt);
      guardian.x = clamp(guardian.x + dx / length * move, guardian.radius, WORLD.width - guardian.radius);
      guardian.y = clamp(guardian.y + dy / length * move, guardian.radius, WORLD.height - guardian.radius);
      if (distance(player, guardian) <= player.radius + guardian.radius && player.invulnerable === 0) {
        player.health -= 1;
        player.invulnerable = 1.6;
        state.combo = 1; state.comboTimer = 0;
        state.message = "Guardian hit. Health remaining " + Math.max(0, player.health) + ".";
        const pushX = (player.x - guardian.x) || 1, pushY = (player.y - guardian.y) || 0;
        const pushLength = Math.hypot(pushX,pushY) || 1;
        player.x = clamp(player.x + pushX / pushLength * 95, player.radius, WORLD.width - player.radius);
        player.y = clamp(player.y + pushY / pushLength * 95, player.radius, WORLD.height - player.radius);
      }
    }
    const shardsDone = state.shards.every(shard => shard.collected);
    const switchesDone = state.switches.every(item => item.active);
    state.portal.open = shardsDone && switchesDone;
    if (player.health > 0 && state.portal.open && distance(player, state.portal) <= player.radius + state.portal.radius) {
      state.status = "won";
      state.score += Math.round(state.timeLeft * 5 * settings.scoreMultiplier) + player.health * 300;
      state.message = "Chapter Zero complete. The Starforge is lit.";
    } else if (player.health <= 0) {
      state.status = "lost"; state.message = "The guardians dimmed your light. Try another route.";
    } else if (state.timeLeft <= 0) {
      state.status = "lost"; state.message = "The dawn window closed. Try another route.";
    }
    return state;
  }
  function progress(state) {
    return {
      shards: state.shards.filter(item => item.collected).length,
      switches: state.switches.filter(item => item.active).length,
      portalOpen: Boolean(state.portal.open)
    };
  }
  function checksum(text) {
    let hash = 2166136261;
    for (let i=0;i<text.length;i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
    return (hash >>> 0).toString(16).padStart(8,"0");
  }
  function encodeBest(best) {
    const clean = {
      score: clamp(Math.floor(Number(best && best.score) || 0), 0, 1000000),
      time: clamp(Math.floor(Number(best && best.time) || 0), 0, 3600),
      difficulty: DIFFICULTY[best && best.difficulty] ? best.difficulty : "pro"
    };
    const body = JSON.stringify(clean);
    return JSON.stringify({ body, check: checksum(body) });
  }
  function decodeBest(raw) {
    try {
      if (!raw || String(raw).length > 500) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || checksum(String(parsed.body || "")) !== parsed.check) return null;
      const clean = JSON.parse(parsed.body);
      if (!Number.isFinite(clean.score) || !Number.isFinite(clean.time) || !DIFFICULTY[clean.difficulty]) return null;
      return { score:clamp(Math.floor(clean.score),0,1000000), time:clamp(Math.floor(clean.time),0,3600), difficulty:clean.difficulty };
    } catch { return null; }
  }
  return { WORLD, DIFFICULTY, createGame, normalizeInput, step, progress, checksum, encodeBest, decodeBest };
});
