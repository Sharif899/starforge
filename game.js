"use strict";
(function () {
  const core = window.StarforgeCore;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const els = {};
  ["health","shards","switches","time","score","best","message","overlay","overlayTitle","overlayText","start","restart","pause","sound","difficulty","stick","knob","dash","action"].forEach(id => els[id] = document.getElementById(id));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let state = core.createGame({ difficulty: els.difficulty.value });
  let running = false;
  let paused = false;
  let soundOn = false;
  let last = performance.now();
  let audio = null;
  const keys = new Set();
  const touch = { x:0, y:0, dash:false, interact:false };

  function best() { return core.decodeBest(localStorage.getItem("starforgeBest")); }
  function showBest() {
    const value = best();
    els.best.textContent = value ? value.score.toLocaleString() : "None yet";
  }
  function beep(frequency, duration) {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.05, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(); oscillator.stop(audio.currentTime + duration);
    } catch { soundOn = false; els.sound.textContent = "Sound on"; els.sound.setAttribute("aria-pressed", "false"); }
  }
  function reset() {
    state = core.createGame({ difficulty: els.difficulty.value });
    running = false; paused = false;
    els.pause.textContent = "Pause";
    els.overlay.classList.remove("hidden");
    els.overlayTitle.textContent = "The forge has gone dark";
    els.overlayText.textContent = "Collect 12 star shards, wake 3 switches with E or the action button, then enter the portal. Guardians chase when you come close. Dash to escape.";
    els.start.textContent = "Start Chapter Zero";
    updateHud(); draw();
  }
  function start() {
    if (state.status === "won" || state.status === "lost") state = core.createGame({ difficulty: els.difficulty.value });
    running = true; paused = false;
    els.overlay.classList.add("hidden");
    last = performance.now();
    beep(660, 0.12);
  }
  function finishIfNeeded(previousStatus) {
    if (previousStatus === state.status) return;
    if (state.status === "won") {
      const current = best();
      if (!current || state.score > current.score) {
        localStorage.setItem("starforgeBest", core.encodeBest({ score:state.score, time:state.elapsed, difficulty:state.difficulty }));
      }
      showBest(); beep(880, 0.35);
      els.overlayTitle.textContent = "Chapter Zero complete";
      els.overlayText.textContent = "The Starforge is lit. Final score " + state.score.toLocaleString() + ". Play again on a harder difficulty or chase a cleaner route.";
      els.start.textContent = "Play again";
      els.overlay.classList.remove("hidden"); running = false;
    }
    if (state.status === "lost") {
      beep(180, 0.35);
      els.overlayTitle.textContent = "The light faded";
      els.overlayText.textContent = state.message + " Score " + state.score.toLocaleString() + ".";
      els.start.textContent = "Try again";
      els.overlay.classList.remove("hidden"); running = false;
    }
  }
  function input() {
    let x = touch.x, y = touch.y;
    if (keys.has("arrowleft") || keys.has("a")) x -= 1;
    if (keys.has("arrowright") || keys.has("d")) x += 1;
    if (keys.has("arrowup") || keys.has("w")) y -= 1;
    if (keys.has("arrowdown") || keys.has("s")) y += 1;
    return { x, y, dash: touch.dash || keys.has("shift") || keys.has(" "), interact: touch.interact || keys.has("e") };
  }
  function formatTime(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    return Math.floor(total / 60) + ":" + String(total % 60).padStart(2,"0");
  }
  function updateHud() {
    const progress = core.progress(state);
    els.health.textContent = "♥".repeat(Math.max(0,state.player.health)) || "0";
    els.shards.textContent = progress.shards + " of 12";
    els.switches.textContent = progress.switches + " of 3";
    els.time.textContent = formatTime(state.timeLeft);
    els.score.textContent = state.score.toLocaleString();
    els.message.textContent = state.portal.open ? "Portal open. Reach the glowing gate on the right." : state.message;
  }
  function camera() {
    return {
      x: Math.max(0, Math.min(core.WORLD.width - canvas.width, state.player.x - canvas.width / 2)),
      y: Math.max(0, Math.min(core.WORLD.height - canvas.height, state.player.y - canvas.height / 2))
    };
  }
  function island(x,y,w,h,color,cam) {
    ctx.save(); ctx.translate(x-cam.x,y-cam.y);
    ctx.fillStyle = "rgba(23,32,51,.18)"; ctx.beginPath(); ctx.ellipse(0,h*.42,w*.52,h*.22,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-w*.12,-h*.12,w*.32,h*.24,-.2,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  function draw() {
    const cam = camera();
    const sky = ctx.createLinearGradient(0,0,0,canvas.height);
    sky.addColorStop(0,"#8fd3e8"); sky.addColorStop(.55,"#cdeeda"); sky.addColorStop(1,"#fff0c9");
    ctx.fillStyle = sky; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for (let i=0;i<70;i++) {
      const x = ((i*173 - cam.x*.25) % (canvas.width+80) + canvas.width+80) % (canvas.width+80) - 40;
      const y = (i*97) % canvas.height;
      ctx.beginPath(); ctx.arc(x,y,i%5===0?3:1.6,0,Math.PI*2); ctx.fill();
    }
    const islands = [[360,420,620,300,"#63b995"],[1050,430,680,320,"#55a7a0"],[1760,430,680,320,"#d99a68"],[560,1120,720,330,"#7abf7a"],[1320,1120,720,330,"#5aa9c7"],[2050,1120,620,330,"#c97b84"],[1200,800,900,300,"#8cc7a1"]];
    islands.forEach(item => island(item[0],item[1],item[2],item[3],item[4],cam));
    ctx.save(); ctx.translate(-cam.x,-cam.y);
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 16; ctx.setLineDash([4,28]);
    ctx.beginPath(); ctx.moveTo(180,800); ctx.bezierCurveTo(800,620,1600,980,2240,800); ctx.stroke(); ctx.setLineDash([]);
    for (const item of state.switches) {
      ctx.fillStyle = item.active ? "#f4b942" : "#68738c";
      ctx.beginPath(); ctx.arc(item.x,item.y,item.radius,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = "white"; ctx.font = "bold 28px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(item.active ? "✓" : "E", item.x, item.y);
      ctx.font = "700 17px system-ui"; ctx.fillStyle = "#172033"; ctx.fillText(item.label,item.x,item.y+54);
    }
    for (const shard of state.shards) {
      if (shard.collected) continue;
      const pulse = reducedMotion ? 0 : Math.sin(performance.now()/240 + shard.id) * 3;
      ctx.save(); ctx.translate(shard.x,shard.y+pulse); ctx.rotate(Math.PI/4);
      ctx.fillStyle = "#ffd166"; ctx.shadowColor = "#f4b942"; ctx.shadowBlur = 22;
      ctx.fillRect(-14,-14,28,28); ctx.restore();
    }
    ctx.save(); ctx.translate(state.portal.x,state.portal.y);
    ctx.strokeStyle = state.portal.open ? "#ff6b4a" : "#68738c"; ctx.lineWidth = 14;
    ctx.shadowColor = state.portal.open ? "#ff6b4a" : "transparent"; ctx.shadowBlur = 28;
    ctx.beginPath(); ctx.arc(0,0,state.portal.radius,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle = "#172033"; ctx.font = "800 20px system-ui"; ctx.textAlign = "center";
    ctx.fillText(state.portal.open ? "ENTER" : "PORTAL",0,82); ctx.restore();
    for (const guardian of state.guardians) {
      ctx.save(); ctx.translate(guardian.x,guardian.y);
      ctx.fillStyle = guardian.mode === "chase" ? "#8e2f4f" : "#4b3b63";
      ctx.beginPath(); ctx.arc(0,0,guardian.radius,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(-10,-6,5,0,Math.PI*2); ctx.arc(10,-6,5,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20,-24); ctx.lineTo(-34,-46); ctx.moveTo(20,-24); ctx.lineTo(34,-46); ctx.stroke();
      ctx.restore();
    }
    const p = state.player;
    ctx.save(); ctx.translate(p.x,p.y);
    if (p.invulnerable > 0 && Math.floor(performance.now()/120)%2===0) ctx.globalAlpha = .45;
    ctx.fillStyle = "#087f7a"; ctx.beginPath(); ctx.arc(0,0,p.radius,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#ffcf9f"; ctx.beginPath(); ctx.arc(0,-8,15,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#172033"; ctx.beginPath(); ctx.arc(p.facing*5,-10,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#ff6b4a"; ctx.beginPath(); ctx.moveTo(-p.facing*18,4); ctx.lineTo(-p.facing*48,16); ctx.lineTo(-p.facing*16,22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p.facing*18,8); ctx.lineTo(p.facing*38,-18); ctx.stroke();
    ctx.restore(); ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.strokeStyle = "#e7ddcb";
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(canvas.width-196,18,178,112,16); else ctx.rect(canvas.width-196,18,178,112); ctx.fill(); ctx.stroke();
    const sx = 178/core.WORLD.width, sy = 112/core.WORLD.height;
    ctx.fillStyle = "#087f7a"; ctx.beginPath(); ctx.arc(canvas.width-196+p.x*sx,18+p.y*sy,5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#f4b942";
    state.shards.filter(item=>!item.collected).forEach(item=>{ctx.beginPath();ctx.arc(canvas.width-196+item.x*sx,18+item.y*sy,3,0,Math.PI*2);ctx.fill();});
    ctx.fillStyle = state.portal.open ? "#ff6b4a" : "#68738c";
    ctx.beginPath(); ctx.arc(canvas.width-196+state.portal.x*sx,18+state.portal.y*sy,6,0,Math.PI*2); ctx.fill();
  }
  function frame(now) {
    const dt = Math.min(.05,(now-last)/1000); last = now;
    if (running && !paused) {
      const beforeScore = state.score;
      const beforeStatus = state.status;
      core.step(state,input(),dt);
      if (state.score > beforeScore) beep(740,.08);
      finishIfNeeded(beforeStatus);
      updateHud();
    }
    draw();
    requestAnimationFrame(frame);
  }
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (["arrowleft","arrowright","arrowup","arrowdown"," "].includes(key)) event.preventDefault();
    keys.add(key);
    if (key === "p") togglePause();
  });
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  function togglePause() {
    if (!running) return;
    paused = !paused;
    els.pause.textContent = paused ? "Resume" : "Pause";
    els.message.textContent = paused ? "Paused." : state.message;
  }
  els.start.addEventListener("click", start);
  els.restart.addEventListener("click", reset);
  els.pause.addEventListener("click", togglePause);
  els.difficulty.addEventListener("change", reset);
  els.sound.addEventListener("click", () => {
    soundOn = !soundOn;
    els.sound.textContent = soundOn ? "Sound off" : "Sound on";
    els.sound.setAttribute("aria-pressed", String(soundOn));
    if (soundOn) beep(660,.1);
  });
  function bindHold(element, property) {
    const on = event => { event.preventDefault(); touch[property] = true; };
    const off = event => { event.preventDefault(); touch[property] = false; };
    element.addEventListener("pointerdown",on); element.addEventListener("pointerup",off);
    element.addEventListener("pointercancel",off); element.addEventListener("pointerleave",off);
  }
  bindHold(els.dash,"dash"); bindHold(els.action,"interact");
  let stickPointer = null;
  els.stick.addEventListener("pointerdown", event => { stickPointer = event.pointerId; els.stick.setPointerCapture(event.pointerId); moveStick(event); });
  els.stick.addEventListener("pointermove", event => { if (event.pointerId === stickPointer) moveStick(event); });
  function endStick(event) {
    if (event.pointerId !== stickPointer) return;
    stickPointer = null; touch.x = 0; touch.y = 0; els.knob.style.transform = "translate(0,0)";
  }
  els.stick.addEventListener("pointerup",endStick); els.stick.addEventListener("pointercancel",endStick); els.stick.addEventListener("lostpointercapture",endStick);
  function moveStick(event) {
    const rect = els.stick.getBoundingClientRect();
    let x = (event.clientX - rect.left - rect.width/2) / (rect.width/2);
    let y = (event.clientY - rect.top - rect.height/2) / (rect.height/2);
    const length = Math.hypot(x,y);
    if (length > 1) { x/=length; y/=length; }
    touch.x = x; touch.y = y;
    els.knob.style.transform = "translate(" + x*34 + "px," + y*34 + "px)";
  }
  showBest(); updateHud(); draw(); requestAnimationFrame(frame);
})();
