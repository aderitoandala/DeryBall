const CLUBS = [
  { name: "Black Bulls", short: "ABB", color: "#000000", text: "#ffffff" },
  { name: "Costa do Sol", short: "CDS", color: "#e6c02b", text: "#1a2619" },
  { name: "Ferroviário de Maputo", short: "CFM", color: "#0b532c", text: "#ffffff" },
  { name: "Ferroviário da Beira", short: "CFB", color: "#2adf1a8c", text: "#1a2619" },
  { name: "Ferroviário de Nampula", short: "CFN", color: "#324b308c", text: "#ffffff" },
  { name: "Ferroviário de Nacala", short: "FNA", color: "#a6e5c8", text: "#ffffff" },
  { name: "Ferroviário de Lichinga", short: "CFL", color: "#4c6950", text: "#1a2619" },
  { name: "UD Songo", short: "UDS", color: "#0a096e", text: "#ffffff" },
  { name: "Liga Desportiva de Sofala", short: "LDS", color: "#f00e0e", text: "#1a2619" },
  { name: "AD Vilankulo", short: "ADV", color: "#e98718", text: "#ffffff" },
  { name: "AD Pemba", short: "ADP", color: "#136fe7", text: "#ffffff" },
  { name: "Chingale de Tete", short: "CHT", color: "#584b05", text: "#172318" },
  { name: "Maxaquene", short: "MAX", color: "#c515b6", text: "#ffffff" },
  { name: "Baía de Pemba", short: "BPE", color: "#1b7092", text: "#172318" }
];

const $ = id => document.getElementById(id);

const setup = $("setup");
const gameScreen = $("game");
const resultScreen = $("resultScreen");
const homeSelect = $("homeTeam");
const awaySelect = $("awayTeam");
const pitch = document.querySelector(".pitch");
const ball = $("ball");
const gloveTarget = $("gloveTarget");
const keeper = $("keeper");
const shooter = $("shooter");
const aimLine = $("aimLine");
const feedback = $("feedback");
const actionBtn = $("actionBtn");
const startBtn = $("startBtn");
const muteBtn = $("muteBtn");
const restartBtn = $("restartBtn");
const playAgainBtn = $("playAgainBtn");
const installBtn = $("installBtn");
const installHelp = $("installHelp");
const menuMusic = $("menuMusic");
const resultMusic = $("resultMusic");

/* ===================== SISTEMA DE SOM ===================== */

let audioCtx = null;
let masterGain = null;
let isMuted = false;
let hasUserGesture = false;
let currentMusic = null;
let deferredInstallPrompt = null;
const musicTracks = [menuMusic, resultMusic];

function isInstalledApp() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
}

function isAppleMobileDevice() {
  return /iPhone|iPad|iPod/.test(window.navigator.userAgent) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
}

function hideInstallButton() {
  installBtn.classList.add("hidden");
  installHelp.classList.add("hidden");
}

function setupInstallButton() {
  if (isInstalledApp()) return;

  installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      installHelp.classList.toggle("hidden");
      return;
    }

    const installPrompt = deferredInstallPrompt;
    deferredInstallPrompt = null;

    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      hideInstallButton();
    } catch (error) {
      console.error("Não foi possível iniciar a instalação:", error);
      installHelp.textContent = "Não foi possível abrir a instalação. Tenta pelo menu do navegador.";
      installHelp.classList.remove("hidden");
    }
  });

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installBtn.textContent = "Instalar aplicação";
    installHelp.classList.add("hidden");
    installBtn.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    hideInstallButton();
  });

  if (isAppleMobileDevice()) {
    installBtn.textContent = "Adicionar ao ecrã principal";
    installHelp.textContent = "Toca em Partilhar no navegador e escolhe “Adicionar ao ecrã principal”.";
    installBtn.classList.remove("hidden");
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

  navigator.serviceWorker.register("./service-worker.js").catch(error => {
    console.error("Não foi possível registar o service worker:", error);
  });
}

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = isMuted ? 0 : 1;
    masterGain.connect(audioCtx.destination);
  }
  // Alguns browsers precisam que o contexto seja "resumido" após interação do utilizador
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playMusic(track) {
  if (currentMusic !== track) {
    if (currentMusic) {
      currentMusic.pause();
      currentMusic.currentTime = 0;
    }

    currentMusic = track;
    currentMusic.currentTime = 0;
  }

  track.muted = !hasUserGesture || isMuted;
  track.volume = 0.25;

  if (isMuted) return;

  const playback = track.play();
  if (playback) {
    playback.catch(error => {
      if (error.name !== "NotAllowedError") {
        console.error("Não foi possível reproduzir a música:", error);
      }
    });
  }
}

