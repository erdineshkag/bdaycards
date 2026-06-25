/* ══════════════════════════════════════════════
   ALLEGIANCE ACADEMY — BIRTHDAY CARD STUDIO
   script.js — Redesigned
══════════════════════════════════════════════ */

'use strict';

// ─── State ─────────────────────────────────────
const S = {
  name:     '',
  nick:     '',
  subject:  '',
  msg:      '',
  emoji:    '🎂 🎈 🎉',
  theme:    'allegiance',
  confetti: true,
};

// ─── DOM ────────────────────────────────────────
const $ = id => document.getElementById(id);

const inpName    = $('inp-name');
const inpNick    = $('inp-nick');
const inpSubject = $('inp-subject');
const inpMsg     = $('inp-msg');
const charNum    = $('char-num');

const prevName    = $('prev-name');
const prevNick    = $('prev-nick');
const prevSubject = $('prev-subject');
const prevMsg     = $('prev-msg');
const prevDate    = $('prev-date');
const cardEmojis  = $('card-emojis');
const bdayCard    = $('bday-card');

const vibeGrid   = $('vibe-grid');
const themeRow   = $('theme-row');
const toggleConf = $('toggle-confetti');
const btnDownload = $('btn-download');
const btnReset    = $('btn-reset');
const btnGif      = $('btn-gif');

const confCanvas  = $('confetti-canvas');
const confCtx     = confCanvas.getContext('2d');
const starCanvas  = $('star-canvas');
const starCtx     = starCanvas.getContext('2d');
const toast       = $('toast');

const gifOverlay  = $('gif-overlay');
const gifStatus   = $('gif-status');
const gifBar      = $('gif-bar');
const gifThemeNodes = document.querySelectorAll('.gt');

