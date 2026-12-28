"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const core = require("../core.js");

test("creates a complete chapter", () => {
  const game = core.createGame();
  assert.equal(game.shards.length, 12);
  assert.equal(game.switches.length, 3);
  assert.equal(game.guardians.length, 3);
  assert.equal(game.player.health, 3);
});
test("difficulty changes time and guardian speed", () => {
  assert.ok(core.createGame({difficulty:"rookie"}).timeLeft > core.createGame({difficulty:"legend"}).timeLeft);
  assert.ok(core.DIFFICULTY.legend.guardianSpeed > core.DIFFICULTY.rookie.guardianSpeed);
});
test("invalid difficulty falls back safely", () => assert.equal(core.createGame({difficulty:"bad"}).difficulty, "pro"));
test("seeded shard layout is deterministic", () => assert.deepEqual(core.createGame({seed:7}).shards, core.createGame({seed:7}).shards));
test("input is clamped and normalised", () => {
  const input = core.normalizeInput({x:10,y:10,dash:1});
  assert.ok(Math.hypot(input.x,input.y) <= 1.000001);
  assert.equal(input.dash, true);
});
test("hostile input does not throw", () => assert.doesNotThrow(() => core.normalizeInput({x:"x",y:{}})));
test("player moves and stays in world", () => {
  const game = core.createGame();
  for (let i=0;i<200;i++) core.step(game,{x:-1,y:-1},.05);
  assert.ok(game.player.x >= game.player.radius);
  assert.ok(game.player.y >= game.player.radius);
});
test("dash increases travel distance", () => {
  const normal = core.createGame(); const dash = core.createGame();
  core.step(normal,{x:1},.05); core.step(dash,{x:1,dash:true},.05);
  assert.ok(dash.player.x > normal.player.x);
});
test("dash has a cooldown", () => {
  const game = core.createGame();
  core.step(game,{x:1,dash:true},.05);
  assert.ok(game.player.dashCooldown > 0);
});
test("collecting a shard scores and builds combo", () => {
  const game = core.createGame();
  game.player.x = game.shards[0].x; game.player.y = game.shards[0].y;
  core.step(game,{},.01);
  assert.equal(core.progress(game).shards,1);
  assert.ok(game.score > 0); assert.ok(game.combo > 1);
});
test("switch needs interact", () => {
  const game = core.createGame();
  game.player.x = game.switches[0].x; game.player.y = game.switches[0].y;
  core.step(game,{},.01); assert.equal(game.switches[0].active,false);
  core.step(game,{interact:true},.01); assert.equal(game.switches[0].active,true);
});
test("guardian chases nearby player", () => {
  const game = core.createGame();
  game.player.x = game.guardians[0].x + 100; game.player.y = game.guardians[0].y;
  const before = game.guardians[0].x;
  core.step(game,{},.05);
  assert.equal(game.guardians[0].mode,"chase");
  assert.ok(game.guardians[0].x > before);
});
test("guardian hit costs health and grants invulnerability", () => {
  const game = core.createGame();
  game.player.x = game.guardians[0].x; game.player.y = game.guardians[0].y;
  core.step(game,{},.01);
  assert.equal(game.player.health,2);
  assert.ok(game.player.invulnerable > 0);
});
test("portal stays closed until all objectives are complete", () => {
  const game = core.createGame();
  game.player.x = game.portal.x; game.player.y = game.portal.y;
  core.step(game,{},.01);
  assert.equal(game.portal.open,false); assert.notEqual(game.status,"won");
});
test("complete objectives and portal wins", () => {
  const game = core.createGame();
  game.shards.forEach(item=>item.collected=true);
  game.switches.forEach(item=>item.active=true);
  game.player.x = game.portal.x; game.player.y = game.portal.y;
  core.step(game,{},.01);
  assert.equal(game.status,"won"); assert.ok(game.score > 0);
});
test("zero health loses", () => {
  const game = core.createGame(); game.player.health = 1;
  game.player.x = game.guardians[0].x; game.player.y = game.guardians[0].y;
  core.step(game,{},.01); assert.equal(game.status,"lost");
});
test("timer expiry loses", () => {
  const game = core.createGame(); game.timeLeft = .01;
  core.step(game,{},.02); assert.equal(game.status,"lost");
});
test("finished game does not keep changing", () => {
  const game = core.createGame(); game.status = "won"; const x = game.player.x;
  core.step(game,{x:1},.05); assert.equal(game.player.x,x);
});
test("large frame time is capped", () => {
  const game = core.createGame(); const before = game.timeLeft;
  core.step(game,{},10); assert.ok(before - game.timeLeft <= .050001);
});
test("best score round trips with checksum", () => {
  const encoded = core.encodeBest({score:1234,time:180,difficulty:"legend"});
  assert.deepEqual(core.decodeBest(encoded),{score:1234,time:180,difficulty:"legend"});
});
test("tampered best score is rejected", () => {
  const encoded = core.encodeBest({score:1234,time:180,difficulty:"pro"}).replace("1234","9999");
  assert.equal(core.decodeBest(encoded),null);
});
test("oversized saved data is rejected", () => assert.equal(core.decodeBest("x".repeat(501)),null));
test("progress counts objectives", () => {
  const game = core.createGame();
  game.shards[0].collected = true; game.switches[0].active = true;
  assert.deepEqual(core.progress(game),{shards:1,switches:1,portalOpen:false});
});