function stopMusic() {
  musicTracks.forEach(track => {
    track.pause();
    track.currentTime = 0;
  });
  currentMusic = null;
}

function prepareMusic() {
  musicTracks.forEach(track => {
    track.preload = "auto";
    track.load();
  });
}

function toggleMute() {
  isMuted = !isMuted;

  musicTracks.forEach(track => {
    track.muted = isMuted;
  });

  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(
      isMuted ? 0 : 1,
      audioCtx.currentTime,
      0.02
    );
  }

  muteBtn.textContent = isMuted ? "🔇" : "🔊";
  muteBtn.setAttribute("aria-label", isMuted ? "Ativar som" : "Silenciar som");
  muteBtn.setAttribute("aria-pressed", String(isMuted));
}

// Função base para criar um som com oscilador
function playTone({ frequency = 440, type = "sine", duration = 0.2, volume = 0.3, decay = 0.15, delay = 0 }) {
  if (!audioCtx || !masterGain) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.value = frequency;

  gain.gain.setValueAtTime(0, audioCtx.currentTime + delay);
  gain.gain.linearRampToValueAtTime(volume, audioCtx.currentTime + delay + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration + 0.05);
}

// Ruído branco curto (para impacto / remate)
function playNoise({ duration = 0.15, volume = 0.25, delay = 0 }) {
  if (!audioCtx || !masterGain) return;

  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize); // decai
  }

  const noise = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();

  noise.buffer = buffer;
  gain.gain.value = volume;

  noise.connect(gain);
  gain.connect(masterGain);

  noise.start(audioCtx.currentTime + delay);
}

/* Sons específicos do jogo */

function soundKick() {
  initAudio();
  playNoise({ duration: 0.12, volume: 0.28 });
  playTone({ frequency: 180, type: "triangle", duration: 0.18, volume: 0.22, delay: 0.02 });
  playTone({ frequency: 90, type: "sine", duration: 0.25, volume: 0.18, delay: 0.03 });
}

function soundGoal() {
  initAudio();
  // Acorde ascendente simples
  playTone({ frequency: 523, type: "sine", duration: 0.35, volume: 0.22 });      // C5
  playTone({ frequency: 659, type: "sine", duration: 0.4, volume: 0.2, delay: 0.08 }); // E5
  playTone({ frequency: 784, type: "sine", duration: 0.5, volume: 0.18, delay: 0.16 }); // G5
  playNoise({ duration: 0.2, volume: 0.12, delay: 0.05 });
}

function soundSave() {
  initAudio();
  playNoise({ duration: 0.18, volume: 0.3 });
  playTone({ frequency: 140, type: "triangle", duration: 0.22, volume: 0.2 });
  playTone({ frequency: 70, type: "sine", duration: 0.3, volume: 0.15, delay: 0.04 });
}

function soundPost() {
  initAudio();
  // Som metálico
  playTone({ frequency: 920, type: "square", duration: 0.08, volume: 0.18 });
  playTone({ frequency: 620, type: "square", duration: 0.12, volume: 0.14, delay: 0.05 });
  playTone({ frequency: 1100, type: "triangle", duration: 0.15, volume: 0.1, delay: 0.08 });
  playNoise({ duration: 0.1, volume: 0.15 });
}

function soundOver() {
  initAudio();
  playTone({ frequency: 480, type: "sine", duration: 0.25, volume: 0.15 });
  playTone({ frequency: 320, type: "sine", duration: 0.35, volume: 0.12, delay: 0.1 });
  playNoise({ duration: 0.2, volume: 0.1, delay: 0.05 });
}

let game = null;
let drag = null;
let busy = false;

const SHOT_ZONES = [
  "top-left", "top-center", "top-right",
  "middle-left", "middle-center", "middle-right",
  "bottom-left", "bottom-center", "bottom-right"
];

