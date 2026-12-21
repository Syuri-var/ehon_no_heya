const specimens = [
  {
    meta: "霜月 二十日 / 京都・先斗町の路地",
    title: "先斗町の夕暮れ",
    body: "雨上がりの細い路地を歩いていると、軒先の灯篭がぬれた石畳にやわらかい光を落としていた。文字を切り抜いた枠の影がくっきりと浮き上がり、暗いほどに誰かの気配や温もりが伝わることを思い出した。",
    note: "光の調子：琥珀色・弱め（にじみあり）"
  },
  {
    meta: "師走 初旬 / ふるさとの縁側",
    title: "障子の向こうの灯り",
    body: "裸電球の光をそのまま見ると目が疲れるけれど、和紙を一枚はさむだけで驚くほど静かな灯りに変わる。切り絵の黒と生成りの和紙が重なるだけで、そこにはもう小さな物語が生まれる。",
    note: "光の調子：電球色・拡散（和紙越し）"
  },
  {
    meta: "冬のある夕 / 横浜の坂道",
    title: "坂道の街灯と影",
    body: "夕暮れが早くなった帰り道、坂の上から見下ろす街の灯りは、どこか昔話の挿絵のように見えた。慌ただしい毎日の中でも、立ち止まって「いい光だな」と思える余白を手放さずにいたい。",
    note: "光の調子：薄暮・点光（足元の陰影）"
  }
];

const bodyEl = document.body;
const toggleBtn = document.getElementById("toggleLanternBtn");
const toggleLabel = document.getElementById("toggleLabel");
const toggleDot = document.getElementById("toggleDot");
const heroLantern = document.getElementById("heroLantern");

// 消灯時に流すMP3
const nightMusic = document.getElementById("nightMusicAudio");
let fadeTimer = null;

function fadeVolume(audio, targetVolume, durationMs = 900) {
  if (!audio) return;
  clearInterval(fadeTimer);
  const steps = 18;
  const interval = durationMs / steps;
  const startVolume = audio.volume;
  const diff = targetVolume - startVolume;
  let currentStep = 0;

  fadeTimer = setInterval(() => {
    currentStep += 1;
    const nextVol = Math.min(1, Math.max(0, startVolume + (diff * currentStep) / steps));
    audio.volume = nextVol;

    if (currentStep >= steps) {
      clearInterval(fadeTimer);
      if (targetVolume === 0) audio.pause();
    }
  }, interval);
}

function syncNightMusic(isLit) {
  if (!nightMusic) return;
  if (!isLit) {
    nightMusic.volume = 0;
    nightMusic.play().then(() => {
      fadeVolume(nightMusic, 0.45, 1100);
    }).catch(() => {});
  } else {
    fadeVolume(nightMusic, 0, 600);
  }
}

function toggleLantern() {
  const isLit = bodyEl.classList.toggle("lantern-lit");
  if (isLit) {
    toggleLabel.textContent = "灯りを消す";
    toggleDot.className = "inline-block w-2 h-2 rounded-full bg-[#f3c969] shadow-[0_0_8px_#f3c969]";
  } else {
    toggleLabel.textContent = "灯りをつける";
    toggleDot.className = "inline-block w-2 h-2 rounded-full bg-[#cfe6ff] shadow-[0_0_10px_#e9f1a6]";
  }
  syncNightMusic(isLit);
}

toggleBtn?.addEventListener("click", toggleLantern);
heroLantern?.addEventListener("click", toggleLantern);
heroLantern?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleLantern();
  }
});

// 雪のアニメーション
const snowCanvas = document.getElementById("snowCanvas");
const ctx = snowCanvas?.getContext("2d");
let flakes = [];

function resizeSnow() {
  if (!snowCanvas) return;
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
}

function createFlakes() {
  if (!snowCanvas) return;
  const count = Math.min(95, Math.floor((window.innerWidth * window.innerHeight) / 14000));
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: 1.5 + Math.random() * 5.2,
    speedY: 0.35 + Math.random() * 0.9,
    drift: (Math.random() - 0.5) * 0.55,
    phase: Math.random() * Math.PI * 2,
    glow: 0.35 + Math.random() * 0.55
  }));
}

function drawSnow() {
  if (!snowCanvas || !ctx) return;
  ctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

  if (!bodyEl.classList.contains("lantern-lit")) {
    for (const f of flakes) {
      f.phase += 0.015;
      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.phase) * 0.35;

      if (f.y > snowCanvas.height + 16) {
        f.y = -16;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x < -16) f.x = snowCanvas.width + 16;
      if (f.x > snowCanvas.width + 16) f.x = -16;

      const pulse = 0.78 + Math.sin(f.phase * 1.4) * 0.22;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.6);
      grad.addColorStop(0, `rgba(252, 250, 224, ${f.glow * pulse})`);
      grad.addColorStop(0.45, `rgba(220, 236, 252, ${f.glow * 0.45 * pulse})`);
      grad.addColorStop(1, "rgba(220, 236, 252, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  requestAnimationFrame(drawSnow);
}

resizeSnow();
createFlakes();
drawSnow();

window.addEventListener("resize", () => {
  resizeSnow();
  createFlakes();
});

// モーダル
const modal = document.getElementById("specimenModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalMeta = document.getElementById("modalMeta");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalLightNote = document.getElementById("modalLightNote");

document.querySelectorAll(".specimen-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.getAttribute("data-specimen"));
    const item = specimens[idx];
    if (!item || !modal) return;

    modalMeta.textContent = item.meta;
    modalTitle.textContent = item.title;
    modalBody.textContent = item.body;
    modalLightNote.textContent = item.note;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  });
});

function closeModal() {
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

closeModalBtn?.addEventListener("click", closeModal);
modal?.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
    closeModal();
  }
});
