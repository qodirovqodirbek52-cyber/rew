let score = 0;
let level = 1;
let time = 20;
let interval;
let speed = 1000;

// UI
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const timeEl = document.getElementById("time");
const gameArea = document.getElementById("gameArea");
const startBtn = document.getElementById("startBtn");
const controls = document.getElementById("controls");

// AUDIO CONTEXT
let audioCtx;

// CLICK SOUND
function playClick() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "square";
  osc.frequency.value = 500;

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
}

// LOSE SOUND
function playLose() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(300, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.5);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
}

// START GAME
function startGame() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  score = 0;
  level = 1;
  startBtn.style.display = "none";
  startLevel();
}

// START LEVEL
function startLevel() {
  time = 20 - level;
  speed = 1000 - level * 80;

  scoreEl.textContent = score;
  levelEl.textContent = level;
  timeEl.textContent = time;

  controls.innerHTML = "";

  interval = setInterval(updateGame, 1000);
}

// GAME LOOP
function updateGame() {
  time--;
  timeEl.textContent = time;

  spawnCircle();

  if (time <= 0) {
    clearInterval(interval);
    levelWin();
  }
}

// SPAWN CIRCLE
function spawnCircle() {
  const circle = document.createElement("div");
  circle.classList.add("circle");

  const rand = Math.random();

  if (rand < 0.5) {
    circle.classList.add("good");
    circle.dataset.type = "good";
  } else if (rand < 0.8) {
    circle.classList.add("bonus");
    circle.dataset.type = "bonus";
  } else {
    circle.classList.add("bad");
    circle.dataset.type = "bad";
  }

  const x = Math.random() * (gameArea.clientWidth - 50);
  const y = Math.random() * (gameArea.clientHeight - 50);

  circle.style.left = x + "px";
  circle.style.top = y + "px";

  circle.onclick = () => {
    circle.classList.add("pop");

    if (circle.dataset.type === "good") {
      score += 1;
      playClick();
    } 
    else if (circle.dataset.type === "bonus") {
      score += 2;
      playClick();
    } 
    else {
      playLose();
      gameOver();
    }

    scoreEl.textContent = score;

    setTimeout(() => circle.remove(), 300);
  };

  gameArea.appendChild(circle);

  setTimeout(() => circle.remove(), speed);
}

// LEVEL WIN
function levelWin() {
  if (score < 5) {
    // Agar ball < 5 bo‘lsa, restart tugmasi chiqadi
    controls.innerHTML = `
      <h2>💀 Siz yetarli ball to‘plamadiz!</h2>
      <button onclick="restartGame()">🔄 Qaytadan boshlash</button>
    `;
    return;
  }

  if (level >= 10) {
    controls.innerHTML = "<h2>🏆 Siz yutdingiz!</h2><button onclick='restartGame()'>Qaytadan</button>";
    return;
  }

  // Agar ball >= 5 bo‘lsa, keyingi level tugmasi chiqadi
  controls.innerHTML = `<button onclick="nextLevel()">➡ Keyingi Level</button>`;
}

// NEXT LEVEL
function nextLevel() {
  level++;
  startLevel();
}

// GAME OVER
function gameOver() {
  clearInterval(interval);

  controls.innerHTML = `
    <h2>💀 Yutqazding!</h2>
    <button onclick="restartGame()">🔄 Qaytadan boshlash</button>
  `;
}

// RESTART
function restartGame() {
  score = 0;
  level = 1;
  startLevel();
}

// START BUTTON
startBtn.onclick = startGame;