document.addEventListener("DOMContentLoaded", () => {
  populateTeams();
  prepareMusic();
  playMusic(menuMusic);
  setupInstallButton();
  registerServiceWorker();

  const unlockMenuAudio = () => {
    if (hasUserGesture) return;
    hasUserGesture = true;
    initAudio();
    musicTracks.forEach(track => {
      track.muted = isMuted;
    });
    if (currentMusic && !isMuted) {
      playMusic(currentMusic);
    }
  };

  homeSelect.addEventListener("change", updateBadges);
  awaySelect.addEventListener("change", updateBadges);

  startBtn.addEventListener("click", startGame);
  muteBtn.addEventListener("click", toggleMute);
  restartBtn.addEventListener("click", resetToSetup);
  playAgainBtn.addEventListener("click", resetToSetup);

  document.addEventListener("pointerdown", unlockMenuAudio, { once: true });

  actionBtn.addEventListener("click", () => {
    if (busy || !game || game.finished) return;
    if (game.turn === "home") {
      // Remate com potência média quando se usa o botão
      shootUser("middle-center", 0.65, 50, 10);
    } else {
      defendComputer();
    }
  });

  ball.addEventListener("pointerdown", e => startDrag(e, "ball"));
  gloveTarget.addEventListener("pointerdown", e => startDrag(e, "glove"));

  window.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
});

/* Preencher a lista de clubes */

function populateTeams() {
  CLUBS.forEach((club, index) => {
    homeSelect.add(new Option(club.name, index));
    awaySelect.add(new Option(club.name, index));
  });

  homeSelect.value = "1";
  awaySelect.value = "0";

  updateBadges();
}

function getClub(index) {
  return CLUBS[index];
}

function updateBadges() {
  const home = getClub(Number(homeSelect.value));
  const away = getClub(Number(awaySelect.value));

  setBadge("homeBadge", home);
  setBadge("homeMiniBadge", home);
  setBadge("awayBadge", away);
  setBadge("awayMiniBadge", away);
}

function setBadge(id, club) {
  const badge = $(id);
  badge.textContent = club.short;
  badge.style.background = club.color;
  badge.style.color = club.text;
}

/* Iniciar jogo */

function startGame() {
  if (homeSelect.value === awaySelect.value) {
    alert("Escolhe duas equipas diferentes.");
    return;
  }

  stopMusic();
  initAudio();

  game = {
    home: getClub(Number(homeSelect.value)),
    away: getClub(Number(awaySelect.value)),
    homeScore: 0,
    awayScore: 0,
    homeKicks: 0,
    awayKicks: 0,
    historyHome: [],
    historyAway: [],
    shotProfile: Object.fromEntries(SHOT_ZONES.map(zone => [zone, 0])),
    defenseProfile: Object.fromEntries(SHOT_ZONES.map(zone => [zone, 0])),
    phase: "regular",
    turn: "home",
    finished: false
  };

  setup.classList.add("hidden");
  resultScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  $("homeShortName").textContent = game.home.short;
  $("awayShortName").textContent = game.away.short;

  resetActors();
  render();
}

function resetToSetup() {
  busy = false;
  game = null;
  setup.classList.remove("hidden");
  gameScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  playMusic(menuMusic);
}

/* Preparar campo e jogadores para a próxima jogada */

function resetActors() {
  ball.classList.remove("kicking", "draggable");
  ball.style.left = "50%";
  ball.style.top = "73%";
  ball.style.transform = "translate(-50%, -50%) scale(1)";
  ball.style.transitionDuration = ""; // limpa duração personalizada

  keeper.classList.remove("diving");
  keeper.style.left = "50%";
  keeper.style.transform = "translateX(-50%)";
  keeper.style.transitionDuration = "";

  shooter.classList.remove("kicking");

  const colour = game.turn === "home"
    ? game.home.color
    : game.away.color;

  shooter.querySelector(".player-body").style.background = colour;

  shooter.querySelectorAll(".player-arm").forEach(arm => {
    arm.style.background = colour;
  });

  gloveTarget.style.left = "50%";
  gloveTarget.style.top = "13%";

  aimLine.classList.add("hidden");
  $("shotZones").classList.add("hidden");
  document.querySelectorAll(".shot-zones span").forEach(zone => zone.classList.remove("active"));
  feedback.classList.add("hidden");

  const net = document.querySelector(".net");
if (net) {
  net.classList.remove("react", "react-strong");
}
}

/* Actualizar o marcador e a instrução */