// ─── Date ───────────────────────────────────────
prevDate.textContent = new Date().toLocaleDateString('en-US', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// ─── Input Events ───────────────────────────────
inpName.addEventListener('input', () => {
  S.name = inpName.value.trim();
  prevName.textContent = S.name || "Teacher's Name";
  flash(prevName);
});

inpNick.addEventListener('input', () => {
  S.nick = inpNick.value.trim();
  prevNick.textContent = S.nick ? `✨ ${S.nick} ✨` : '✨ The Birthday Star ✨';
  flash(prevNick);
});

inpSubject.addEventListener('input', () => {
  S.subject = inpSubject.value.trim();
  prevSubject.textContent = S.subject || 'Subject · Department';
  flash(prevSubject);
});

inpMsg.addEventListener('input', () => {
  S.msg = inpMsg.value;
  charNum.textContent = S.msg.length;
  prevMsg.textContent = S.msg ||
    'Wishing you a day as wonderful and inspiring as you are. Thank you for everything you do! 🎉';
  flash(prevMsg);
});

function flash(el) {
  el.style.transition = 'opacity 0.15s';
  el.style.opacity = '0.5';
  setTimeout(() => { el.style.opacity = '1'; }, 150);
}

// ─── Vibe Picker ────────────────────────────────
vibeGrid.addEventListener('click', e => {
  const btn = e.target.closest('.vibe-btn');
  if (!btn) return;
  document.querySelectorAll('.vibe-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  S.emoji = btn.dataset.emoji;
  cardEmojis.textContent = S.emoji;
});

// ─── Theme Picker ───────────────────────────────
themeRow.addEventListener('click', e => {
  const chip = e.target.closest('.theme-chip');
  if (!chip) return;
  document.querySelectorAll('.theme-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  S.theme = chip.dataset.theme;
  bdayCard.setAttribute('data-theme', S.theme);
});

// ─── Confetti Toggle ────────────────────────────
toggleConf.addEventListener('change', () => {
  S.confetti = toggleConf.checked;
  S.confetti ? startConfetti() : stopConfetti();
});

// ─── Reset ──────────────────────────────────────
btnReset.addEventListener('click', () => {
  inpName.value = inpNick.value = inpSubject.value = inpMsg.value = '';
  charNum.textContent = '0';
  Object.assign(S, { name:'', nick:'', subject:'', msg:'', emoji:'🎂 🎈 🎉', theme:'allegiance', confetti:true });

  prevName.textContent    = "Teacher's Name";
  prevNick.textContent    = '✨ The Birthday Star ✨';
  prevSubject.textContent = 'Subject · Department';
  prevMsg.textContent     = 'Wishing you a day as wonderful and inspiring as you are. Thank you for everything you do! 🎉';
  cardEmojis.textContent  = '🎂 🎈 🎉';
  bdayCard.setAttribute('data-theme', 'allegiance');

  document.querySelectorAll('.vibe-btn').forEach((b,i) => b.classList.toggle('active', i===0));
  document.querySelectorAll('.theme-chip').forEach((c,i) => c.classList.toggle('active', i===0));

  toggleConf.checked = true;
  if (!confRunning) startConfetti();

  showToast('🔄 Card reset!');
});

// ─── Download ───────────────────────────────────
btnDownload.addEventListener('click', async () => {
  confCanvas.style.display = 'none';
  btnDownload.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Generating…';
  btnDownload.disabled = true;

  try {
    const canvas = await html2canvas(bdayCard, {
      scale: 2.5,
      useCORS: false,
      allowTaint: true,
      backgroundColor: null,
      logging: false,
      imageTimeout: 0,
      // Ensure base64 logos are preserved in the cloned document
      onclone: (doc) => {
        if (typeof LOGO_DATA_URL !== 'undefined') {
          ['hdr-logo', 'card-logo-top', 'card-logo-foot'].forEach(id => {
            const el = doc.getElementById(id);
            if (el) el.src = LOGO_DATA_URL;
          });
        }
      }
    });

    const link = document.createElement('a');
    const safeName = (S.name || 'teacher').replace(/[^a-zA-Z0-9\s]/g, '').trim().replace(/\s+/g, '-') || 'teacher';
    link.download = `Allegiance-Academy-BDay-${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('🎉 Card downloaded!');
  } catch(err) {
    console.error(err);
    showToast('⚠️ Something went wrong. Please try again.', true);
  } finally {
    confCanvas.style.display = 'block';
    btnDownload.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> PNG Card`;
    btnDownload.disabled = false;
  }
});

// ─── GIF Generation ──────────────────────────────
btnGif.addEventListener('click', async () => {
  gifOverlay.classList.add('show');
  btnGif.disabled = true;

  const themes = ['allegiance', 'ember', 'midnight', 'rose', 'forest', 'galaxy'];
  const frames = [];
  
  // Hide confetti during capture
  confCanvas.style.display = 'none';

  for (let i = 0; i < themes.length; i++) {
    const t = themes[i];
    bdayCard.setAttribute('data-theme', t);
    bdayCard.style.transition = 'none'; // Instant switch for capture
    
    gifStatus.textContent = `Capturing ${t} theme...`;
    gifBar.style.width = `${(i / themes.length) * 50}%`;
    
    gifThemeNodes.forEach(n => {
      n.classList.remove('active', 'done');
      if (n.dataset.t === t) n.classList.add('active');
      else if (themes.indexOf(n.dataset.t) < i) n.classList.add('done');
    });

    // Wait a brief moment to ensure fonts/layout are stable
    await new Promise(r => setTimeout(r, 100));

    const canvas = await html2canvas(bdayCard, {
      scale: 1, // Smaller scale for GIF size limits
      useCORS: false,
      allowTaint: true,
      backgroundColor: null,
      logging: false,
      imageTimeout: 0,
      onclone: (doc) => {
        if (typeof LOGO_DATA_URL !== 'undefined') {
          ['hdr-logo', 'card-logo-top', 'card-logo-foot'].forEach(id => {
            const el = doc.getElementById(id);
            if (el) el.src = LOGO_DATA_URL;
          });
        }
      }
    });
    frames.push(canvas.toDataURL('image/png'));
  }

  // Restore original theme and transitions
  bdayCard.style.transition = 'background 0.6s ease, border-color 0.5s, box-shadow 0.5s';
  bdayCard.setAttribute('data-theme', S.theme);
  confCanvas.style.display = 'block';

  gifStatus.textContent = `Encoding Animated GIF...`;
  gifBar.style.width = `60%`;

  gifshot.createGIF({
    images: frames,
    gifWidth: 540,
    gifHeight: 720,
    interval: 0.8, // 0.8 seconds per theme
    progressCallback: (captureProgress) => {
      gifBar.style.width = `${60 + (captureProgress * 40)}%`;
    }
  }, (obj) => {
    if (!obj.error) {
      const link = document.createElement('a');
      const safeName = (S.name || 'teacher').replace(/[^a-zA-Z0-9\s]/g, '').trim().replace(/\s+/g, '-') || 'teacher';
      link.download = `Allegiance-Academy-BDay-${safeName}.gif`;
      link.href = obj.image;
      link.click();
      showToast('🎞️ GIF downloaded!');
    } else {
      showToast('⚠️ GIF creation failed.', true);
    }
    gifOverlay.classList.remove('show');
    btnGif.disabled = false;
    gifBar.style.width = '0%';
    gifThemeNodes.forEach(n => n.classList.remove('active', 'done'));
  });
});

// ─── Toast ──────────────────────────────────────
function showToast(msg, err = false) {
  $('toast-text').textContent = msg;
  $('toast-icon').textContent = err ? '⚠️' : '✅';
  toast.style.borderColor = err ? 'rgba(239,68,68,0.6)' : 'rgba(139,92,246,0.5)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ════════════════════════════════════════════════
//   CONFETTI SYSTEM
// ════════════════════════════════════════════════
let confRunning = false;
let confRafId   = null;
let confParticles = [];

const CONF_COLORS = [
  '#8b5cf6','#a78bfa','#6d28d9',   // purples
  '#ea580c','#fb923c','#fdba74',   // oranges
  '#f59e0b','#fde68a',             // golds
  '#f472b6','#ec4899',             // pinks
  '#60a5fa',                       // blue
  '#ffffff','rgba(255,255,255,0.7)'
];

function resizeConfCanvas() {
  const s = confCanvas.parentElement;
  confCanvas.width  = s.offsetWidth;
  confCanvas.height = s.offsetHeight;
}

function mkParticle() {
  const r = Math.random();
  const type = r < 0.35 ? 'rect' : r < 0.6 ? 'circle' : r < 0.8 ? 'star' : 'petal';
  return {
    x:   Math.random() * confCanvas.width,
    y:   -12,
    size: Math.random() * 7 + 3,
    color: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)],
    type,
    vx:  (Math.random() - 0.5) * 2.8,
    vy:  Math.random() * 2.5 + 1.2,
    rot: Math.random() * 360,
    rotV:(Math.random() - 0.5) * 7,
    life:0,
    maxLife: Math.random() * 120 + 80,
  };
}

function drawParticle(p) {
  confCtx.save();
  confCtx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
  confCtx.fillStyle   = p.color;
  confCtx.translate(p.x, p.y);
  confCtx.rotate(p.rot * Math.PI / 180);

  if (p.type === 'circle') {
    confCtx.beginPath();
    confCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    confCtx.fill();
  } else if (p.type === 'rect') {
    confCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.55);
  } else if (p.type === 'petal') {
    confCtx.beginPath();
    confCtx.ellipse(0, 0, p.size / 1.5, p.size, 0, 0, Math.PI * 2);
    confCtx.fill();
  } else {
    // 5-pointed star
    const r = p.size / 2, ir = r * 0.42, sp = 5;
    confCtx.beginPath();
    for (let i = 0; i < sp * 2; i++) {
      const radius = i % 2 === 0 ? r : ir;
      const angle  = (i * Math.PI) / sp - Math.PI / 2;
      i === 0
        ? confCtx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
        : confCtx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    confCtx.closePath();
    confCtx.fill();
  }
  confCtx.restore();
}

function tickConfetti() {
  confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);

  if (confParticles.length < 90) {
    for (let i = 0; i < 2; i++) confParticles.push(mkParticle());
  }

  for (let i = confParticles.length - 1; i >= 0; i--) {
    const p = confParticles[i];
    p.x  += p.vx;
    p.y  += p.vy;
    p.rot += p.rotV;
    p.life++;
    drawParticle(p);
    if (p.life >= p.maxLife || p.y > confCanvas.height + 20) {
      confParticles.splice(i, 1);
    }
  }

  if (confRunning) confRafId = requestAnimationFrame(tickConfetti);
}

function startConfetti() {
  if (confRunning) return;
  confRunning = true;
  resizeConfCanvas();
  tickConfetti();
}

function stopConfetti() {
  confRunning = false;
  if (confRafId) { cancelAnimationFrame(confRafId); confRafId = null; }
  // fade out
  const fade = () => {
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    for (let i = confParticles.length - 1; i >= 0; i--) {
      confParticles[i].life += 4;
      if (confParticles[i].life >= confParticles[i].maxLife) confParticles.splice(i,1);
      else drawParticle(confParticles[i]);
    }
    if (confParticles.length > 0) requestAnimationFrame(fade);
  };
  fade();
}

// ════════════════════════════════════════════════
//   STAR BACKGROUND (ambient twinkling)
// ════════════════════════════════════════════════
const STARS = [];

function initStars() {
  const sc = starCanvas;
  sc.width  = window.innerWidth;
  sc.height = window.innerHeight;
  STARS.length = 0;
  for (let i = 0; i < 120; i++) {
    STARS.push({
      x:    Math.random() * sc.width,
      y:    Math.random() * sc.height,
      r:    Math.random() * 1.5 + 0.3,
      a:    Math.random(),
      da:   (Math.random() * 0.008 + 0.003) * (Math.random() < 0.5 ? 1 : -1),
    });
  }
}

function drawStars() {
  const sc = starCanvas;
  starCtx.clearRect(0, 0, sc.width, sc.height);
  for (const s of STARS) {
    s.a += s.da;
    if (s.a <= 0 || s.a >= 1) s.da *= -1;
    starCtx.globalAlpha = s.a * 0.4;
    starCtx.fillStyle = '#ffffff';
    starCtx.beginPath();
    starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    starCtx.fill();
  }
  starCtx.globalAlpha = 1;
  requestAnimationFrame(drawStars);
}

// ─── Resize ──────────────────────────────────────
window.addEventListener('resize', () => {
  resizeConfCanvas();
  initStars();
});

// ─── Init ────────────────────────────────────────
window.addEventListener('load', () => {

  // ── Inject base64 logo into all img elements ──
  // LOGO_DATA_URL is defined in logo_data.js
  if (typeof LOGO_DATA_URL !== 'undefined') {
    ['hdr-logo', 'card-logo-top', 'card-logo-foot'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.src = LOGO_DATA_URL;
    });
  }

  resizeConfCanvas();
  initStars();
  drawStars();

  // Staggered confetti burst on page load
  setTimeout(() => {
    startConfetti();
    // After 10 s settle to a gentle drizzle
    setTimeout(() => {
      if (confParticles.length > 25) confParticles.splice(0, confParticles.length - 25);
    }, 10000);
  }, 600);
});