test("lethal hit at open portal does not win", () => {
  const game = core.createGame();
  game.shards.forEach(item=>item.collected=true);
  game.switches.forEach(item=>item.active=true);
  game.player.health = 1;
  game.player.x = game.portal.x; game.player.y = game.portal.y;
  game.guardians[0].x = game.portal.x; game.guardians[0].y = game.portal.y;
  core.step(game,{},.01);
  assert.equal(game.status,"lost");
});
test("guardian collision is checked after movement", () => {
  const game = core.createGame();
  const guardian = game.guardians[0];
  game.player.x = guardian.x + guardian.radius + game.player.radius + 2;
  game.player.y = guardian.y;
  core.step(game,{},.05);
  assert.equal(game.player.health,2);
});

// Pause belongs to the browser loop. Run it with a manual clock and no display.
function movingGame() {
  const window = new EventTarget();
  const elements = {};
  const ctx = {
    createLinearGradient: () => ({addColorStop() {}}),
    save() {}, restore() {}, translate() {}, rotate() {}, setLineDash() {},
    beginPath() {}, moveTo() {}, bezierCurveTo() {}, lineTo() {}, closePath() {},
    arc() {}, ellipse() {}, rect() {}, fill() {}, stroke() {}, fillRect() {}, fillText() {}
  };
  elements.game = {width:1280, height:720, getContext:() => ctx};
  elements.overlay = {classList:{add() {}}};
  let state, frame, now = 0;
  window.matchMedia = () => ({matches:false});
  window.StarforgeCore = {
    ...core,
    createGame(options) {
      state = core.createGame(options);
      return state;
    }
  };
  runInNewContext(readFileSync(require.resolve("../game.js"), "utf8"), {
    window,
    document:{getElementById: id => elements[id] ??= new EventTarget()},
    localStorage:{getItem:() => null},
    performance:{now:() => now},
    requestAnimationFrame(callback) { frame = callback; }
  });
  const click = id => elements[id].dispatchEvent(new Event("click"));
  const keyDown = key => window.dispatchEvent(Object.assign(new Event("keydown"), {key}));
  click("start");
  keyDown("ArrowRight");
  return {
    get state() { return state; },
    click, keyDown,
    tick() { now += 20; frame(now); }
  };
}

test("P freezes time and player movement with a direction held", () => {
  const game = movingGame();
  const initial = structuredClone(game.state);
  game.tick();
  assert.equal(game.state.status, "playing");
  assert.ok(game.state.elapsed > initial.elapsed);
  assert.ok(game.state.timeLeft < initial.timeLeft);
  assert.ok(game.state.player.x > initial.player.x);

  const before = structuredClone(game.state);
  game.keyDown("p");
  game.tick();
  game.tick();
  assert.deepEqual(game.state, before);
});
test("the pause button resumes on the next uninterrupted step", () => {
  const game = movingGame();
  const uninterrupted = movingGame();
  game.tick();
  uninterrupted.tick();
  game.click("pause");
  game.tick();
  assert.deepEqual(game.state, uninterrupted.state);

  const before = structuredClone(game.state);
  game.click("pause");
  game.tick();
  uninterrupted.tick();
  assert.ok(game.state.elapsed > before.elapsed);
  assert.ok(game.state.timeLeft < before.timeLeft);
  assert.ok(game.state.player.x > before.player.x);
  assert.deepEqual(game.state, uninterrupted.state);
});