function render() {
  $("homeScore").textContent = game.homeScore;
  $("awayScore").textContent = game.awayScore;

  const nextKick = Math.max(game.homeKicks, game.awayKicks) + 1;

  $("roundLabel").textContent = game.phase === "sudden"
    ? `MORTE SÚBITA · ${nextKick}`
    : `PEN. ${Math.min(5, nextKick)} / 5`;

  $("turnPill").textContent =
    game.turn === "home" ? "A TUA VEZ" : "COMPUTADOR";

  $("instruction").textContent = game.turn === "home"
    ? "Arrasta a bola para o lado pretendido"
    : "Arrasta as luvas para defender";

  actionBtn.innerHTML = game.turn === "home"
    ? 'REMATAR <span>↗</span>'
    : 'DEFENDER <span>↗</span>';

  ball.classList.toggle("draggable", game.turn === "home" && !busy);
  gloveTarget.classList.toggle("hidden", game.turn === "home" || busy);
  $("shotZones").classList.toggle("hidden", game.turn !== "home" || busy);

  updateDots();
}

function updateDots() {
  const history = game.turn === "home"
    ? game.historyHome
    : game.historyAway;

  const total = game.phase === "regular"
    ? 5
    : Math.max(1, Math.max(game.homeKicks, game.awayKicks) + 1);

  const container = $("kickDots");
  container.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const dot = document.createElement("span");
    dot.className = "kick-dot";

    if (i < history.length) {
      dot.classList.add(history[i] ? "scored" : "missed");
      dot.textContent = history[i] ? "●" : "×";
    } else if (i === history.length) {
      dot.classList.add("current");
    }

    container.appendChild(dot);
  }
}

/* Controlar o arrastamento com rato ou toque */

function startDrag(event, type) {
  if (!game || game.finished || busy) return;

  if (type === "ball" && game.turn !== "home") return;
  if (type === "glove" && game.turn !== "away") return;

  event.preventDefault();

  drag = {
    type,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    ballStartX: 50,
    ballStartY: 73
  };

  try {
    event.currentTarget.setPointerCapture(event.pointerId);
  } catch (error) {
    // O movimento continua a ser acompanhado pela janela.
  }

  if (type === "ball") {
    aimLine.classList.remove("hidden");
  }

  moveDrag(event);
}

function moveDrag(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;

  const rect = pitch.getBoundingClientRect();

  const x = Math.max(
    0,
    Math.min(100, (event.clientX - rect.left) / rect.width * 100)
  );

  if (drag.type === "ball") {
    const y = Math.max(
      -8,
      Math.min(91, (event.clientY - rect.top) / rect.height * 100)
    );

    ball.style.left = `${x}%`;
    ball.style.top = `${y}%`;
    updateActiveShotZone(targetZone(x, y));

    const bounds = getGoalBounds();
    const targetX = Math.max(bounds.left, Math.min(bounds.right, x));
    const targetY = Math.max(bounds.top, Math.min(bounds.bottom, y));

    const px = x / 100 * rect.width;
    const py = y / 100 * rect.height;
    const tx = targetX / 100 * rect.width;
    const ty = targetY / 100 * rect.height;

    const dx = tx - px;
    const dy = ty - py;

    aimLine.style.left = `${x}%`;
    aimLine.style.top = `${y}%`;
    aimLine.style.width = `${Math.hypot(dx, dy)}px`;
    aimLine.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  } else {
    const y = Math.max(
      6,
      Math.min(25, (event.clientY - rect.top) / rect.height * 100)
    );

    gloveTarget.style.left = `${x}%`;
    gloveTarget.style.top = `${y}%`;
  }
}

function endDrag(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;

  const currentDrag = drag;
  drag = null;

  if (currentDrag.type === "ball") {
    aimLine.classList.add("hidden");

    const rect = pitch.getBoundingClientRect();

    const finalX = Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100));
    const finalY = Math.max(-8, Math.min(91, (event.clientY - rect.top) / rect.height * 100));

    // Distância arrastada (quanto mais para trás, mais potência)
    const dx = finalX - currentDrag.ballStartX;
    const dy = finalY - currentDrag.ballStartY;
    const distance = Math.hypot(dx, dy);

    if (distance > 12) {
      // Potência de 0 a 1
      const power = Math.min(1, distance / 35);

      const intendedZone = targetZone(finalX, finalY);
      shootUser(intendedZone || nearestShotZone(finalX, finalY), power, finalX, finalY);
    } else {
      // Arrasto muito curto → repõe a bola
      ball.style.left = "50%";
      ball.style.top = "73%";
    }
  } else if (event.type === "pointerup") {
    defendComputer();
  }
}

function targetZone(x, y) {
  const bounds = getGoalBounds();
  if (x < bounds.left || x > bounds.right || y < bounds.top) return null;

  const column = Math.min(2, Math.floor((x - bounds.left) / bounds.width * 3));
  const row = Math.min(2, Math.floor(
    (Math.min(y, bounds.bottom - 0.001) - bounds.top) / bounds.height * 3
  ));
  return zoneName(row, column);
}

function nearestShotZone(x, y) {
  const bounds = getGoalBounds();
  const column = Math.max(0, Math.min(2,
    Math.floor((x - bounds.left) / bounds.width * 3)
  ));
  const row = Math.max(0, Math.min(2,
    Math.floor((y - bounds.top) / bounds.height * 3)
  ));
  return zoneName(row, column);
}

function zoneName(row, column) {
  const vertical = ["top", "middle", "bottom"][row];
  const horizontal = ["left", "center", "right"][column];
  return `${vertical}-${horizontal}`;
}

function getGoalBounds() {
  const pitchRect = pitch.getBoundingClientRect();
  const goalRect = document.querySelector(".goal").getBoundingClientRect();
  const left = (goalRect.left - pitchRect.left) / pitchRect.width * 100;
  const top = (goalRect.top - pitchRect.top) / pitchRect.height * 100;
  const width = goalRect.width / pitchRect.width * 100;
  const height = goalRect.height / pitchRect.height * 100;

  return {
    left,
    right: left + width,
    top,
    bottom: top + height,
    width,
    height
  };
}

function shotOutcome(x, y) {
  const bounds = getGoalBounds();
  if (y < bounds.top) return "over";
  if (x < bounds.left || x > bounds.right) return "wide";

  const postMargin = bounds.width * 0.03;
  if (x - bounds.left <= postMargin || bounds.right - x <= postMargin) {
    return "post";
  }

  return null;
}

function zoneCoordinates(zone) {
  const index = SHOT_ZONES.indexOf(zone);
  const row = Math.floor(index / 3);
  const column = index % 3;
  const bounds = getGoalBounds();

  return {
    x: bounds.left + (column + 0.5) * bounds.width / 3,
    y: bounds.top + (row + 0.5) * bounds.height / 3
  };
}

function targetZoneFromGlove(x, y) {
  const bounds = getGoalBounds();
  const column = Math.max(0, Math.min(2,
    Math.floor((x - bounds.left) / bounds.width * 3)
  ));
  const row = Math.max(0, Math.min(2,
    Math.floor((y - bounds.top) / bounds.height * 3)
  ));
  return zoneName(row, column);
}

function updateActiveShotZone(zone) {
  document.querySelectorAll(".shot-zones span").forEach(cell => {
    cell.classList.toggle("active", cell.dataset.zone === zone);
  });
}

function xDirection(zone) {
  if (typeof zone === "string" && zone.endsWith("left")) return 34;
  if (typeof zone === "string" && zone.endsWith("right")) return 66;
  if (zone === "left") return 34;
  if (zone === "right") return 66;
  return 50;
}

function keeperCanSave(shotZone, saveZone) {
  const sameDirection = xDirection(shotZone) === xDirection(saveZone);
  const sameHeight = shotZone.split("-")[0] === saveZone.split("-")[0];
  const upperRowShot = shotZone.startsWith("top-");

  return sameDirection && (sameHeight || !upperRowShot);
}

function yDirection(zone) {
  if (typeof zone === "string" && zone.startsWith("top")) return 5;
  if (typeof zone === "string" && zone.startsWith("bottom")) return 16;
  if (zone === "top") return 5;
  if (zone === "bottom") return 16;
  return 10;
}

function wideShotX(zone) {
  if (zone.endsWith("left")) return 20;
  if (zone.endsWith("right")) return 80;
  return Math.random() < 0.5 ? 20 : 80;
}

/* Jogador remata; o destino depende do ponto escolhido */

function predictKeeperZone() {
  const attempts = SHOT_ZONES.reduce((total, zone) => total + game.shotProfile[zone], 0);
  if (attempts < 3) {
    return SHOT_ZONES[Math.floor(Math.random() * SHOT_ZONES.length)];
  }

  // Usa uma tendência apenas ocasionalmente: continua havendo muitas defesas aleatórias.
  if (Math.random() < 0.32) {
    return SHOT_ZONES.reduce((best, zone) =>
      game.shotProfile[zone] > game.shotProfile[best] ? zone : best
    );
  }

  return SHOT_ZONES[Math.floor(Math.random() * SHOT_ZONES.length)];
}

function shootUser(intendedZone, power = 0.7, targetX = 50, targetY = 10) {
  
  if (busy || game.turn !== "home" || game.finished) return;

  busy = true;
  soundKick();

  const actualZone = intendedZone || nearestShotZone(targetX, targetY);
  game.shotProfile[actualZone]++;

  let result = shotOutcome(targetX, targetY);

  // Guarda-redes tenta defender
  const saveZone = predictKeeperZone();

  if (!result) {
    result = keeperCanSave(actualZone, saveZone) ? "save" : "goal";
  }

  const scored = result === "goal";

  // --- Animação ---
  shooter.classList.add("kicking");

  ball.style.left = "50%";
  ball.style.top = "73%";
  void ball.offsetWidth;
  void keeper.offsetWidth;

  ball.classList.add("kicking");
  keeper.classList.add("diving");

  // Velocidade da animação depende da potência
  const duration = 0.55 + (1 - power) * 0.25;
  ball.style.transitionDuration = `${duration}s`;
  keeper.style.transitionDuration = `${duration}s`;

  requestAnimationFrame(() => {
    const target = result === "over" || result === "wide" || result === "post"
      ? { x: targetX, y: targetY }
      : zoneCoordinates(actualZone);

    ball.style.left = `${target.x}%`;
    ball.style.top = `${target.y}%`;
    ball.style.transform = `translate(-50%, -50%) scale(${result === "over" || result === "wide" ? 0.45 : 0.62})`;

    keeper.style.left = `${xDirection(saveZone)}%`;
    keeper.style.transform =
      `translateX(-50%) rotate(${saveZone.endsWith("left") ? -38 : saveZone.endsWith("right") ? 38 : 0}deg)`;
  });

  // Atualiza estado do jogo
  game.homeKicks++;
  game.historyHome.push(scored);

  if (scored) {
    game.homeScore++;
  }

  // Feedback textual
  let message = "";
  if (result === "goal") message = "GOLO!";
  else if (result === "save") message = "DEFENDEU!";
  else if (result === "post") message = "POSTE!";
  else if (result === "over") message = "POR CIMA!";
  else if (result === "wide") message = "BOLA AO LADO!";

  showFeedback(message, scored);

  // Sons de resultado
if (result === "goal") {
  setTimeout(() => soundGoal(), 380);
} else if (result === "save") {
  setTimeout(() => soundSave(), 380);
} else if (result === "post") {
  setTimeout(() => soundPost(), 350);
} else if (result === "over") {
  setTimeout(() => soundOver(), 320);
} else if (result === "wide") {
  setTimeout(() => soundOver(), 320);
}
  // --- Rede a reagir ---
if (result === "goal") {
  // A rede reage um pouco depois da bola chegar
  setTimeout(() => {
    triggerNetReaction(power > 0.75); // mais forte se a potência for alta
  }, duration * 1000 * 0.7); // sincronizado com a animação da bola
}

  setTimeout(afterKick, 950);
}

function chooseComputerShotZone() {
  const attempts = SHOT_ZONES.reduce((total, zone) => total + game.defenseProfile[zone], 0);
  if (attempts >= 3 && Math.random() < 0.28) {
    const leastDefended = SHOT_ZONES.filter(zone =>
      game.defenseProfile[zone] === Math.min(...SHOT_ZONES.map(candidate => game.defenseProfile[candidate]))
    );
    return leastDefended[Math.floor(Math.random() * leastDefended.length)];
  }

  return SHOT_ZONES[Math.floor(Math.random() * SHOT_ZONES.length)];
}

/* Computador remata; utilizador tenta defender */

function defendComputer() {
  if (busy || game.turn !== "away" || game.finished) return;

  busy = true;
  soundKick(); // ← som do remate do computador

  const userSave = targetZoneFromGlove(
    parseFloat(gloveTarget.style.left || "50"),
    parseFloat(gloveTarget.style.top || "13")
  );
  game.defenseProfile[userSave]++;

  const shot = chooseComputerShotZone();

  const wide = Math.random() < 0.08;
  const scored = !wide && !keeperCanSave(shot, userSave);

  ball.style.left = "50%";
  ball.style.top = "73%";

  void ball.offsetWidth;
  void keeper.offsetWidth;

  ball.classList.add("kicking");
  keeper.classList.add("diving");

  requestAnimationFrame(() => {
    ball.style.left = `${wide ? wideShotX(shot) : xDirection(shot)}%`;
    ball.style.top = `${yDirection(shot)}%`;
    ball.style.transform = `translate(-50%, -50%) scale(${wide ? 0.45 : 0.62})`;

    keeper.style.left = `${xDirection(userSave)}%`;
    keeper.style.transform =
      `translateX(-50%) rotate(${userSave.endsWith("left") ? -38 : userSave.endsWith("right") ? 38 : 0}deg)`;
  });

  shooter.classList.add("kicking");

  game.awayKicks++;
  game.historyAway.push(scored);

  if (scored) {
    game.awayScore++;
  }

  showFeedback(
    scored ? "GOLO DO ADVERSÁRIO!" : wide ? "BOLA AO LADO!" : "DEFESA!",
    !scored
  );

// ---  Rede a reagir quando o adversário marca ---
if (scored) {
  setTimeout(() => {
    soundGoal();
    triggerNetReaction(false); // se já tiveres a rede
  }, 420);
} else if (wide) {
  setTimeout(() => soundOver(), 320);
} else {
  setTimeout(() => soundSave(), 400);
}
  setTimeout(afterKick, 900);
}

function showFeedback(text, good) {
  feedback.textContent = text;
  feedback.className = "feedback " +
    (good ? "goal-text" : "save-text");
  feedback.classList.remove("hidden");
}

function triggerNetReaction(strong = false) {
  const net = document.querySelector(".net");
  if (!net) return;

  // Remove classes anteriores para poder re-trigger
  net.classList.remove("react", "react-strong");

  // Força reflow para reiniciar a animação
  void net.offsetWidth;

  net.classList.add(strong ? "react-strong" : "react");

  // Limpa a classe depois da animação
  setTimeout(() => {
    net.classList.remove("react", "react-strong");
  }, 650);
}

/* Pós-jogada e alternância de turnos */

function afterKick() {
  if (checkGameOver()) {
    return;
  }

  game.turn = game.turn === "home" ? "away" : "home";
  busy = false;

  resetActors();
  render();
}

/* Verificar se a disputa terminou */

function checkGameOver() {
  const homeRem = 5 - game.historyHome.length;
  const awayRem = 5 - game.historyAway.length;

  let winner = null;

  if (game.phase === "regular") {
    if (game.homeScore > game.awayScore + awayRem) {
      winner = "home";
    } else if (game.awayScore > game.homeScore + homeRem) {
      winner = "away";
    } else if (game.historyHome.length === 5 && game.historyAway.length === 5) {
      if (game.homeScore === game.awayScore) {
        game.phase = "sudden";
      } else {
        winner = game.homeScore > game.awayScore ? "home" : "away";
      }
    }
  } else if (game.phase === "sudden") {
    if (game.historyHome.length === game.historyAway.length) {
      if (game.homeScore !== game.awayScore) {
        winner = game.homeScore > game.awayScore ? "home" : "away";
      }
    }
  }

  if (winner) {
    endGame(winner);
    return true;
  }

  return false;
}

function endGame(winner) {
  game.finished = true;
  busy = false;

  setTimeout(() => {
    gameScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    $("finalHomeScore").textContent = game.homeScore;
    $("finalAwayScore").textContent = game.awayScore;

    if (winner === "home") {
      $("resultIcon").textContent = "🏆";
      $("resultTitle").textContent = "Vitória!";
      $("resultText").textContent = `Parabéns! Venceste o ${game.away.name}.`;
    } else {
      $("resultIcon").textContent = "😞";
      $("resultTitle").textContent = "Derrota";
      $("resultText").textContent = `O ${game.away.name} venceu a disputa de penáltis.`;
    }

    playMusic(resultMusic);
  }, 600);
}