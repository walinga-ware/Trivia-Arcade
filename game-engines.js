function showScreen(id){
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  window.scrollTo({top:0, behavior:'instant'});
}

function initScreen(id){
  const screenHost = document.getElementById('dynamic-screens');
  screenHost.insertAdjacentHTML('beforeend', `
    <div class="screen" id="screen-${id}">
      <button class="back-link" onclick="showScreen('home')">&larr; back to arcade</button>
      <div id="${id}-mount"></div>
    </div>
  `);
}

// Every quiz engine registers itself here (by screen id) so features that sit
// outside the engines — e.g. the home page's Daily Blitz — can find a quiz's
// instance and adjust it.
const QUIZ_REGISTRY = {};
function registerQuiz(inst){ QUIZ_REGISTRY[inst.id] = inst; }

/* ============================================================
   Share button (results screen)
   Sits next to "Play again" once a quiz is finished. Clicking it copies a
   short, paste-anywhere summary of the result to the clipboard:

       <quiz name>
       <emoji> <score>/<total> (<pct>%)
       <link to the arcade>

   Daily Blitz results swap the emoji line for "Completed N in 5min" (plus a
   🔥 when the player got through a good chunk of the quiz, or 💯🎉 for a
   perfect score) and are labelled as Daily Blitz. Minefield quizzes skip the ❌ / ✅ emojis
   entirely: they get a 🔥 for a pretty good run and 💯🎉 for a
   perfect one, and nothing otherwise. Star emojis are stripped from quiz titles.

   Each engine only has to provide getShareResult() -> { score, total }
   (see wireShare below); everything else lives here.
   ============================================================ */
const SHARE_URL = 'https://walinga-ware.github.io/Trivia-Arcade/';

const SHARE_ICON_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/>'
  + '<path d="M8.3 10.7l7.4-4.2M8.3 13.3l7.4 4.2"/></svg>';
const SHARE_DONE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const SHARE_FAIL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// The "Play again" + share row that every engine's results screen starts with.
function resultsActionsHTML(id){
  return `<div class="results-actions">
        <button id="${id}-resetBtn" class="play-again-top">Play again</button>
        <button id="${id}-shareBtn" class="share-btn" type="button" aria-label="Share result" title="Share (copies your result)">${SHARE_ICON_SVG}</button>
      </div>`;
}

// Whole-number percentage as shown to the player. Anything short of a perfect
// score is capped at 99 so "100%" always means flawless.
function sharePercent(score, total){
  if (!(total > 0) || !(score > 0)) return 0;
  if (score >= total) return 100;
  return Math.min(99, Math.round((score / total) * 100));
}

// "Pretty good" cut-offs for the 🔥 (whole-number percentages, see sharePercent).
//   - Daily Blitz: the 5-minute clock is the limit, so getting through 60% of the quiz counts.
//   - Minefield:   one miss ends the run, so half the board in a row counts.
const DAILY_FIRE_PCT = 60;
const MINEFIELD_FIRE_PCT = 50;

// Standard quizzes: <50% ❌ · 50–79% ✅ · 80–99% 🔥 · 100% 💯🎉
// Minefield quizzes (mode === 'minefield'): below the cut-off nothing at all ·
//   cut-off–99% 🔥 · 100% 💯🎉
function shareEmoji(pct, mode){
  if (pct >= 100) return '\u{1F4AF}\u{1F389}';
  if (mode === 'minefield') return pct >= MINEFIELD_FIRE_PCT ? '\u{1F525}' : '';
  if (pct >= 80)  return '\u{1F525}';
  if (pct >= 50)  return '\u2705';
  return '\u274C';
}

// result: { score, total[, bonus] }  — or, for open-ended quizzes with no fixed total,
// { score, total: null, ratio, scoreText } where `ratio` (0–1) only picks the emoji.
// opts: { daily?: boolean, minefield?: boolean }
function buildShareText(title, result, opts){
  const { score, total } = result;
  title = stripStars(title);
  let pct, scoreText;
  if (total == null){
    pct = sharePercent(Math.round((result.ratio || 0) * 1000), 1000);
    scoreText = result.scoreText || String(score);
  } else {
    pct = sharePercent(score, total);
    scoreText = `${score}/${total} (${pct}%)`;
  }
  if (opts && opts.daily){
    // Daily Blitz: how many were completed on the 5-minute clock, with a 🔥 for a strong
    // showing, or the usual 💯🎉 for a perfect score.
    const emoji = pct >= 100 ? shareEmoji(pct) : pct >= DAILY_FIRE_PCT ? '\u{1F525}' : '';
    return `(\u26A1 Daily Blitz) ${title}\n${result.dailyText || `Completed ${score}`} in 5min${emoji ? ' ' + emoji : ''}\n\n${SHARE_URL}`;
  }
  // Optional bonus answers (only mentioned when the player actually guessed some).
  if (result.bonus > 0) scoreText += ` + ${result.bonus} bonus`;
  const emoji = shareEmoji(pct, opts && opts.minefield ? 'minefield' : undefined);
  return `${title}\n${emoji ? emoji + ' ' : ''}${scoreText}\n\n${SHARE_URL}`;
}

// Some quiz titles carry a star emoji; it doesn't belong in the copied text.
function stripStars(title){
  return String(title)
    .replace(/[\u2B50\u2605\u2606\u{1F31F}]\uFE0F?/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// The quiz's display name: the title stamped on its screen (which also covers
// Daily Blitz / Shuffle launches), else its home-page card, else the site name.
function quizShareName(id){
  const screen = document.getElementById('screen-' + id);
  const t = screen && screen.querySelector('.quiz-screen-title');
  if (t && t.textContent.trim()) return t.textContent.trim();
  const needle = `showScreen('${id}')`;
  for (const btn of document.querySelectorAll('#screen-home .card .btn-primary')){
    if ((btn.getAttribute('onclick') || '').includes(needle)){
      const h3 = btn.closest('.card').querySelector('h3');
      if (h3 && h3.textContent.trim()) return h3.textContent.trim();
    }
  }
  return 'Walinga Trivia Arcade';
}

async function copyTextToClipboard(text){
  try {
    if (navigator.clipboard && window.isSecureContext){
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* permission denied etc. — try the legacy route below */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed; top:0; left:0; opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

// Hook up an engine's share button. The engine must define getShareResult().
function wireShare(inst){
  wireConfetti(inst);
  const btn = inst.el('shareBtn');
  if (!btn) return;
  let resetTimer = null;
  btn.addEventListener('click', async () => {
    const text = buildShareText(quizShareName(inst.id), inst.getShareResult(), {
      daily: !!inst.__daily,
      minefield: inst instanceof MinefieldQuiz || inst instanceof Big4MapQuiz || inst instanceof RealTeamQuiz
    });
    const ok = await copyTextToClipboard(text);
    btn.innerHTML = ok ? SHARE_DONE_SVG : SHARE_FAIL_SVG;
    btn.classList.toggle('is-copied', ok);
    btn.classList.toggle('is-failed', !ok);
    btn.setAttribute('aria-label', ok ? 'Result copied to clipboard' : "Couldn't copy result");
    btn.title = ok ? 'Copied!' : "Couldn't copy";
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.innerHTML = SHARE_ICON_SVG;
      btn.classList.remove('is-copied', 'is-failed');
      btn.setAttribute('aria-label', 'Share result');
      btn.title = 'Share (copies your result)';
    }, 1800);
  });
}

/* ============================================================
   Confetti (perfect score)
   A short, self-cleaning celebration: a burst from the top of the screen
   that rains down for ~1.5s, then fades out gradually. It's a single
   fixed <canvas> overlay (pointer-events:none, so it never blocks taps)
   that removes itself when done. Skipped for players who prefer reduced motion.
   Triggered from wireShare(): whenever a quiz's results screen appears
   with a 100% result, no per-engine code needed.
   ============================================================ */
const CONFETTI_COLORS = ['#c99a52', '#f2c46d', '#7fa37a', '#b5624a', '#eae6da', '#6fb3d9', '#e58fa8'];
let confettiRunning = false;

function launchConfetti(){
  if (confettiRunning) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  confettiRunning = true;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:9999;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  const resize = () => {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const SPAWN_MS = 1100;      // pieces keep launching for this long
  const FADE_START = 1800;    // then everything fades out...
  const FADE_MS = 1500;       // ...gradually over this long
  const COUNT = W < 640 ? 90 : 160;
  const rand = (a, b) => a + Math.random() * (b - a);

  const pieces = Array.from({ length: COUNT }, () => {
    const shape = Math.random();
    return {
      delay: Math.pow(Math.random(), 1.6) * SPAWN_MS,   // front-loaded: a burst, then a trickle
      x: rand(0, W),
      y: rand(-40, -10),
      vx: rand(-1.4, 1.4),
      vy: rand(2.2, 5),
      g: rand(0.05, 0.09),
      drag: rand(0.985, 0.995),
      swayAmp: rand(0.4, 1.4),
      swayFreq: rand(0.004, 0.009),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.2, 0.2),
      flip: rand(0, Math.PI * 2),
      vflip: rand(0.08, 0.22),
      size: rand(6, 12),
      shape: shape < 0.55 ? 'rect' : shape < 0.8 ? 'strip' : 'dot',
      color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0]
    };
  });

  const t0 = performance.now();
  let last = t0;
  function frame(now){
    const t = now - t0;
    const dt = Math.min(2, (now - last) / 16.67);   // normalise to 60fps steps
    last = now;
    ctx.clearRect(0, 0, W, H);
    const fade = t < FADE_START ? 1 : Math.max(0, 1 - (t - FADE_START) / FADE_MS);

    for (const p of pieces){
      if (t < p.delay) continue;
      p.vx *= Math.pow(p.drag, dt);
      p.vy = Math.min(p.vy + p.g * dt, 6.5);          // terminal velocity keeps it floaty
      p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += p.vflip * dt;
      if (p.y > H + 30) continue;

      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'dot'){
        ctx.beginPath(); ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2); ctx.fill();
      } else {
        const w = p.shape === 'strip' ? p.size * 0.45 : p.size;
        const h = p.shape === 'strip' ? p.size * 1.6 : p.size * 0.6;
        ctx.scale(1, Math.cos(p.flip));                 // tumbling flip gives the paper-flutter look
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    }

    if (fade > 0) requestAnimationFrame(frame);
    else {
      window.removeEventListener('resize', resize);
      canvas.remove();
      confettiRunning = false;
    }
  }
  requestAnimationFrame(frame);
}

// A "perfect" result, judged exactly like the 💯 in the share text.
function isPerfectResult(r){
  if (!r) return false;
  const pct = r.total == null
    ? sharePercent(Math.round((r.ratio || 0) * 1000), 1000)
    : sharePercent(r.score, r.total);
  return pct >= 100;
}

// Watch an engine's results panel; each time it appears with a perfect score, celebrate.
function wireConfetti(inst){
  const results = inst.el('results');
  if (!results || typeof MutationObserver === 'undefined') return;
  let wasShown = getComputedStyle(results).display !== 'none';
  new MutationObserver(() => {
    const shown = getComputedStyle(results).display !== 'none';
    if (shown && !wasShown){
      let r = null;
      try { r = inst.getShareResult(); } catch (e) { /* no result, no confetti */ }
      if (isPerfectResult(r)) launchConfetti();
    }
    wasShown = shown;
  }).observe(results, { attributes: true, attributeFilter: ['style', 'class'] });
}

/* ============================================================
   Shared helpers
   ============================================================ */
function normalize(str){
  return str
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/^(the|republic of|kingdom of|state of|federation)\s+/,"")
    .replace(/[.'’,]/g,"")
    .replace(/[-_]/g," ")
    .replace(/\s+/g," ")
    .trim();
}
function fmtTime(sec){
  const m = Math.max(0, Math.floor(sec/60));
  const s = Math.max(0, sec%60);
  return `${m}:${s.toString().padStart(2,"0")}`;
}
// Single source of truth for "X minutes" copy. Every place that needs to say
// how long a timed game takes (home-page card blurb, in-game rules text)
// should call this instead of hardcoding a number, so changing a game's
// `duration` (in seconds) automatically updates all of the copy about it.
function minutesLabel(seconds){
  const mins = Math.round(seconds / 60);
  return `${mins} minute${mins === 1 ? '' : 's'}`;
}
function shuffled(arr){
  const a = arr.slice();
  for (let i = a.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

function fmtPopWorld(pop){
  if (pop >= 1e9) return `${(pop/1e9).toFixed(2)}B`;
  if (pop >= 1e6) return `${(pop/1e6).toFixed(1)}M`;
  return `${Math.round(pop/1e3)}K`;
}

/* ============================================================
   Data: US states + postal abbreviations
   ============================================================ */

function fmtPop(pop){ return `${Math.round(pop/1e6)}M`; }

function fmtPopCA(pop){
  return pop >= 1e6 ? `${(pop/1e6).toFixed(1)}M` : `${Math.round(pop/1e3)}K`;
}

/* ============================================================
   Data: world's highest mountains by elevation, descending
   (source: peak elevations, generally-cited figures in meters)
   ============================================================ */

function fmtElev(elev){ return `${elev.toLocaleString()} m`; }


function fmtLen(len){ return `${len.toLocaleString()} km`; }


/* ============================================================
   FREE-RECALL GAME ENGINE (countries, states, etc.)
   ============================================================ */
function freeRecallHTML(id, title){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin — start the clock</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate timer" id="${id}-timerPlate">
          <div class="label">time remaining</div>
          <div class="value" id="${id}-timerValue">--:--</div>
        </div>
        <div class="plate">
          <div class="label">score</div>
          <div class="value" id="${id}-scoreValue">0</div>
        </div>
      </div>
      <div class="entry">
        <input type="text" id="${id}-guess" placeholder="Type an answer…" autocomplete="off">
      </div>
      <div class="feedback" id="${id}-feedback"></div>
      <div class="section-title"><span>Guessed so far</span><span id="${id}-guessedCount">0</span></div>
      <div id="${id}-guessedList" class="guessed-grid">
        <div class="empty-note">Nothing yet — start typing.</div>
      </div>
      <div style="margin-top:16px;">
        <button id="${id}-giveupBtn">Give up</button>
      </div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span id="${id}-finalTitle"></span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class FreeRecallGame{
  constructor(opts){
    this.id = opts.id;
    this.title = opts.title;
    this.items = opts.items;          // canonical display list
    this.lookup = opts.lookup;        // normalized-key -> canonical
    this.duration = opts.duration;    // seconds
    this.rulesHTML = opts.rulesHTML;
    this.finalTitle = opts.finalTitle;
    // By default, both the "guessed so far" list and the final results
    // grid are sorted alphabetically. Pass `preserveOrder: true` when
    // `items` already comes in a meaningful order (e.g. atomic number)
    // that should be kept as-is instead of being re-sorted alphabetically.
    this.preserveOrder = !!opts.preserveOrder;
    // Optional `itemDetail(name)` -> string shown on the right side of each
    // row in the final results grid (e.g. a river's length and continent).
    // When omitted, rows show just the hit/miss mark as before.
    this.itemDetail = opts.itemDetail || null;
    // Optional bonus items: guessable extras that don't count toward the
    // main "X / N" total (e.g. Pluto in a "name the planets" game). Pass
    // `bonusItems` (canonical names) + `bonusLookup` (normalized-key ->
    // canonical bonus name) together; `bonusNote` is a short aside shown
    // next to each bonus item (e.g. "now classified as a dwarf planet").
    // Use `bonusNotes` (canonical name -> note) instead when each bonus item
    // needs its own aside (e.g. a retired team's "now the Xs"); it takes
    // priority over the shared `bonusNote` for any item it covers.
    // Bonus items are never revealed unless the player actually guesses them.
    this.bonusItems = opts.bonusItems || [];
    this.bonusLookup = opts.bonusLookup || {};
    this.bonusNote = opts.bonusNote || '';
    this.bonusNotes = opts.bonusNotes || {};

    this.guessed = new Set();
    this.guessedBonus = new Set();
    this.timeLeft = this.duration;
    this.timerId = null;
    this.running = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = freeRecallHTML(this.id, this.title);
    document.getElementById(`${this.id}-rules`).innerHTML = `
      &middot; ${minutesLabel(this.duration)} on the clock, starting when you hit begin<br>
      ${this.rulesHTML}
    `;
    document.getElementById(`${this.id}-finalTitle`).textContent = this.finalTitle;
    const metaEl = document.getElementById(`${this.id}-meta`);
    if (metaEl) metaEl.textContent = minutesLabel(this.duration);

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('giveupBtn').addEventListener('click', () => this.end());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown', e => { if (e.key === 'Enter') this.submit(); });
    this.el('guess').addEventListener('input', () => {
      if (!this.running) return;
      const key = normalize(this.el('guess').value);
      if (key && (this.lookup[key] || this.bonusLookup[key])) this.submit();
    });

    this.updateTimerDisplay();
  }

  bonusNoteFor(c){ return this.bonusNotes[c] || this.bonusNote || ''; }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.timeLeft = this.duration;
    this.updateTimerDisplay();
    this.el('guess').disabled = false;
    this.el('guess').focus();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  tick(){
    this.timeLeft--;
    this.updateTimerDisplay();
    if (this.timeLeft <= 0) this.end();
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 60);
  }

  submit(){
    if (!this.running) return;
    const raw = this.el('guess').value;
    if (!raw.trim()) return;
    const key = normalize(raw);
    const canonical = this.lookup[key];
    const bonusCanonical = !canonical ? this.bonusLookup[key] : null;

    if (canonical && this.guessed.has(canonical)){
      const fb = this.el('feedback');
      fb.textContent = `${canonical} — already got that one. Keep typing.`;
      fb.className = 'feedback dup';
      return;
    }
    if (bonusCanonical && this.guessedBonus.has(bonusCanonical)){
      const fb = this.el('feedback');
      fb.textContent = `${bonusCanonical} — already got that bonus one. Keep typing.`;
      fb.className = 'feedback dup';
      return;
    }

    this.el('guess').value = '';
    const fb = this.el('feedback');
    if (canonical){
      this.guessed.add(canonical);
      fb.textContent = `${canonical} — correct!`;
      fb.className = 'feedback good';
      this.renderGuessed();

      if (this.guessed.size >= this.items.length){
        this.end();
        return;
      }
    } else if (bonusCanonical){
      this.guessedBonus.add(bonusCanonical);
      const bNote = this.bonusNoteFor(bonusCanonical);
      fb.textContent = `${bonusCanonical} — correct! (bonus${bNote ? ' — ' + bNote : ''})`;
      fb.className = 'feedback good';
      this.renderGuessed();

      if (this.guessed.size >= this.items.length){
        this.end();
        return;
      }
    } else {
      fb.textContent = `"${raw.trim()}" — not recognized.`;
      fb.className = 'feedback bad';
    }
    this.el('guess').focus();
  }

  renderGuessed(){
    const bonusTally = this.guessedBonus.size ? ` <span style="font-size:14px;color:var(--paper-dim);">+${this.guessedBonus.size} bonus</span>` : '';
    this.el('scoreValue').innerHTML = `${this.guessed.size} <span style="font-size:16px;color:var(--paper-dim);">/ ${this.items.length}</span>${bonusTally}`;
    this.el('guessedCount').textContent = this.guessed.size + this.guessedBonus.size;
    const list = this.preserveOrder
      ? this.items.filter(c => this.guessed.has(c))
      : Array.from(this.guessed).sort((a,b)=>a.localeCompare(b));
    const bonusList = this.bonusItems.filter(c => this.guessedBonus.has(c));
    const container = this.el('guessedList');
    const rows = [
      ...list.map(c => `<div>${c}</div>`),
      ...bonusList.map(c => `<div>${c} <span style="color:var(--paper-dim);">(bonus)</span></div>`)
    ];
    container.innerHTML = rows.length
      ? rows.join('')
      : `<div class="empty-note">Nothing yet — start typing.</div>`;
  }

  getShareResult(){ return { score: this.guessed.size, total: this.items.length, bonus: this.guessedBonus.size }; }

  end(){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('guess').disabled = true;
    this.el('giveupBtn').disabled = true;
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const pct = Math.round((this.guessed.size / this.items.length) * 100);
    const bonusLine = this.guessedBonus.size
      ? ` Plus ${this.guessedBonus.size} bonus.`
      : '';
    this.el('finalScoreLine').textContent = `You named ${this.guessed.size} of ${this.items.length} (${pct}%).${bonusLine}`;

    const sorted = this.preserveOrder ? this.items.slice() : [...this.items].sort((a,b)=>a.localeCompare(b));
    const mainRows = sorted.map(c => {
      const hit = this.guessed.has(c);
      const detail = this.itemDetail ? `${this.itemDetail(c)} ` : '';
      return `<div class="item ${hit ? 'hit' : 'miss'}"><span>${c}</span><span>${detail}${hit ? '✓' : '—'}</span></div>`;
    });
    const bonusRows = this.bonusItems.filter(c => this.guessedBonus.has(c)).map(c => {
      const hit = this.guessedBonus.has(c);
      const bNote = this.bonusNoteFor(c);
      const note = bNote ? ` <span style="color:var(--paper-dim);">— ${bNote}</span>` : '';
      return `<div class="item ${hit ? 'hit' : 'miss'}"><span>${c} <span style="color:var(--paper-dim);">(bonus)</span>${note}</span><span>${hit ? '✓' : '—'}</span></div>`;
    });
    this.el('finalGrid').innerHTML = [...mainRows, ...bonusRows].join('');
  }

  reset(){
    this.guessed = new Set();
    this.guessedBonus = new Set();
    this.timeLeft = this.duration;
    this.running = false;
    this.el('guess').disabled = false;
    this.el('giveupBtn').disabled = false;
    this.el('guess').value = '';
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';
    this.renderGuessed();
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.updateTimerDisplay();
  }
}

/* ============================================================
   FREE-RECALL GAME ENGINE, HINTED VARIANT (e.g. Moons of Jupiter)
   Same rules as FreeRecallGame, but a hint panel is always on screen
   showing a clue for one item you haven't guessed yet. Each item has
   its own unique hint (opts.hints: canonical name -> hint text).
   Whenever the hinted item gets guessed (or the round starts), a new
   hint is drawn at random from whatever's still ungguessed, so a
   fresh, always-a-clue experience runs the whole round.
   ============================================================ */
function hintedFreeRecallHTML(id, title){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin — start the clock</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <h3>${title}</h3>
      <div class="top-row">
        <div class="plate timer" id="${id}-timerPlate">
          <div class="label">time remaining</div>
          <div class="value" id="${id}-timerValue">--:--</div>
        </div>
        <div class="plate">
          <div class="label">score</div>
          <div class="value" id="${id}-scoreValue">0</div>
        </div>
      </div>
      <div class="plate" id="${id}-hintPlate" style="margin-bottom:18px;">
        <div class="label">hint — for something you haven't gotten yet</div>
        <div id="${id}-hintValue" style="font-size:15px; line-height:1.5; color:var(--paper);">—</div>
      </div>
      <div class="entry">
        <input type="text" id="${id}-guess" placeholder="Type an answer…" autocomplete="off">
        <button id="${id}-endBtn" title="End the round now">End round</button>
      </div>
      <div class="feedback" id="${id}-feedback"></div>
      <div class="section-title"><span>Guessed so far</span><span id="${id}-guessedCount">0</span></div>
      <div id="${id}-guessedList" class="guessed-grid">
        <div class="empty-note">Nothing yet — start typing.</div>
      </div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span id="${id}-finalTitle"></span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class HintedFreeRecallGame{
  constructor(opts){
    this.id = opts.id;
    this.title = opts.title;
    this.items = opts.items;          // canonical display list
    this.lookup = opts.lookup;        // normalized-key -> canonical
    this.hints = opts.hints;          // canonical name -> unique hint text
    this.duration = opts.duration;    // seconds
    this.rulesHTML = opts.rulesHTML;
    this.finalTitle = opts.finalTitle;
    this.preserveOrder = !!opts.preserveOrder;

    this.guessed = new Set();
    this.timeLeft = this.duration;
    this.timerId = null;
    this.running = false;
    this.currentHintItem = null;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = hintedFreeRecallHTML(this.id, this.title);
    document.getElementById(`${this.id}-rules`).innerHTML = `
      &middot; ${minutesLabel(this.duration)} on the clock, starting when you hit begin<br>
      &middot; A hint for something you haven't found yet is always shown — get that one and a new hint appears<br>
      ${this.rulesHTML}
    `;
    document.getElementById(`${this.id}-finalTitle`).textContent = this.finalTitle;
    const metaEl = document.getElementById(`${this.id}-meta`);
    if (metaEl) metaEl.textContent = minutesLabel(this.duration);

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('endBtn').addEventListener('click', () => this.end());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown', e => { if (e.key === 'Enter') this.submit(); });
    this.el('guess').addEventListener('input', () => {
      if (!this.running) return;
      const key = normalize(this.el('guess').value);
      if (key && this.lookup[key]) this.submit();
    });

    this.updateTimerDisplay();
  }

  // Pick a fresh hint for a random item that hasn't been guessed yet.
  // Avoids repeating the same item's hint twice in a row when another
  // choice is available.
  pickNewHint(){
    const remaining = this.items.filter(c => !this.guessed.has(c));
    if (!remaining.length){
      this.currentHintItem = null;
      this.el('hintValue').textContent = 'You found them all!';
      return;
    }
    let pool = remaining;
    if (remaining.length > 1 && this.currentHintItem){
      const others = remaining.filter(c => c !== this.currentHintItem);
      if (others.length) pool = others;
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.currentHintItem = pick;
    this.el('hintValue').textContent = this.hints[pick] || '—';
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.timeLeft = this.duration;
    this.updateTimerDisplay();
    this.pickNewHint();
    this.el('guess').disabled = false;
    this.el('guess').focus();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  tick(){
    this.timeLeft--;
    this.updateTimerDisplay();
    if (this.timeLeft <= 0) this.end();
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 60);
  }

  submit(){
    if (!this.running) return;
    const raw = this.el('guess').value;
    if (!raw.trim()) return;
    const key = normalize(raw);
    const canonical = this.lookup[key];

    if (canonical && this.guessed.has(canonical)){
      const fb = this.el('feedback');
      fb.textContent = `${canonical} — already got that one. Keep typing.`;
      fb.className = 'feedback dup';
      return;
    }

    this.el('guess').value = '';
    const fb = this.el('feedback');
    if (canonical){
      this.guessed.add(canonical);
      fb.textContent = `${canonical} — correct!`;
      fb.className = 'feedback good';
      this.renderGuessed();

      if (this.guessed.size >= this.items.length){
        this.end();
        return;
      }
      // Only draw a new hint if the item the hint pointed to just got found;
      // otherwise the existing hint is still unsolved and stays on screen.
      if (canonical === this.currentHintItem) this.pickNewHint();
    } else {
      fb.textContent = `"${raw.trim()}" — not recognized.`;
      fb.className = 'feedback bad';
    }
    this.el('guess').focus();
  }

  renderGuessed(){
    this.el('scoreValue').innerHTML = `${this.guessed.size} <span style="font-size:16px;color:var(--paper-dim);">/ ${this.items.length}</span>`;
    this.el('guessedCount').textContent = this.guessed.size;
    const list = this.preserveOrder
      ? this.items.filter(c => this.guessed.has(c))
      : Array.from(this.guessed).sort((a,b)=>a.localeCompare(b));
    const container = this.el('guessedList');
    container.innerHTML = list.length
      ? list.map(c => `<div>${c}</div>`).join('')
      : `<div class="empty-note">Nothing yet — start typing.</div>`;
  }

  getShareResult(){ return { score: this.guessed.size, total: this.items.length }; }

  end(){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('guess').disabled = true;
    this.el('endBtn').disabled = true;
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const pct = Math.round((this.guessed.size / this.items.length) * 100);
    this.el('finalScoreLine').textContent = `You named ${this.guessed.size} of ${this.items.length} (${pct}%).`;

    const sorted = this.preserveOrder ? this.items.slice() : [...this.items].sort((a,b)=>a.localeCompare(b));
    this.el('finalGrid').innerHTML = sorted.map(c => {
      const hit = this.guessed.has(c);
      return `<div class="item ${hit ? 'hit' : 'miss'}"><span>${c}</span><span>${hit ? '✓' : '—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.guessed = new Set();
    this.timeLeft = this.duration;
    this.running = false;
    this.currentHintItem = null;
    this.el('guess').disabled = false;
    this.el('endBtn').disabled = false;
    this.el('guess').value = '';
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';
    this.el('hintValue').textContent = '—';
    this.renderGuessed();
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.updateTimerDisplay();
  }
}

/* ============================================================
   Data: US presidents (chronological, by term)
   Grover Cleveland and Donald Trump each served two non-consecutive
   terms, so each appears twice in the chronological list below.
   ============================================================ */

class PresidentsRecallGame{
  constructor(opts){
    this.id = opts.id;
    this.title = opts.title;
    this.terms = opts.terms;                 // [[name, years], ...] chronological, names may repeat
    this.names = [...new Set(this.terms.map(t => t[0]))];
    this.lookup = opts.lookup;                // normalized-key -> array of canonical names
    this.duration = opts.duration;
    this.rulesHTML = opts.rulesHTML;
    this.finalTitle = opts.finalTitle;
    this.peopleLabel = opts.peopleLabel || 'presidents';
    this.termLabel = opts.termLabel || 'terms';   // noun for the second count in the results line
    this.flags = opts.flags || null;          // optional { name: flagcdn code } — shown beside names in the results list

    this.guessed = new Set();
    this.timeLeft = this.duration;
    this.timerId = null;
    this.running = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = freeRecallHTML(this.id, this.title);
    document.getElementById(`${this.id}-rules`).innerHTML = `
      &middot; ${minutesLabel(this.duration)} on the clock, starting when you hit begin<br>
      ${this.rulesHTML}
    `;
    document.getElementById(`${this.id}-finalTitle`).textContent = this.finalTitle;
    const metaEl = document.getElementById(`${this.id}-meta`);
    if (metaEl) metaEl.textContent = minutesLabel(this.duration);

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('giveupBtn').addEventListener('click', () => this.end());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown', e => { if (e.key === 'Enter') this.submit(); });
    this.el('guess').addEventListener('input', () => {
      if (!this.running) return;
      const key = normalize(this.el('guess').value);
      if (key && this.lookup[key]) this.submit();
    });

    this.updateTimerDisplay();
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.timeLeft = this.duration;
    this.updateTimerDisplay();
    this.el('guess').disabled = false;
    this.el('guess').focus();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  tick(){
    this.timeLeft--;
    this.updateTimerDisplay();
    if (this.timeLeft <= 0) this.end();
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 60);
  }

  submit(){
    if (!this.running) return;
    const raw = this.el('guess').value;
    if (!raw.trim()) return;
    const key = normalize(raw);
    const matches = this.lookup[key];
    const fb = this.el('feedback');

    if (!matches){
      this.el('guess').value = '';
      fb.textContent = `"${raw.trim()}" — not recognized.`;
      fb.className = 'feedback bad';
      this.el('guess').focus();
      return;
    }

    const fresh = matches.filter(name => !this.guessed.has(name));

    if (fresh.length === 0){
      fb.textContent = matches.length > 1
        ? `Already got ${matches.join(' and ')} — keep typing.`
        : `${matches[0]} — already got that one. Keep typing.`;
      fb.className = 'feedback dup';
      return;
    }

    this.el('guess').value = '';
    fresh.forEach(name => this.guessed.add(name));
    fb.textContent = fresh.length > 1
      ? `${fresh.join(' and ')} — both correct!`
      : `${fresh[0]} — correct!`;
    fb.className = 'feedback good';
    this.renderGuessed();

    if (this.guessed.size >= this.names.length){
      this.end();
      return;
    }
    this.el('guess').focus();
  }

  renderGuessed(){
    const hitTerms = this.terms.filter(([name]) => this.guessed.has(name));
    this.el('scoreValue').innerHTML = `${hitTerms.length} <span style="font-size:16px;color:var(--paper-dim);">/ ${this.terms.length}</span>`;
    this.el('guessedCount').textContent = this.guessed.size;
    const container = this.el('guessedList');
    container.innerHTML = hitTerms.length
      ? hitTerms.map(([name, years]) => `<div>${name} <span style="color:var(--paper-dim);">(${years})</span></div>`).join('')
      : `<div class="empty-note">Nothing yet — start typing.</div>`;
  }

  getShareResult(){ return { score: this.guessed.size, total: this.names.length }; }

  end(){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('guess').disabled = true;
    this.el('giveupBtn').disabled = true;
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const hitTerms = this.terms.filter(([name]) => this.guessed.has(name)).length;
    const pct = Math.round((hitTerms / this.terms.length) * 100);
    this.el('finalScoreLine').textContent = `You named ${this.guessed.size} of ${this.names.length} ${this.peopleLabel} — ${hitTerms} of ${this.terms.length} ${this.termLabel} (${pct}%).`;

    this.el('finalGrid').innerHTML = this.terms.map(([name, years]) => {
      const hit = this.guessed.has(name);
      const code = this.flags && this.flags[name];
      const flag = code
        ? `<img class="flag-thumb champ-flag" src="https://flagcdn.com/w40/${code}.png" srcset="https://flagcdn.com/w80/${code}.png 2x" alt="" loading="lazy"> `
        : '';
      return `<div class="item ${hit ? 'hit' : 'miss'}"><span>${flag}${name} <span style="color:var(--paper-dim);">(${years})</span></span><span>${hit ? '✓' : '—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.guessed = new Set();
    this.timeLeft = this.duration;
    this.running = false;
    this.el('guess').disabled = false;
    this.el('giveupBtn').disabled = false;
    this.el('guess').value = '';
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';
    this.renderGuessed();
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.updateTimerDisplay();
  }
}

/* ============================================================
   PROMPTED QUIZ ENGINE (generic: state->abbreviation, country->capital, etc.)
   ============================================================ */

function quizHTML(id, promptLabel, mode, maxLength=2, hasHints=false){
  const inputAttrs = mode === 'short' ? `maxlength="${maxLength}"` : '';
  const rowClass = mode === 'short' ? 'quiz-input-row short' : 'quiz-input-row text';
  const isImage = mode === 'flag' || mode === 'image';
  const placeholder = mode === 'flag' ? 'placeholder="Type the country…"'
    : mode === 'image' ? 'placeholder="Type the name…"' : '';
  const promptBlock = isImage
    ? `<div class="quiz-prompt flag-prompt${mode === 'image' ? ' image-prompt' : ''}">
        <div class="prompt-label">${promptLabel}</div>
        <img class="flag-image" id="${id}-promptValue" alt="${mode === 'image' ? 'Picture to identify' : 'Flag to identify'}" src="">
      </div>`
    : `<div class="quiz-prompt">
        <div class="prompt-label">${promptLabel}</div>
        <div class="prompt-value" id="${id}-promptValue">—</div>
      </div>`;
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin — start the clock</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate timer" id="${id}-timerPlate">
          <div class="label">time remaining</div>
          <div class="value" id="${id}-timerValue">--:--</div>
        </div>
        <div class="plate">
          <div class="label">score</div>
          <div class="value" id="${id}-scoreValue">0</div>
        </div>
        <div class="plate">
          <div class="label">remaining</div>
          <div class="value" id="${id}-progressValue">0</div>
        </div>
      </div>

      ${promptBlock}
      <div class="${rowClass}">
        <input type="text" id="${id}-guess" ${inputAttrs} ${placeholder} autocomplete="off">
      </div>
      ${hasHints ? `<div class="prompt-hint" id="${id}-hint" aria-live="polite"></div>` : ''}
      <div class="feedback" id="${id}-feedback" style="text-align:center;"></div>
      <div style="text-align:center;">
        ${hasHints ? `<button id="${id}-hintBtn" title="Show the first letter and the symbol">Hint</button>` : ''}
        <button id="${id}-skipBtn">Skip</button>
        <button id="${id}-endBtn" title="End the round now">End round</button>
      </div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span id="${id}-finalRollLabel"></span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

// True when a and b differ by at most one inserted, deleted or substituted
// letter, or by one swapped adjacent pair (the usual typing slips).
function withinOneEdit(a, b){
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb){
    return a.slice(i + 1) === b.slice(i + 1)
      || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

class PromptQuiz{
  constructor(opts){
    this.id = opts.id;
    this.pairs = opts.pairs; // [{ prompt, answer, aliases: [] }, ...]
    this.duration = opts.duration;
    this.rulesHTML = opts.rulesHTML;
    this.promptLabel = opts.promptLabel;
    this.finalRollLabel = opts.finalRollLabel;
    this.mode = opts.mode || 'text'; // 'short' (fixed-length codes) or 'text' (free text)
    this.maxLength = opts.maxLength || 2;
    // Optional: ask only this many items per round, drawn at random from `pairs`
    // (so a big pool stays fresh across plays). Omit to ask every pair, as before.
    this.sampleSize = opts.sampleSize || null;
    // Optional, used with sampleSize: pickRound(pairs) returns the indices to
    // ask, in order (e.g. to fix the difficulty mix of each round).
    this.pickRound = opts.pickRound || null;
    // Optional: forgive a single typo (one wrong/missing/extra letter, or two
    // swapped letters) in answers of 7+ letters. Only applied when the player
    // presses Enter, so the auto-submit-as-you-type check stays exact.
    this.fuzzy = !!opts.fuzzy;
    // Optional pair fields (used by emoji-puzzle quizzes such as Elemoji):
    //   sub  - a smaller line of text shown under the main prompt
    //   hint - text revealed by the Hint button (the button only exists when
    //          at least one pair has a hint). Hints never affect the score.
    this.hasHints = this.pairs.some(p => p.hint);

    this.queue = [];    // remaining pair-indices still to answer correctly
    this.roundIdx = []; // indices into `pairs` used in the current round
    this.score = 0;
    this.results = {}; // prompt -> true (only set once answered correctly)
    this.timeLeft = this.duration;
    this.timerId = null;
    this.running = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = quizHTML(this.id, this.promptLabel, this.mode, this.maxLength, this.hasHints);
    document.getElementById(`${this.id}-rules`).innerHTML = `
      &middot; ${minutesLabel(this.duration)} on the clock, starting when you hit begin<br>
      ${this.rulesHTML}
    `;
    document.getElementById(`${this.id}-finalRollLabel`).textContent = this.finalRollLabel;
    const metaEl = document.getElementById(`${this.id}-meta`);
    if (metaEl) metaEl.textContent = minutesLabel(this.duration);

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('endBtn').addEventListener('click', () => this.end());
    this.el('skipBtn').addEventListener('click', () => this.skip());
    if (this.hasHints) this.el('hintBtn').addEventListener('click', () => this.showHint());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown', e => { if (e.key === 'Enter') this.checkAnswer(true); });
    this.el('guess').addEventListener('input', () => {
      if (!this.running) return;
      const val = this.el('guess').value;
      if (this.mode === 'short'){
        if (val.trim().length >= this.maxLength) this.checkAnswer(false);
      } else {
        const key = normalize(val);
        if (key && this.acceptedKeys().includes(key)) this.checkAnswer(false);
      }
    });

    this.updateTimerDisplay();
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.timeLeft = this.duration;
    this.score = 0;
    this.results = {};
    const all = shuffled(this.pairs.map((_,i)=>i));
    this.roundIdx = !this.sampleSize ? all
      : this.pickRound ? this.pickRound(this.pairs)
      : all.slice(0, this.sampleSize);
    this.queue = this.roundIdx.slice();
    this.updateTimerDisplay();
    this.showPrompt();
    this.el('guess').disabled = false;
    this.el('guess').focus();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  tick(){
    this.timeLeft--;
    this.updateTimerDisplay();
    if (this.timeLeft <= 0) this.end();
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 60);
  }

  currentPair(){ return this.pairs[this.queue[0]]; }
  acceptedKeys(){
    const p = this.currentPair();
    return [p.answer, ...(p.aliases || [])].map(normalize);
  }

  showPrompt(){
    if (this.queue.length === 0){ this.end(); return; }
    const { prompt, sub } = this.currentPair();
    if (this.mode === 'flag' || this.mode === 'image'){
      this.el('promptValue').src = prompt;
    } else if (sub){
      const pv = this.el('promptValue');
      pv.textContent = '';
      const main = document.createElement('span');
      main.className = 'prompt-main';
      main.textContent = prompt;
      const subEl = document.createElement('span');
      subEl.className = 'prompt-sub';
      subEl.textContent = sub;
      pv.append(main, subEl);
    } else {
      this.el('promptValue').textContent = prompt;
    }
    if (this.hasHints){
      this.el('hint').textContent = '';
      this.el('hintBtn').disabled = !this.currentPair().hint;
    }
    this.el('progressValue').textContent = this.queue.length;
    this.el('guess').value = '';
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';
  }

  checkAnswer(fromEnter){
    if (!this.running) return;
    const { prompt, answer } = this.currentPair();
    const typed = this.el('guess').value.trim();
    if (!typed) return;
    const key = normalize(typed);
    const typoOk = fromEnter && this.fuzzy
      && this.acceptedKeys().some(k => k.length >= 7 && withinOneEdit(key, k));
    if (this.acceptedKeys().includes(key) || typoOk){
      this.results[prompt] = true;
      this.score++;
      this.el('scoreValue').textContent = this.score;
      this.el('feedback').textContent = `${answer} — correct!`;
      this.el('feedback').className = 'feedback good';
      this.queue.shift();
      setTimeout(() => this.showPrompt(), 150);
    } else if (fromEnter || (this.mode === 'short' && typed.length >= this.maxLength)){
      this.el('feedback').textContent = `Not quite — try again or skip.`;
      this.el('feedback').className = 'feedback bad';
      this.el('guess').value = '';
    }
  }

  showHint(){
    if (!this.running || !this.hasHints) return;
    const { hint } = this.currentPair();
    if (hint) this.el('hint').textContent = hint;
    this.el('guess').focus();
  }

  skip(){
    if (!this.running) return;
    // Send the current item to the back of the queue so it comes back around
    // after the rest, instead of ending the round.
    const idx = this.queue.shift();
    this.queue.push(idx);
    this.showPrompt();
  }

  getShareResult(){ return { score: this.score, total: this.roundIdx.length }; }

  end(){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('guess').disabled = true;
    this.el('endBtn').disabled = true;
    this.el('skipBtn').disabled = true;
    if (this.hasHints) this.el('hintBtn').disabled = true;
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const roundPairs = this.roundIdx.map(i => this.pairs[i]);
    const pct = Math.round((this.score / roundPairs.length) * 100);
    this.el('finalScoreLine').textContent = `You got ${this.score} of ${roundPairs.length} correct (${pct}%).`;

    const isImage = this.mode === 'flag' || this.mode === 'image';
    const sortOf = p => isImage ? p.answer : (p.label || p.prompt);
    const sorted = [...roundPairs].sort((a,b)=>sortOf(a).localeCompare(sortOf(b)));
    this.el('finalGrid').innerHTML = sorted.map(({prompt, answer, label: label_}) => {
      const hit = this.results[prompt] === true;
      const label = this.mode === 'flag'
        ? `<img class="flag-thumb" src="${prompt}" alt="${answer} flag">`
        : this.mode === 'image'
        ? `<img class="flag-thumb image-thumb" src="${prompt}" alt="${answer}">`
        : (label_ || prompt);
      return `<div class="item ${hit ? 'hit' : 'miss'}"><span>${label}</span><span>${answer} ${hit ? '✓' : '—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.running = false;
    clearInterval(this.timerId);
    this.timeLeft = this.duration;
    this.score = 0;
    this.results = {};
    this.queue = [];
    this.roundIdx = [];
    this.el('guess').disabled = false;
    this.el('endBtn').disabled = false;
    this.el('skipBtn').disabled = false;
    if (this.hasHints){ this.el('hintBtn').disabled = false; this.el('hint').textContent = ''; }
    this.el('scoreValue').textContent = '0';
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.updateTimerDisplay();
  }
}

/* ============================================================
   MULTIPLE-CHOICE PROMPT QUIZ ENGINE (e.g. Moons of Jupiter)
   Each question shows a clue plus 4 options: the correct answer and
   3 distractors drawn at random from opts.distractorPool (which should
   contain only real members of the category). Alternatively, a pair can
   carry its own `distractors` array (hand-written wrong answers tailored to
   that one question) — used for mixed-subject quizzes where no shared pool
   makes sense. A pair may also carry a short `label`, shown in the end-of-round
   results grid in place of the (possibly long) prompt. There is no skip — the
   question stays up until the correct option is picked. Wrong picks are
   disabled and struck out; a question only scores if it is answered
   correctly on the FIRST try. The round ends when every question is
   answered, the timer runs out, or you end it.
   ============================================================ */
function multipleChoiceHTML(id, promptLabel){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin — start the clock</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate timer" id="${id}-timerPlate">
          <div class="label">time remaining</div>
          <div class="value" id="${id}-timerValue">--:--</div>
        </div>
        <div class="plate">
          <div class="label">score</div>
          <div class="value" id="${id}-scoreValue">0</div>
        </div>
        <div class="plate">
          <div class="label">remaining</div>
          <div class="value" id="${id}-progressValue">0</div>
        </div>
      </div>

      <div class="quiz-prompt">
        <div class="prompt-label">${promptLabel}</div>
        <div class="prompt-value mc-clue" id="${id}-promptValue">—</div>
      </div>
      <div class="mc-options" id="${id}-options"></div>
      <div class="feedback" id="${id}-feedback" style="text-align:center;"></div>
      <div style="text-align:center;">
        <button id="${id}-endBtn" title="End the round now">End round</button>
      </div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span id="${id}-finalRollLabel"></span><span>Correct on first try in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class MultipleChoiceQuiz{
  constructor(opts){
    this.id = opts.id;
    this.pairs = opts.pairs;                     // [{ prompt, answer, distractors?, label? }, ...]
    this.distractorPool = opts.distractorPool || [];   // real members of the category (optional if every pair has its own distractors)
    this.optionCount = opts.optionCount || 4;
    this.duration = opts.duration;
    this.rulesHTML = opts.rulesHTML;
    this.promptLabel = opts.promptLabel;
    this.finalRollLabel = opts.finalRollLabel;
    // Optional: ask only this many questions per round, drawn at random from
    // `pairs` (so a big pool of clues stays fresh across plays). Omit to ask
    // every pair, as before.
    this.questionCount = opts.questionCount || null;
    // Optional: a fixed list of choices shown on EVERY question, in this order
    // (not shuffled) as a compact grid — e.g. all ten decades. When set,
    // distractors / distractorPool / optionCount are ignored.
    this.fixedOptions = opts.fixedOptions || null;

    this.queue = [];
    this.roundIdx = [];     // indices into `pairs` used in the current round
    this.score = 0;
    this.results = {};      // prompt -> true (only if right on first try)
    this.missed = false;    // has the current question already had a wrong pick?
    this.locked = false;    // true while the "correct!" flash is showing
    this.timeLeft = this.duration;
    this.timerId = null;
    this.running = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = multipleChoiceHTML(this.id, this.promptLabel);
    document.getElementById(`${this.id}-rules`).innerHTML = `
      &middot; ${minutesLabel(this.duration)} on the clock, starting when you hit begin<br>
      ${this.rulesHTML}
    `;
    document.getElementById(`${this.id}-finalRollLabel`).textContent = this.finalRollLabel;
    const metaEl = document.getElementById(`${this.id}-meta`);
    if (metaEl) metaEl.textContent = minutesLabel(this.duration);

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('endBtn').addEventListener('click', () => this.end());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.updateTimerDisplay();
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.timeLeft = this.duration;
    this.score = 0;
    this.results = {};
    const all = shuffled(this.pairs.map((_,i)=>i));
    this.roundIdx = this.questionCount ? all.slice(0, this.questionCount) : all;
    this.queue = this.roundIdx.slice();
    this.updateTimerDisplay();
    this.showPrompt();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  tick(){
    this.timeLeft--;
    this.updateTimerDisplay();
    if (this.timeLeft <= 0) this.end();
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 60);
  }

  currentPair(){ return this.pairs[this.queue[0]]; }

  showPrompt(){
    if (this.queue.length === 0){ this.end(); return; }
    const { prompt, answer, distractors: own } = this.currentPair();
    this.missed = false;
    this.locked = false;

    // Correct answer + (optionCount-1) distinct distractors: either this
    // question's own hand-written ones, or random picks from the shared pool.
    let options;
    if (this.fixedOptions){
      options = this.fixedOptions.slice();
    } else {
      const candidates = (own && own.length) ? own : this.distractorPool;
      const distractors = shuffled(candidates.filter(n => n !== answer)).slice(0, this.optionCount - 1);
      options = shuffled([answer, ...distractors]);
    }

    this.el('promptValue').textContent = prompt;
    this.el('progressValue').textContent = this.queue.length;
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';

    const box = this.el('options');
    box.innerHTML = '';
    box.classList.toggle('mc-grid', !!this.fixedOptions);
    options.forEach(name => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mc-option';
      btn.textContent = name;
      btn.addEventListener('click', () => this.choose(btn, name));
      box.appendChild(btn);
    });
  }

  choose(btn, name){
    if (!this.running || this.locked || btn.disabled) return;
    const { prompt, answer } = this.currentPair();
    if (name === answer){
      this.locked = true;
      btn.classList.add('correct');
      if (!this.missed){
        this.results[prompt] = true;
        this.score++;
        this.el('scoreValue').textContent = this.score;
      }
      this.el('feedback').textContent = this.missed ? `${answer} — got it.` : `${answer} — correct!`;
      this.el('feedback').className = this.missed ? 'feedback dup' : 'feedback good';
      this.queue.shift();
      setTimeout(() => { if (this.running) this.showPrompt(); }, 700);
    } else {
      this.missed = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      this.el('feedback').textContent = 'Not quite — pick again.';
      this.el('feedback').className = 'feedback bad';
    }
  }

  getShareResult(){ return { score: this.score, total: this.roundIdx.length }; }

  end(){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('endBtn').disabled = true;
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const roundPairs = this.roundIdx.map(i => this.pairs[i]);
    const pct = Math.round((this.score / roundPairs.length) * 100);
    this.el('finalScoreLine').textContent = `You got ${this.score} of ${roundPairs.length} correct on the first try (${pct}%).`;

    const shown = p => p.label || p.prompt;
    const sorted = [...roundPairs].sort((a,b)=>shown(a).localeCompare(shown(b)));
    this.el('finalGrid').innerHTML = sorted.map(p => {
      const { prompt, answer } = p;
      const hit = this.results[prompt] === true;
      return `<div class="item ${hit ? 'hit' : 'miss'}"><span>${shown(p)}</span><span>${answer} ${hit ? '✓' : '—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.running = false;
    clearInterval(this.timerId);
    this.timeLeft = this.duration;
    this.score = 0;
    this.results = {};
    this.queue = [];
    this.roundIdx = [];
    this.el('endBtn').disabled = false;
    this.el('scoreValue').textContent = '0';
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.updateTimerDisplay();
  }
}

/* ============================================================
   STATE MAP QUIZ
   Uses us-atlas state boundaries derived from U.S. Census Bureau
   cartographic boundaries, rendered with d3.geoAlbersUsa.
   ============================================================ */

function stateMapHTML(id, cfg={}){
  const N=cfg.count||50, noun=cfg.noun||'state', nounPl=cfg.nounPlural||'states', region=cfg.regionLabel||'the United States', allLabel=cfg.allLabel||'All 50 states', vb=cfg.viewBox||'0 0 975 610';
  const Cap=noun.charAt(0).toUpperCase()+noun.slice(1);
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);">
          &middot; ${cfg.sampleNote ? cfg.sampleNote : `${N} ${nounPl} appear one at a time in random order`}<br>
          &middot; ${cfg.highlightNote || `A single ${noun} is highlighted on the map — name it`}<br>
          &middot; Type the full ${noun} name; common spelling variations are accepted<br>
          &middot; No clock — take your time and see how many you can get
        </div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">score</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">progress</div><div class="value" id="${id}-progressValue">0 / ${N}</div></div>
      </div>
      <div class="map-question">
        <div class="label">${cfg.questionLabel || `which ${noun} is highlighted?`}</div>
        <h3>Name this ${noun}</h3>
      </div>
      <div class="state-map-wrap">
        <svg class="state-map" id="${id}-map" viewBox="${vb}" role="img" aria-label="${cfg.ariaLabel || `Map of ${region} with one highlighted ${noun}`}"></svg>
      </div>
      <div class="map-progress" id="${id}-progressText"></div>
      <div class="map-answer-row">
        <input type="text" id="${id}-guess" placeholder="Type the ${noun} name…" autocomplete="off" spellcheck="false">
        <button class="btn-primary" id="${id}-submitBtn">Submit</button>
      </div>
      <div class="map-feedback" id="${id}-feedback"></div>
      <div class="map-next-row"><button id="${id}-nextBtn" style="display:none;">Next ${noun} &rarr;</button></div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>${allLabel}</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class StateMapQuiz{
  constructor(opts){
    this.opts=opts;
    this.id=opts.id; this.states=opts.states; this.cfg=opts.cfg||{}; this.sampleSize=opts.sampleSize||null; this.roundStates=this.states; this.N=this.sampleSize||this.states.length; this.noun=this.cfg.noun||'state'; this.nounPl=this.cfg.nounPlural||'states';
    this.lookup=opts.lookup||null; this.loader=opts.loader||null; this.mapNames=null; this.path=null;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=stateMapHTML(this.id,{...this.cfg,count:this.N});
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('submitBtn').addEventListener('click',()=>this.submit());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown',e=>{ if(e.key==='Enter') this.answered ? this.next() : this.submit(); });
    this.loadMap();
  }

  async loadMap(){
    try{
      let features, path;
      if(this.loader){ ({features,path}=await this.loader()); }
      else{
        const us=await d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json');
        features=topojson.feature(us,us.objects.states).features;
        path=d3.geoPath(d3.geoAlbersUsa().scale(1300).translate([487.5,305]));
      }
      this.path=path; this.mapNames=new Set(features.map(f=>f.properties.name));
      d3.select(this.el('map')).selectAll('path').data(features).join('path')
        .attr('class','state').attr('d',path).attr('data-name',d=>d.properties.name);
      this.mapReady=true;
      if(this.queue.length) this.renderTarget();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    if(this.sampleSize){
      // Only countries actually drawn on the map are eligible, so every prompt has a visible target.
      const pool=this.mapNames?this.states.filter(s=>this.mapNames.has(s)):this.states;
      this.queue=shuffled(pool).slice(0,this.sampleSize);
    } else this.queue=shuffled(this.states);
    this.roundStates=this.queue.slice(); this.N=this.queue.length;
    this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0'; this.showQuestion();
  }

  showQuestion(){
    this.answered=false;
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`${this.noun.charAt(0).toUpperCase()+this.noun.slice(1)} ${this.idx+1} of ${this.N}`;
    this.el('guess').value=''; this.el('guess').disabled=false; this.el('submitBtn').style.display='inline-block'; this.el('nextBtn').style.display='none';
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback'; this.renderTarget(); this.el('guess').focus();
  }

  clearRing(){ d3.select(this.el('map')).selectAll('.target-ring').remove(); }

  // Tiny countries are only a few pixels wide on a world map, so circle the target.
  drawRing(target){
    this.clearRing();
    if(!this.cfg.ringSmall) return;
    const node=d3.select(this.el('map')).selectAll('.state').filter(d=>d.properties.name===target).datum();
    if(!node) return;
    const [[x0,y0],[x1,y1]]=this.path.bounds(node);
    if(Math.max(x1-x0,y1-y0)>=this.cfg.ringSmall) return;
    d3.select(this.el('map')).append('circle').attr('class','target-ring')
      .attr('cx',(x0+x1)/2).attr('cy',(y0+y1)/2).attr('r',14);
  }

  renderTarget(){
    if(!this.mapReady || !this.queue.length) return;
    const target=this.queue[this.idx];
    this.drawRing(target);
    d3.select(this.el('map')).selectAll('.state')
      .classed('target',d=>d.properties.name===target)
      .classed('correct',d=>this.answers.some(a=>a.state===d.properties.name && a.isCorrect))
      .classed('wrong',false);
  }

  submit(){
    if(this.answered) return;
    const raw=this.el('guess').value.trim(); if(!raw) return;
    const target=this.queue[this.idx]; const isCorrect=(this.lookup?this.lookup[normalize(raw)]:normalize(raw))===(this.lookup?target:normalize(target));
    this.answered=true; this.clearRing(); if(isCorrect) this.score++; this.answers.push({state:target,yourAnswer:raw,isCorrect});
    this.el('scoreValue').textContent=this.score; this.el('guess').disabled=true; this.el('submitBtn').style.display='none';
    this.el('feedback').textContent=isCorrect ? `${target} — correct!` : `Not quite — the answer is ${target}.`;
    this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`;
    d3.select(this.el('map')).selectAll('.state')
      .classed('target',false)
      .classed('correct',d=>this.answers.some(a=>a.state===d.properties.name && a.isCorrect))
      .classed('wrong',d=>d.properties.name===target && !isCorrect);
    if(isCorrect){
      // Correct guess: go straight to the next item (no Next button), keeping the "correct" message up.
      const {textContent,className}=this.el('feedback');
      this.next();
      Object.assign(this.el('feedback'),{textContent,className});
      return;
    }
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : `Next ${this.noun} →`; this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){ if(!this.answered) return; this.idx++; if(this.idx>=this.queue.length){ this.end(); return; } this.showQuestion(); }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You identified ${this.score} of ${this.N} ${this.nounPl} (${Math.round(this.score/this.N*100)}%).`;
    const byState=new Map(this.answers.map(a=>[a.state,a]));
    this.el('finalGrid').innerHTML=this.roundStates.slice().sort((a,b)=>a.localeCompare(b)).map(state=>{
      const a=byState.get(state), hit=a?.isCorrect;
      return `<div class="item ${hit?'hit':'miss'}"><span>${state}</span><span>${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.clearRing();
    if(this.mapReady) d3.select(this.el('map')).selectAll('.state').attr('class','state');
  }
}

/* ============================================================
   COUNTRY OUTLINE QUIZ  (puzzle-piece variant of "On the Map: World")
   Same rules/scoring as StateMapQuiz, but instead of highlighting a country
   on the world map, only that country's outline is shown, re-projected and
   scaled so it fills (roughly) the same square regardless of real-world size.
   ============================================================ */
class CountryOutlineQuiz extends StateMapQuiz{
  constructor(opts){
    super(opts);
    this.S=opts.boxSize||400;        // square side, in SVG units
    this.pad=opts.boxPadding||24;
    this.gapDeg=opts.gapDeg||6;      // pieces further than this from the main landmass are dropped
    this.shapeCache=new Map();
    const svg=this.el('map'); svg.style.maxWidth='460px'; svg.style.margin='0 auto';
  }

  async loadMap(){
    try{
      const o=this.opts, known=new Set(this.states), fixes=o.nameFixes||{}, lookup=this.lookup||{};
      const world=await d3.json(o.topoUrl||'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json');
      this.groups=new Map();   // canonical name -> [features]  (e.g. Somalia + Somaliland)
      topojson.feature(world,world.objects.countries).features.forEach(f=>{
        const raw=f.properties.name; if(raw==='Antarctica'||raw==='Fr. S. Antarctic Lands') return;
        const name=fixes[raw]||lookup[normalize(raw)];
        if(!known.has(name)) return;
        if(!this.groups.has(name)) this.groups.set(name,[]);
        this.groups.get(name).push(f);
      });
      this.mapNames=new Set(this.groups.keys());
      this.mapReady=true;
      if(this.queue.length) this.renderTarget();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  // Split the country into polygons and keep the main landmass plus nearby islands,
  // so far-flung territories (Hawaii, French Guiana, Svalbard…) don't shrink the outline.
  shapeFor(name){
    if(this.shapeCache.has(name)) return this.shapeCache.get(name);
    let polys=[];
    this.groups.get(name).forEach(f=>{
      const g=f.geometry;
      (g.type==='Polygon'?[g.coordinates]:g.coordinates).forEach(c=>{
        const feature={type:'Feature',properties:{name},geometry:{type:'Polygon',coordinates:c}};
        polys.push({feature,area:d3.geoArea(feature),centroid:d3.geoCentroid(feature)});
      });
    });
    // Countries whose famous outline excludes remote pieces that would otherwise chain on via small islands.
    const MAINLAND={
      'United States':c=>c[1]>24&&c[1]<50&&c[0]>-126&&c[0]<-66,   // contiguous 48 only
      'Norway':c=>c[1]<72&&c[0]>3                                  // no Svalbard / Jan Mayen
    };
    if(MAINLAND[name]){ const c=polys.filter(p=>MAINLAND[name](p.centroid)); if(c.length) polys=c; }
    polys.sort((a,b)=>b.area-a.area);
    const total=polys.reduce((t,p)=>t+p.area,0);
    polys=polys.filter((p,i)=>i===0||p.area>=total*0.0002);   // drop specks
    polys.forEach(p=>{   // thin the outer ring by spatial spacing (not index) so no close approach is skipped
      const ring=p.feature.geometry.coordinates[0], step=this.gapDeg*Math.PI/180/4;
      p.pts=[ring[0]]; let last=ring[0];
      for(const v of ring){ if(d3.geoDistance(last,v)>step){ p.pts.push(v); last=v; } }
    });
    // Countries made of widely separated main landmasses need a larger link distance
    // (e.g. Malaysia: peninsula and Borneo are ~5.5° apart across the South China Sea).
    const GAP_OVERRIDE={'Malaysia':12};
    const gap=(GAP_OVERRIDE[name]||this.gapDeg)*Math.PI/180;
    const near=(a,b)=>a.pts.some(x=>b.pts.some(y=>d3.geoDistance(x,y)<gap));
    const kept=[polys[0]], rest=polys.slice(1); let frontier=[polys[0]];
    while(frontier.length&&rest.length){
      const next=[];
      for(let i=rest.length-1;i>=0;i--){
        if(frontier.some(k=>near(k,rest[i]))){ next.push(rest[i]); rest.splice(i,1); }
      }
      kept.push(...next); frontier=next;
    }
    const features=kept.map(p=>p.feature);
    const fc={type:'FeatureCollection',features};
    const [lon]=d3.geoCentroid(fc);
    const projection=d3.geoMercator().rotate([-lon,0])
      .fitExtent([[this.pad,this.pad],[this.S-this.pad,this.S-this.pad]],fc);
    const shape={features,path:d3.geoPath(projection)};
    this.shapeCache.set(name,shape);
    return shape;
  }

  drawRing(){}   // not needed — the country always fills the square

  renderTarget(){
    if(!this.mapReady||!this.queue.length) return;
    const target=this.queue[this.idx], {features,path}=this.shapeFor(target);
    d3.select(this.el('map')).selectAll('path').data(features).join('path')
      .attr('class','state target').attr('d',path).attr('data-name',target);
  }

  reset(){ super.reset(); if(this.mapReady) d3.select(this.el('map')).selectAll('path').remove(); }
}

/* ============================================================
   NAME THE CONSTELLATION QUIZ
   Same rules/scoring as CountryOutlineQuiz, but the picture is one
   constellation's stars and lines, scaled to fill a square patch of sky.
   ============================================================ */
class ConstellationNameQuiz extends StateMapQuiz{
  // opts.constellations / opts.stars : same data as FindConstellationQuiz
  constructor(opts){
    super(opts);
    const svg=this.el('map');
    svg.setAttribute('class','sky-map sky-portrait');
    // Stops the Enter that submits a wrong answer from also pressing the newly focused Next button.
    this.el('guess').addEventListener('keydown',e=>{ if(e.key==='Enter') e.preventDefault(); });
  }

  // Nothing to fetch: the star data is already loaded.
  async loadMap(){
    this.mapNames=new Set(this.states);
    this.mapReady=true;
  }

  renderTarget(){
    if(!this.mapReady || !this.queue.length) return;
    const lines=this.opts.constellations.find(c=>c.name===this.queue[this.idx]).lines;
    const points=lines.flat();
    // Right ascension is negated so the figure appears as seen from Earth,
    // centred on itself with celestial north up.
    const flip=([ra,dec])=>[-ra,dec];
    const cloud={type:'MultiPoint',coordinates:points.map(flip)};
    const [lon,lat]=d3.geoCentroid(cloud);
    const projection=d3.geoStereographic().rotate([-lon,-lat]).fitExtent([[50,50],[350,350]],cloud);
    const xy=p=>projection(flip(p));
    // Catalogue magnitude of the star at a line vertex (fainter default if it isn't listed).
    const magAt=([ra,dec])=>{
      const s=this.opts.stars.find(s=>Math.abs(s[1]-dec)<0.1 && Math.abs(s[0]-ra)<0.1);
      return s ? s[2] : 4.8;
    };
    const svg=d3.select(this.el('map')); svg.selectAll('*').remove();
    svg.append('rect').attr('class','sky-disc').attr('x',1).attr('y',1).attr('width',398).attr('height',398).attr('rx',6);
    svg.append('path').attr('class','figure')
      .attr('d',lines.map(l=>'M'+l.map(p=>xy(p).join(',')).join('L')).join(''));
    svg.append('g').selectAll('circle').data(points).join('circle').attr('class','sky-star')
      .attr('cx',p=>xy(p)[0]).attr('cy',p=>xy(p)[1])
      .attr('r',p=>Math.max(2.2,(5.8-magAt(p))*1.4));
  }

  reset(){ super.reset(); d3.select(this.el('map')).selectAll('*').remove(); }
}

/* ============================================================
   FIND THE STATE QUIZ
   Given a state's name, click that state on the map.
   Reuses the same us-atlas boundaries as the "On the Map" quiz.
   ============================================================ */

function findStateHTML(id, hardMode=false, cfg={}){
  const N=cfg.count||50, noun=cfg.noun||'state', nounPl=cfg.nounPlural||'states';
  const viewBox=cfg.viewBox||'0 0 975 610';
  const aria=cfg.ariaLabel||'Map of the United States — click the named state';
  const rules=cfg.rulesHTML;
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);">
          ${rules ? rules : hardMode ? `
          Hard Mode<br>
          &middot; 50 states appear one at a time in random order<br>
          &middot; You're given a state's name — click it on the map<br>
          &middot; NO state outlines are shown until you correctly guess them<br>
          &middot; NO skipping — your first wrong answer ends the game
          ` : `
          &middot; 50 states appear one at a time in random order<br>
          &middot; You're given a state's name — click it on the map<br>
          &middot; One click per state; the correct location is revealed either way<br>
          &middot; No clock — take your time and see how many you can get
          `}
        </div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">score</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">progress</div><div class="value" id="${id}-progressValue">0 / ${N}</div></div>
      </div>
      <div class="map-question">
        <div class="label">click this ${noun} on the ${cfg.regionNoun||'map'}</div>
        <h3 id="${id}-promptValue"></h3>
      </div>
      <div class="state-map-wrap">
        <svg class="state-map clickable" id="${id}-map" viewBox="${viewBox}" role="img" aria-label="${aria}"></svg>
      </div>
      <div class="map-progress" id="${id}-progressText"></div>
      <div class="map-feedback" id="${id}-feedback"></div>
      <div class="map-next-row"><button id="${id}-nextBtn" style="display:none;">Next ${noun} &rarr;</button></div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>All ${N} ${nounPl}</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class FindStateQuiz{
  constructor(opts){
    this.id=opts.id; this.states=opts.states; this.cfg=opts.cfg||{}; this.N=this.states.length; this.noun=this.cfg.noun||'state'; this.nounPl=this.cfg.nounPlural||'states';
    this.lookup=opts.lookup||null; this.loader=opts.loader||null; this.hardMode=!!opts.hardMode;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=findStateHTML(this.id, this.hardMode, {...this.cfg, count:this.N});
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    document.addEventListener('keydown',e=>{ if(e.key==='Enter' && this.answered && this.el('game').style.display!=='none') this.next(); });
    this.loadMap();
  }

  async loadMap(){
    try{
      let features, path;
      if(this.loader){ ({features,path}=await this.loader()); }
      else{
        const us=await d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json');
        features=topojson.feature(us,us.objects.states).features;
        path=d3.geoPath(d3.geoAlbersUsa().scale(1300).translate([487.5,305]));
      }
      d3.select(this.el('map')).classed('hard-mode',this.hardMode).selectAll('path').data(features).join('path')
        .attr('class','state').attr('d',path).attr('data-name',d=>d.properties.name)
        .on('click',(event,d)=>this.handleClick(d.properties.name));
      this.mapReady=true;
      if(this.queue.length) this.renderMapState();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    this.queue=shuffled(this.states); this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0';
    if(this.mapReady) d3.select(this.el('map')).selectAll('.state').attr('class','state');
    this.showQuestion();
  }

  showQuestion(){
    this.answered=false;
    this.el('map').classList.remove('answered');
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`${this.noun.charAt(0).toUpperCase()+this.noun.slice(1)} ${this.idx+1} of ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx];
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.renderMapState();
  }

  renderMapState(){
    if(!this.mapReady || !this.queue.length) return;
    d3.select(this.el('map')).selectAll('.state')
      .classed('target',false)
      .classed('wrong',false)
      .classed('guessed',d=>this.answers.some(a=>a.state===d.properties.name && a.isCorrect))
      .classed('correct',d=>this.answers.some(a=>a.state===d.properties.name && a.isCorrect));
  }

  handleClick(name){
    if(this.answered || !this.mapReady || !this.queue.length) return;
    if(this.answers.some(a=>a.isCorrect && a.state===name)) return; // already-guessed state: treat like clicking the ocean
    const target=this.queue[this.idx]; const isCorrect=name===target;
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({state:target,yourClick:name,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.add('answered');
    this.el('feedback').textContent=isCorrect ? `Correct — that's ${target}.` : `Not quite — you clicked ${name}. ${target} is highlighted ${this.cfg.revealNote||'above'}.`;
    this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`;
    d3.select(this.el('map')).selectAll('.state')
      .classed('wrong',d=>d.properties.name===name && !isCorrect)
      .classed('target',d=>d.properties.name===target && !isCorrect)
      .classed('guessed',d=>this.answers.some(a=>a.state===d.properties.name && a.isCorrect))
      .classed('correct',d=>(d.properties.name===target && isCorrect) || this.answers.some(a=>a.state===d.properties.name && a.isCorrect));
    if(this.hardMode && !isCorrect){
      this.end();
      return;
    }
    if(isCorrect){
      // Correct guess: go straight to the next clue (no Continue button).
      this.idx++;
      if(this.idx>=this.queue.length){ this.end(); return; }
      this.showQuestion();
      this.el('feedback').textContent=`Correct — that's ${target}.`;
      this.el('feedback').className='map-feedback good';
      return;
    }
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : `Next ${this.noun} →`;
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){
    if(!this.answered) return;
    if(this.hardMode && !this.answers[this.answers.length-1]?.isCorrect){ this.end(); return; }
    this.idx++;
    if(this.idx>=this.queue.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=this.hardMode
      ? `Hard mode: ${this.score} of ${this.N} ${this.nounPl} (${Math.round(this.score/this.N*100)}%).`
      : `You found ${this.score} of ${this.N} ${this.nounPl} (${Math.round(this.score/this.N*100)}%).`;
    const byState=new Map(this.answers.map(a=>[a.state,a]));
    this.el('finalGrid').innerHTML=this.states.slice().sort((a,b)=>a.localeCompare(b)).map(state=>{
      const a=byState.get(state), hit=a?.isCorrect;
      return `<div class="item ${hit?'hit':'miss'}"><span>${state}</span><span>${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[];
    if(this.mapReady) d3.select(this.el('map')).selectAll('.state').attr('class','state');
    if(this.mapReady) d3.select(this.el('map')).classed('hard-mode',this.hardMode);
  }
}

/* ============================================================
   FIND THE CITY QUIZ
   Given a city's name, click its dot on the map. Only the dots are
   clickable (targets + red herrings); clicks anywhere else are ignored.
   Uses the same Canada boundaries as the "On the Map: Canada" quiz,
   with zoom/pan so closely-spaced cities (e.g. Toronto/Hamilton) are
   easy to pick. Wheel-zoom needs Ctrl/Cmd so page scrolling still works.
   ============================================================ */

function findCityHTML(id, N){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);">
          &middot; ${N} cities appear one at a time in random order<br>
          &middot; You're given a city's name — click its dot on the map<br>
          &middot; Zoom with the + / − buttons below the map (or pinch/scroll) and drag to pan<br>
          &middot; One click per city; the correct location is revealed either way<br>
          &middot; No clock — take your time and see how many you can get
        </div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">score</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">progress</div><div class="value" id="${id}-progressValue">0 / ${N}</div></div>
      </div>
      <div class="map-question">
        <div class="label">click this city on the map</div>
        <h3 id="${id}-promptValue"></h3>
      </div>
      <div class="state-map-wrap map-zoom-wrap">
        <svg class="state-map find-city" id="${id}-map" viewBox="0 0 975 400" role="img" aria-label="Map of southern Canada — click the dot for the named city"></svg>
      </div>
      <div class="map-zoom-controls">
        <button id="${id}-zoomIn" aria-label="Zoom in" title="Zoom in">+</button>
        <button id="${id}-zoomOut" aria-label="Zoom out" title="Zoom out">&minus;</button>
        <button id="${id}-zoomReset" aria-label="Zoom all the way out" title="Zoom all the way out">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 3h6v6"/><path d="M21 3l-7 7"/>
            <path d="M9 3H3v6"/><path d="M3 3l7 7"/>
            <path d="M15 21h6v-6"/><path d="M21 21l-7-7"/>
            <path d="M9 21H3v-6"/><path d="M3 21l7-7"/>
          </svg>
        </button>
      </div>
      <div class="map-progress" id="${id}-progressText"></div>
      <div class="map-feedback" id="${id}-feedback"></div>
      <div class="map-next-row"><button id="${id}-nextBtn" style="display:none;">Next city &rarr;</button></div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>All ${N} cities</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class FindCityQuiz{
  // opts.cities: [{ name, lon, lat, target:true|false }, ...]  (target:false = red herring)
  constructor(opts){
    this.id=opts.id; this.cities=opts.cities.map(c=>({...c}));
    this.targets=this.cities.filter(c=>c.target).map(c=>c.name); this.N=this.targets.length;
    this.W=975; this.H=400; this.k=1;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=findCityHTML(this.id, this.N);
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    document.addEventListener('keydown',e=>{
      const screen=document.getElementById(`screen-${this.id}`);
      if(e.key==='Enter' && this.answered && screen && screen.classList.contains('active') && this.el('game').style.display!=='none') this.next();
    });
    this.loadMap();
  }

  async loadMap(){
    try{
      const geo=await d3.json('https://cdn.jsdelivr.net/gh/codeforgermany/click_that_hood@main/public/data/canada.geojson');
      const pts={ type:'MultiPoint', coordinates:this.cities.map(c=>[c.lon,c.lat]) };
      const projection=d3.geoConicConformal().parallels([49,62]).rotate([96,0])
        .fitExtent([[35,30],[this.W-35,this.H-30]], pts);
      const path=d3.geoPath(projection);
      this.cities.forEach(c=>{ [c.x,c.y]=projection([c.lon,c.lat]); });

      const svg=d3.select(this.el('map'));
      const layer=svg.append('g');
      layer.append('g').selectAll('path').data(geo.features).join('path').attr('class','state').attr('d',path);
      this.dots=layer.append('g').selectAll('g').data(this.cities).join('g').attr('class','city-dot')
        .attr('transform',d=>`translate(${d.x},${d.y})`)
        .on('click',(event,d)=>this.handleClick(d));
      this.dots.append('circle').attr('r',5);
      this.dots.append('text').attr('x',d=>d.x>this.W-140?-9:9).attr('y',4)
        .attr('text-anchor',d=>d.x>this.W-140?'end':'start').text(d=>d.name);

      this.zoom=d3.zoom().scaleExtent([1,20])
        .extent([[0,0],[this.W,this.H]]).translateExtent([[0,0],[this.W,this.H]])
        .filter(e=>e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
        .on('zoom',e=>{
          this.k=e.transform.k; layer.attr('transform',e.transform);
          // keep dots and labels a constant on-screen size while zooming
          this.dots.attr('transform',d=>`translate(${d.x},${d.y}) scale(${1/this.k})`);
        });
      svg.call(this.zoom).on('dblclick.zoom',null);
      this.el('zoomIn').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1.8));
      this.el('zoomOut').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1/1.8));
      this.el('zoomReset').addEventListener('click',()=>this.resetZoom(true));

      this.mapReady=true;
      if(this.queue.length) this.renderDots();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  resetZoom(animate){
    if(!this.mapReady) return;
    const svg=d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform,d3.zoomIdentity);
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    this.queue=shuffled(this.targets); this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0';
    this.resetZoom(false);
    this.showQuestion();
  }

  isFound(name){ return this.answers.some(a=>a.isCorrect && a.city===name); }

  showQuestion(){
    this.answered=false;
    this.el('map').classList.remove('answered');
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`City ${this.idx+1} of ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx];
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.renderDots();
  }

  renderDots(){
    if(!this.mapReady || !this.queue.length) return;
    this.dots.classed('target',false).classed('wrong',false).classed('labeled',false)
      .classed('correct',d=>this.isFound(d.name));
  }

  handleClick(city){
    // Only dots are clickable. Ignore if already answered, or if this city was already found.
    if(this.answered || !this.mapReady || !this.queue.length) return;
    if(this.isFound(city.name)) return;
    const target=this.queue[this.idx]; const isCorrect=city.name===target;
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({city:target,yourClick:city.name,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.add('answered');
    this.el('feedback').textContent=isCorrect ? `Correct — that's ${target}.` : `Not quite — you clicked ${city.name}. ${target} is highlighted on the map.`;
    this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`;
    this.dots
      .classed('wrong',d=>!isCorrect && d.name===city.name)
      .classed('target',d=>!isCorrect && d.name===target)
      .classed('correct',d=>this.isFound(d.name))
      .classed('labeled',d=>d.name===target || d.name===city.name)
      .filter(d=>d.name===target || d.name===city.name).raise();
    if(isCorrect){
      // Correct guess: go straight to the next clue (no Continue button).
      this.idx++;
      if(this.idx>=this.queue.length){ this.end(); return; }
      this.showQuestion();
      this.el('feedback').textContent=`Correct — that's ${target}.`;
      this.el('feedback').className='map-feedback good';
      return;
    }
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : 'Next city →';
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){
    if(!this.answered) return;
    this.idx++;
    if(this.idx>=this.queue.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You found ${this.score} of ${this.N} cities (${Math.round(this.score/this.N*100)}%).`;
    const byCity=new Map(this.answers.map(a=>[a.city,a]));
    this.el('finalGrid').innerHTML=this.targets.slice().sort((a,b)=>a.localeCompare(b)).map(name=>{
      const hit=byCity.get(name)?.isCorrect;
      return `<div class="item ${hit?'hit':'miss'}"><span>${name}</span><span>${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[];
    if(this.mapReady){ this.renderDots(); this.dots.classed('correct',false); this.resetZoom(false); }
  }
}

/* ============================================================
   FIND THE EVENT QUIZ  (history + geography)
   Shows a clue describing a historical event; the player clicks the
   dot for the place where it happened. Same map mechanics as
   "Find the Canadian City" (zoom/pan, only dots are clickable, correct
   answers advance automatically, wrong answers reveal the right dot).
   Differences: the map is drawn from the 50m world-atlas (Aegean region),
   each place has one or more clues, and a round asks for `rounds` random
   places (one randomly-chosen clue each) so replays differ.
   opts.places: [{ name, kind, lon, lat, clues:[string, ...] }, ...]
   ============================================================ */

function findEventHTML(id, N){
  return findCityHTML(id, N)
    .replace(/cities appear one at a time in random order/, 'historical clues appear one at a time in random order')
    .replace(/You're given a city's name — click its dot on the map/, 'Each clue describes an event — click the dot where it happened (a city, island, region or site)')
    .replace(/One click per city; the correct location is revealed either way/, 'Only 4 labeled places are shown for each clue — one of them is the answer<br>\n          &middot; One click per clue; the correct location is revealed either way')
    .replace(/click this city on the map/, 'where did this happen?')
    .replace(/Map of southern Canada — click the dot for the named city/, 'Map of Greece and the Aegean — click the dot where the event happened')
    .replace(/viewBox="0 0 975 400"/, 'viewBox="0 0 975 700"')
    .replace(/<h3 id="([^"]*)-promptValue"><\/h3>/, '<h3 class="event-clue" id="$1-promptValue"></h3>')
    .replace(/Next city &rarr;/, 'Next clue &rarr;')
    .replace(/All \d+ cities/, `All ${N} clues`);
}

class FindEventQuiz{
  constructor(opts){
    this.id=opts.id; this.places=opts.places.map(p=>({...p}));
    this.N=Math.min(opts.rounds||15, this.places.length);
    this.W=975; this.H=700; this.k=1;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=findEventHTML(this.id, this.N);
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    document.addEventListener('keydown',e=>{
      const screen=document.getElementById(`screen-${this.id}`);
      if(e.key==='Enter' && this.answered && screen && screen.classList.contains('active') && this.el('game').style.display!=='none') this.next();
    });
    this.loadMap();
  }

  async loadMap(){
    try{
      const world=await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json');
      const near=new Set(['Greece','Turkey','Albania','North Macedonia','Bulgaria','Kosovo','Montenegro','Italy','Libya','Cyprus']);
      const land=topojson.feature(world,world.objects.countries).features.filter(f=>near.has(f.properties.name));
      const pts={ type:'MultiPoint', coordinates:this.places.map(p=>[p.lon,p.lat]) };
      const projection=d3.geoMercator().fitExtent([[45,35],[this.W-45,this.H-35]], pts);
      const path=d3.geoPath(projection);
      this.places.forEach(p=>{ [p.x,p.y]=projection([p.lon,p.lat]); });

      const svg=d3.select(this.el('map'));
      const layer=svg.append('g');
      layer.append('g').selectAll('path').data(land).join('path').attr('class','state').attr('d',path);
      this.dots=layer.append('g').selectAll('g').data(this.places).join('g').attr('class','city-dot')
        .attr('transform',d=>`translate(${d.x},${d.y})`)
        .on('click',(event,d)=>this.handleClick(d));
      this.dots.append('circle').attr('r',5);
      this.dots.append('text').attr('x',d=>d.x>this.W-170?-9:9).attr('y',4)
        .attr('text-anchor',d=>d.x>this.W-170?'end':'start').text(d=>d.name);

      this.zoom=d3.zoom().scaleExtent([1,20])
        .extent([[0,0],[this.W,this.H]]).translateExtent([[0,0],[this.W,this.H]])
        .filter(e=>e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
        .on('zoom',e=>{
          this.k=e.transform.k; layer.attr('transform',e.transform);
          // keep dots and labels a constant on-screen size while zooming
          this.dots.attr('transform',d=>`translate(${d.x},${d.y}) scale(${1/this.k})`);
        });
      svg.call(this.zoom).on('dblclick.zoom',null);
      this.el('zoomIn').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1.8));
      this.el('zoomOut').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1/1.8));
      this.el('zoomReset').addEventListener('click',()=>this.resetZoom(true));

      this.mapReady=true;
      if(this.queue.length) this.renderDots();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  resetZoom(animate){
    if(!this.mapReady) return;
    const svg=d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform,d3.zoomIdentity);
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    // N random places, each with one randomly-chosen clue
    // plus 3 random distractor places, so each clue shows only 4 labeled dots
    this.queue=shuffled(this.places).slice(0,this.N).map(p=>({
      place:p, clue:p.clues[Math.floor(Math.random()*p.clues.length)],
      options:new Set([p.name, ...shuffled(this.places.filter(q=>q.name!==p.name)).slice(0,3).map(q=>q.name)])
    }));
    this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0';
    this.resetZoom(false);
    this.showQuestion();
  }

  isFound(name){ return this.answers.some(a=>a.isCorrect && a.place===name); }
  label(p){ return p.kind ? `${p.name} (${p.kind})` : p.name; }

  showQuestion(){
    this.answered=false;
    this.el('map').classList.remove('answered');
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`Clue ${this.idx+1} of ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx].clue;
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.renderDots();
  }

  renderDots(){
    if(!this.mapReady || !this.queue.length) return;
    // Show only this clue's 4 options (the answer + 3 distractors), each labeled with its name.
    const opts=this.queue[this.idx].options;
    this.dots.classed('target',false).classed('wrong',false)
      .classed('labeled',d=>opts.has(d.name))
      .classed('correct',d=>this.isFound(d.name))
      .style('display',d=>opts.has(d.name) ? null : 'none');
  }

  handleClick(place){
    // Only dots are clickable. Ignore if already answered, or if this place was already found.
    if(this.answered || !this.mapReady || !this.queue.length) return;
    if(this.isFound(place.name)) return;
    const target=this.queue[this.idx].place; const isCorrect=place.name===target.name;
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({place:target.name,yourClick:place.name,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.add('answered');
    const good=`Correct — that's ${this.label(target)}.`;
    this.el('feedback').textContent=isCorrect ? good : `Not quite — you clicked ${place.name}. The answer is ${this.label(target)}, highlighted on the map.`;
    this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`;
    this.dots
      .classed('wrong',d=>!isCorrect && d.name===place.name)
      .classed('target',d=>!isCorrect && d.name===target.name)
      .classed('correct',d=>this.isFound(d.name))
      .filter(d=>d.name===target.name || d.name===place.name).raise();
    if(isCorrect){
      // Correct guess: go straight to the next clue (no Continue button).
      this.idx++;
      if(this.idx>=this.queue.length){ this.end(); return; }
      this.showQuestion();
      this.el('feedback').textContent=good;
      this.el('feedback').className='map-feedback good';
      return;
    }
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : 'Next clue →';
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){
    if(!this.answered) return;
    this.idx++;
    if(this.idx>=this.queue.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You located ${this.score} of ${this.N} events (${Math.round(this.score/this.N*100)}%).`;
    this.el('finalGrid').innerHTML=this.answers.map(a=>
      `<div class="item ${a.isCorrect?'hit':'miss'}"><span>${a.place}</span><span>${a.isCorrect?'✓':'—'}</span></div>`
    ).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[];
    if(this.mapReady){ this.renderDots(); this.dots.classed('correct',false); this.resetZoom(false); }
  }
}

/* ============================================================
   FIND THE WATERFALL QUIZ  (geographical features)
   Same mechanics as "Find the Canadian City" (zoom/pan, only dots are
   clickable, correct answers advance automatically, wrong answers reveal
   the right dot), but on a world map. Instead of the waterfall's name, the
   player gets a hint about what makes it special or famous (like the
   Ancient Greece quiz); each hint shows only 4 labeled dots — the answer
   plus 3 distractors. After every guess the country (or countries, for
   border falls) the waterfall is in is revealed.
   opts.waterfalls: [{ name, lon, lat, countries:[string, ...], clues:[string, ...] }, ...]
   ============================================================ */

function findWaterfallHTML(id, N){
  return findCityHTML(id, N)
    .replace(/cities appear one at a time in random order/, 'waterfall hints appear one at a time in random order')
    .replace(/You're given a city's name — click its dot on the map/, "Each hint describes a famous waterfall — click its dot on the world map")
    .replace(/One click per city; the correct location is revealed either way/, 'Only 4 labeled waterfalls are shown for each hint — one of them is the answer<br>\n          &middot; One click per hint; the correct location — and its country — is revealed either way')
    .replace(/click this city on the map/, 'which waterfall is this?')
    .replace(/Map of southern Canada — click the dot for the named city/, 'World map — click the dot for the waterfall that matches the hint')
    .replace(/viewBox="0 0 975 400"/, 'viewBox="0 0 975 480"')
    .replace(/<h3 id="([^"]*)-promptValue"><\/h3>/, '<h3 class="event-clue" id="$1-promptValue"></h3>')
    .replace(/Next city &rarr;/, 'Next hint &rarr;')
    .replace(/All \d+ cities/, `All ${N} waterfalls`);
}

class FindWaterfallQuiz{
  constructor(opts){
    this.id=opts.id; this.falls=opts.waterfalls.map(w=>({...w}));
    this.N=this.falls.length;
    this.W=975; this.H=480; this.k=1;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=findWaterfallHTML(this.id, this.N);
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    document.addEventListener('keydown',e=>{
      const screen=document.getElementById(`screen-${this.id}`);
      if(e.key==='Enter' && this.answered && screen && screen.classList.contains('active') && this.el('game').style.display!=='none') this.next();
    });
    this.loadMap();
  }

  async loadMap(){
    try{
      const world=await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json');
      const land=topojson.feature(world,world.objects.countries).features
        .filter(f=>f.properties.name!=='Antarctica' && f.properties.name!=='Fr. S. Antarctic Lands');
      const pts={ type:'MultiPoint', coordinates:this.falls.map(w=>[w.lon,w.lat]) };
      const projection=d3.geoNaturalEarth1().fitExtent([[40,30],[this.W-40,this.H-30]], pts);
      const path=d3.geoPath(projection);
      this.falls.forEach(w=>{ [w.x,w.y]=projection([w.lon,w.lat]); });

      const svg=d3.select(this.el('map'));
      const layer=svg.append('g');
      layer.append('g').selectAll('path').data(land).join('path').attr('class','state').attr('d',path);
      this.dots=layer.append('g').selectAll('g').data(this.falls).join('g').attr('class','city-dot')
        .attr('transform',d=>`translate(${d.x},${d.y})`)
        .on('click',(event,d)=>this.handleClick(d));
      this.dots.append('circle').attr('r',5);
      this.dots.append('text').attr('x',d=>d.x>this.W-200?-9:9).attr('y',4)
        .attr('text-anchor',d=>d.x>this.W-200?'end':'start').text(d=>d.name);

      this.zoom=d3.zoom().scaleExtent([1,40])
        .extent([[0,0],[this.W,this.H]]).translateExtent([[0,0],[this.W,this.H]])
        .filter(e=>e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
        .on('zoom',e=>{
          this.k=e.transform.k; layer.attr('transform',e.transform);
          // keep dots and labels a constant on-screen size while zooming
          this.dots.attr('transform',d=>`translate(${d.x},${d.y}) scale(${1/this.k})`);
        });
      svg.call(this.zoom).on('dblclick.zoom',null);
      this.el('zoomIn').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1.8));
      this.el('zoomOut').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1/1.8));
      this.el('zoomReset').addEventListener('click',()=>this.resetZoom(true));

      this.mapReady=true;
      if(this.queue.length) this.renderDots();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  resetZoom(animate){
    if(!this.mapReady) return;
    const svg=d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform,d3.zoomIdentity);
  }

  // After a wrong answer the correct dot gets highlighted; if the player is
  // zoomed in somewhere else, zoom back out so they can actually see it.
  ensureVisible(name){
    const w=this.falls.find(f=>f.name===name); if(!w) return;
    const [tx,ty]=d3.zoomTransform(this.el('map')).apply([w.x,w.y]);
    if(tx<0||tx>this.W||ty<0||ty>this.H) this.resetZoom(true);
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    // Every waterfall once, in random order, each with one randomly-chosen hint
    // plus 3 random distractor waterfalls, so each hint shows only 4 labeled dots.
    this.queue=shuffled(this.falls).map(w=>({
      fall:w, clue:w.clues[Math.floor(Math.random()*w.clues.length)],
      options:new Set([w.name, ...shuffled(this.falls.filter(q=>q.name!==w.name)).slice(0,3).map(q=>q.name)])
    }));
    this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0';
    this.resetZoom(false);
    this.showQuestion();
  }

  isFound(name){ return this.answers.some(a=>a.isCorrect && a.fall===name); }
  fallByName(name){ return this.falls.find(f=>f.name===name); }

  // "in Canada" / "on the border of Zambia and Zimbabwe"
  where(w){
    const c=w.countries;
    return c.length>1 ? `on the border of ${c.slice(0,-1).join(', ')} and ${c[c.length-1]}` : `in ${c[0]}`;
  }

  showQuestion(){
    this.answered=false;
    this.el('map').classList.remove('answered');
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`Hint ${this.idx+1} of ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx].clue;
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.renderDots();
  }

  renderDots(){
    if(!this.mapReady || !this.queue.length) return;
    // Show only this hint's 4 options (the answer + 3 distractors), each labeled with its name.
    const opts=this.queue[this.idx].options;
    this.dots.classed('target',false).classed('wrong',false)
      .classed('labeled',d=>opts.has(d.name))
      .classed('correct',d=>this.isFound(d.name))
      .style('display',d=>opts.has(d.name) ? null : 'none');
  }

  handleClick(fall){
    // Only dots are clickable. Ignore if already answered, or if this waterfall was already found.
    if(this.answered || !this.mapReady || !this.queue.length) return;
    if(this.isFound(fall.name)) return;
    const target=this.queue[this.idx].fall.name; const isCorrect=fall.name===target;
    const t=this.fallByName(target);
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({fall:target,yourClick:fall.name,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.add('answered');
    const good=`Correct — that's ${target}, ${this.where(t)}.`;
    this.el('feedback').textContent=isCorrect ? good
      : `Not quite — you clicked ${fall.name} (${this.where(fall)}). ${target} is highlighted on the map — it's ${this.where(t)}.`;
    this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`;
    this.dots
      .classed('wrong',d=>!isCorrect && d.name===fall.name)
      .classed('target',d=>!isCorrect && d.name===target)
      .classed('correct',d=>this.isFound(d.name))
      .filter(d=>d.name===target || d.name===fall.name).raise();
    if(isCorrect){
      // Correct guess: go straight to the next hint (no Continue button).
      this.idx++;
      if(this.idx>=this.queue.length){ this.end(); return; }
      this.showQuestion();
      this.el('feedback').textContent=good;
      this.el('feedback').className='map-feedback good';
      return;
    }
    this.ensureVisible(target);
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : 'Next hint →';
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){
    if(!this.answered) return;
    this.idx++;
    if(this.idx>=this.queue.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You found ${this.score} of ${this.N} waterfalls (${Math.round(this.score/this.N*100)}%).`;
    const byFall=new Map(this.answers.map(a=>[a.fall,a]));
    this.el('finalGrid').innerHTML=this.falls.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(w=>{
      const hit=byFall.get(w.name)?.isCorrect;
      return `<div class="item ${hit?'hit':'miss'}"><span>${w.name}<br><small style="opacity:.75">${w.countries.join(' / ')}</small></span><span>${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[];
    if(this.mapReady){ this.renderDots(); this.dots.classed('correct',false); this.resetZoom(false); }
  }
}

/* ============================================================
   FIND THE COUNTRY QUIZ
   Given a country's name, click it on a zoomable world map. Every country
   passed in opts.countries is quizzed (the app passes the full COUNTRIES
   list used by "Countries of the World"), so every country must be
   clickable:
     - Uses the 50m world-atlas boundaries, which have far more detail
       than the 110m file used by "On the Map: World".
     - Countries too small to hit comfortably at full zoom-out get a
       dot marker (same look as the Canadian city dots). Clicking either
       the shape or the dot counts as clicking that country.
     - Countries with no shape in the atlas at all (opts.points, e.g. Tuvalu)
       are dot-only.
     - Territories / disputed areas that aren't in the country list are
       drawn dimmed and ignore clicks, like clicking the ocean.
   Zoom/pan works like Find the Canadian City: +/− buttons beneath the map,
   drag to pan, pinch or Ctrl/Cmd+scroll to zoom.
   ============================================================ */

function zoomControlsHTML(id){
  return `
      <div class="map-zoom-controls">
        <button id="${id}-zoomIn" aria-label="Zoom in" title="Zoom in">+</button>
        <button id="${id}-zoomOut" aria-label="Zoom out" title="Zoom out">&minus;</button>
        <button id="${id}-zoomReset" aria-label="Zoom all the way out" title="Zoom all the way out">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 3h6v6"/><path d="M21 3l-7 7"/>
            <path d="M9 3H3v6"/><path d="M3 3l7 7"/>
            <path d="M15 21h6v-6"/><path d="M21 21l-7-7"/>
            <path d="M9 21H3v-6"/><path d="M3 21l7-7"/>
          </svg>
        </button>
      </div>`;
}

function findCountryHTML(id, N){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);">
          &middot; All ${N} countries appear one at a time in random order<br>
          &middot; You're given a country's name — click it on the map<br>
          &middot; Zoom with the + / − buttons below the map (or pinch / Ctrl+scroll) and drag to pan<br>
          &middot; Very small countries are marked with a dot — click the dot<br>
          &middot; One click per country; the correct location is revealed either way<br>
          &middot; No clock — take your time and see how many you can get
        </div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">score</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">progress</div><div class="value" id="${id}-progressValue">0 / ${N}</div></div>
      </div>
      <div class="map-question">
        <div class="label">click this country on the map</div>
        <h3 id="${id}-promptValue"></h3>
      </div>
      <div class="state-map-wrap map-zoom-wrap">
        <svg class="state-map find-city clickable" id="${id}-map" viewBox="0 0 975 440" role="img" aria-label="World map — click the named country"></svg>
      </div>${zoomControlsHTML(id)}
      <div class="map-progress" id="${id}-progressText"></div>
      <div class="map-feedback" id="${id}-feedback"></div>
      <div class="map-next-row"><button id="${id}-nextBtn" style="display:none;">Next country &rarr;</button></div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>All ${N} countries</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class FindCountryQuiz{
  // opts.countries : canonical country names (all are quizzed)
  // opts.lookup    : normalize(map name) -> canonical name (e.g. COUNTRY_LOOKUP)
  // opts.nameFixes : exact atlas name -> canonical name, checked before lookup
  // opts.points    : { canonicalName: [lon, lat] } for countries with no shape in the atlas
  // opts.markerArea: countries whose projected area (px² at full zoom-out) is below this get a dot
  constructor(opts){
    this.id=opts.id; this.countries=opts.countries.slice(); this.lookup=opts.lookup||{}; this.nameFixes=opts.nameFixes||{};
    this.points=opts.points||{}; this.markerArea=opts.markerArea||15;
    this.N=this.countries.length; this.W=975; this.H=440; this.k=1;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=findCountryHTML(this.id, this.N);
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    document.addEventListener('keydown',e=>{
      const screen=document.getElementById(`screen-${this.id}`);
      if(e.key==='Enter' && this.answered && screen && screen.classList.contains('active') && this.el('game').style.display!=='none') this.next();
    });
    this.loadMap();
  }

  async loadMap(){
    try{
      const world=await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json');
      const known=new Set(this.countries);
      const features=topojson.feature(world,world.objects.countries).features
        .filter(f=>f.properties.name!=='Antarctica' && f.properties.name!=='Fr. S. Antarctic Lands')
        .map(f=>{
          const raw=f.properties.name;
          const canonical=this.nameFixes[raw] || this.lookup[normalize(raw)];
          return { ...f, properties:{ name: known.has(canonical) ? canonical : null } };
        });
      const projection=d3.geoNaturalEarth1().fitExtent([[14,6],[this.W-14,this.H-6]],{ type:'FeatureCollection', features }); // side padding keeps edge dots (Tuvalu, Samoa…) fully inside
      const path=d3.geoPath(projection);

      // One anchor per country: centroid of its largest piece (so island nations
      // like Kiribati or the Maldives aren't anchored in open water), or a
      // supplied lon/lat when the atlas has no shape for it.
      const byName=new Map();
      features.forEach(f=>{ const n=f.properties.name; if(n){ if(!byName.has(n)) byName.set(n,[]); byName.get(n).push(f); } });
      this.pts=this.countries.map(name=>{
        let total=0, best=null, bestArea=-1;
        (byName.get(name)||[]).forEach(f=>{
          const polys=f.geometry.type==='MultiPolygon' ? f.geometry.coordinates.map(c=>({type:'Polygon',coordinates:c})) : [f.geometry];
          polys.forEach(g=>{ const a=Math.abs(path.area(g)); total+=a; if(a>bestArea){ bestArea=a; best=g; } });
        });
        let xy=null;
        if(best){ xy=path.centroid(best); if(!xy.every(Number.isFinite)){ const [[x0,y0],[x1,y1]]=path.bounds(best); xy=[(x0+x1)/2,(y0+y1)/2]; } }
        else if(this.points[name]){ xy=projection(this.points[name]); }
        if(!xy || !xy.every(Number.isFinite)){ console.warn('FindCountryQuiz: no map location for', name); return null; }
        return { name, x:xy[0], y:xy[1], marker: !best || total<this.markerArea };
      }).filter(Boolean);

      const svg=d3.select(this.el('map'));
      const layer=svg.append('g');
      layer.append('g').selectAll('path').data(features.filter(f=>!f.properties.name)).join('path')
        .attr('class','territory').attr('d',path);
      this.shapes=layer.append('g').selectAll('path').data(features.filter(f=>f.properties.name)).join('path')
        .attr('class','state').attr('d',path)
        .on('click',(event,d)=>this.handleClick(d.properties.name));
      // Dots/labels sit on top: markers are clickable, the rest only show a label after an answer.
      this.dots=layer.append('g').selectAll('g').data(this.pts).join('g')
        .attr('class',d=>`city-dot country-pt${d.marker?' marker':''}`)
        .attr('transform',d=>`translate(${d.x},${d.y})`)
        .on('click',(event,d)=>this.handleClick(d.name));
      this.dots.append('circle').attr('r',5);
      this.dots.append('text').attr('y',-11)
        .attr('text-anchor',d=>{ const half=d.name.length*3.8+4; return d.x<half?'start':(d.x>this.W-half?'end':'middle'); })
        .text(d=>d.name);

      this.zoom=d3.zoom().scaleExtent([1,30])
        .extent([[0,0],[this.W,this.H]]).translateExtent([[0,0],[this.W,this.H]])
        .filter(e=>e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
        .on('zoom',e=>{
          this.k=e.transform.k; layer.attr('transform',e.transform);
          // keep dots and labels a constant on-screen size while zooming
          this.dots.attr('transform',d=>`translate(${d.x},${d.y}) scale(${1/this.k})`);
        });
      svg.call(this.zoom).on('dblclick.zoom',null);
      this.el('zoomIn').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1.8));
      this.el('zoomOut').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1/1.8));
      this.el('zoomReset').addEventListener('click',()=>this.resetZoom(true));

      this.mapReady=true;
      if(this.queue.length) this.renderMap();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  resetZoom(animate){
    if(!this.mapReady) return;
    const svg=d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform,d3.zoomIdentity);
  }

  // After a wrong answer the correct country gets highlighted; if the player is
  // zoomed in somewhere else, zoom back out so they can actually see it.
  ensureVisible(name){
    const pt=this.pts.find(p=>p.name===name); if(!pt) return;
    const [tx,ty]=d3.zoomTransform(this.el('map')).apply([pt.x,pt.y]);
    if(tx<0||tx>this.W||ty<0||ty>this.H) this.resetZoom(true);
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    this.queue=shuffled(this.countries); this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0';
    this.resetZoom(false);
    this.showQuestion();
  }

  isFound(name){ return this.answers.some(a=>a.isCorrect && a.country===name); }

  showQuestion(){
    this.answered=false;
    this.el('map').classList.remove('answered');
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`Country ${this.idx+1} of ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx];
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.renderMap();
  }

  renderMap(){
    if(!this.mapReady || !this.queue.length) return;
    this.shapes.classed('target',false).classed('wrong',false).classed('correct',d=>this.isFound(d.properties.name));
    this.dots.classed('target',false).classed('wrong',false).classed('labeled',false).classed('correct',d=>this.isFound(d.name));
  }

  handleClick(name){
    // Ignore if already answered, or if this country was already found.
    if(this.answered || !this.mapReady || !this.queue.length) return;
    if(this.isFound(name)) return;
    const target=this.queue[this.idx]; const isCorrect=name===target;
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({country:target,yourClick:name,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.add('answered');
    this.el('feedback').textContent=isCorrect ? `Correct — that's ${target}.` : `Not quite — you clicked ${name}. ${target} is highlighted on the map.`;
    this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`;
    this.shapes
      .classed('wrong',d=>!isCorrect && d.properties.name===name)
      .classed('target',d=>!isCorrect && d.properties.name===target)
      .classed('correct',d=>this.isFound(d.properties.name));
    this.dots
      .classed('wrong',d=>!isCorrect && d.name===name)
      .classed('target',d=>!isCorrect && d.name===target)
      .classed('correct',d=>this.isFound(d.name))
      .classed('labeled',d=>!isCorrect && (d.name===target || d.name===name))
      .filter(d=>d.name===target || d.name===name).raise();
    if(isCorrect){
      // Correct guess: go straight to the next clue (no Continue button).
      this.idx++;
      if(this.idx>=this.queue.length){ this.end(); return; }
      this.showQuestion();
      this.el('feedback').textContent=`Correct — that's ${target}.`;
      this.el('feedback').className='map-feedback good';
      return;
    }
    this.ensureVisible(target);
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : 'Next country →';
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){
    if(!this.answered) return;
    this.idx++;
    if(this.idx>=this.queue.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You found ${this.score} of ${this.N} countries (${Math.round(this.score/this.N*100)}%).`;
    const byCountry=new Map(this.answers.map(a=>[a.country,a]));
    this.el('finalGrid').innerHTML=this.countries.slice().sort((a,b)=>a.localeCompare(b)).map(name=>{
      const hit=byCountry.get(name)?.isCorrect;
      return `<div class="item ${hit?'hit':'miss'}"><span>${name}</span><span>${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[];
    if(this.mapReady){
      this.shapes.classed('target',false).classed('wrong',false).classed('correct',false);
      this.dots.classed('target',false).classed('wrong',false).classed('labeled',false).classed('correct',false);
      this.resetZoom(false);
    }
  }
}

/* ============================================================
   ANIMAL HABITATS
   Given an animal, click the region of the world where it lives.
   Regions come from science.json (ANIMAL_HABITATS). Each one is
   whole countries, the islands of those countries inside a lon/lat
   "box", or a rough hand-drawn "outline". Each animal has its own
   region; regions with no animal are decoys.
   ============================================================ */
function animalHabitatHTML(id, N, decoys){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);">
          &middot; ${N} animals appear one at a time in random order<br>
          &middot; Click the gold region where each one lives in the wild<br>
          &middot; Each animal has a different region, and ${decoys} regions are decoys<br>
          &middot; Zoom with the + / − buttons below the map (or pinch / Ctrl+scroll) and drag to pan<br>
          &middot; One click per animal; the correct region is revealed either way<br>
          &middot; No clock — take your time
        </div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">score</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">progress</div><div class="value" id="${id}-progressValue">0 / ${N}</div></div>
      </div>
      <div class="map-question">
        <div class="label">where does this animal live?</div>
        <h3 id="${id}-promptValue"></h3>
      </div>
      <div class="state-map-wrap map-zoom-wrap">
        <svg class="state-map find-city habitat-map clickable" id="${id}-map" viewBox="0 0 975 510" role="group" aria-label="World map with selectable habitat regions"></svg>
      </div>
      <div class="map-hover" id="${id}-hover"></div>${zoomControlsHTML(id)}
      <div class="map-progress" id="${id}-progressText"></div>
      <div class="map-feedback" id="${id}-feedback" aria-live="polite"></div>
      <div class="map-next-row"><button id="${id}-nextBtn" style="display:none;">Next animal &rarr;</button></div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>All ${N} animals and where they live</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid wide-grid"></div>
    </div>
  `;
}

class AnimalHabitatQuiz{
  constructor(opts){
    this.id=opts.id; this.regions=opts.regions; this.animals=opts.animals;
    this.N=this.animals.length; this.W=975; this.H=510; this.k=1;
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.mapReady=false;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=animalHabitatHTML(this.id, this.N, this.regions.length-this.N);
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    wireShare(this);
    document.addEventListener('keydown',e=>{
      const screen=document.getElementById(`screen-${this.id}`);
      if(e.key==='Enter' && !e.target.closest('button') && this.answered && screen.classList.contains('active') && this.el('game').style.display!=='none') this.next();
    });
    this.loadMap();
  }

  async loadMap(){
    try{
      const world=await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json');
      const land=topojson.feature(world,world.objects.countries).features;
      const projection=d3.geoNaturalEarth1().fitExtent([[10,6],[this.W-10,this.H-6]],{ type:'Sphere' });
      const path=d3.geoPath(projection);
      const smooth=d3.line().curve(d3.curveCatmullRomClosed);

      this.shapes=this.regions.map(r=>{
        let d, bounds;
        if(r.outline){
          const pts=r.outline.map(p=>projection(p));
          d=smooth(pts);
          bounds=[d3.extent(pts,p=>p[0]), d3.extent(pts,p=>p[1])];
          bounds=[[bounds[0][0],bounds[1][0]],[bounds[0][1],bounds[1][1]]];
        }
        else{
          const polys=land.filter(f=>r.countries.includes(f.properties.name))
            .flatMap(f=>f.geometry.type==='MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates])
            .filter(c=>{
              if(!r.box) return true;
              const [lon,lat]=d3.geoCentroid({type:'Polygon',coordinates:c});
              return lon>=r.box[0] && lat>=r.box[1] && lon<=r.box[2] && lat<=r.box[3];
            });
          const shape={type:'MultiPolygon',coordinates:polys};
          d=path(shape); bounds=path.bounds(shape);
        }
        // Measured from the geometry: the map is still hidden here, so getBBox() would be 0.
        const [[x0,y0],[x1,y1]]=bounds;
        return { name:r.name, d, cx:(x0+x1)/2, cy:(y0+y1)/2, size:Math.max(x1-x0,y1-y0) };
      });

      const svg=d3.select(this.el('map'));
      const layer=svg.append('g');
      layer.append('g').selectAll('path').data(land).join('path').attr('class','territory').attr('d',path);

      this.groups=layer.append('g').selectAll('g').data(this.shapes).join('g')
        .attr('class','region').attr('tabindex',0).attr('role','button').attr('aria-label',d=>d.name)
        .on('click',(event,d)=>this.handleClick(d.name))
        .on('keydown',(event,d)=>{
          if(event.key!=='Enter' && event.key!==' ') return;
          event.preventDefault(); event.stopPropagation(); this.handleClick(d.name);
        })
        .on('mouseenter focus',(event,d)=>{ this.el('hover').textContent=d.name; })
        .on('mouseleave blur',()=>{ this.el('hover').textContent=''; });
      this.groups.append('path').attr('d',d=>d.d);

      // Small regions also get a ring, so they are easy to see and to tap.
      const self=this;
      this.rings=this.groups.filter(d=>d.size<28).append('circle')
        .attr('cx',d=>d.cx).attr('cy',d=>d.cy);
      this.sizeRings=()=>this.rings.attr('r',d=>Math.max(11/self.k, d.size/2+3/self.k));
      this.sizeRings();

      this.zoom=d3.zoom().scaleExtent([1,12])
        .extent([[0,0],[this.W,this.H]]).translateExtent([[0,0],[this.W,this.H]])
        .filter(e=>e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
        .on('zoom',e=>{ this.k=e.transform.k; layer.attr('transform',e.transform); this.sizeRings(); });
      svg.call(this.zoom).on('dblclick.zoom',null);
      this.el('zoomIn').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1.8));
      this.el('zoomOut').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1/1.8));
      this.el('zoomReset').addEventListener('click',()=>this.resetZoom(true));

      this.mapReady=true;
      this.paint();
    }catch(err){
      this.el('feedback').textContent='The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className='map-feedback bad';
      console.error(err);
    }
  }

  resetZoom(animate){
    if(!this.mapReady) return;
    const svg=d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform,d3.zoomIdentity);
  }

  isFound(region){ return this.answers.some(a=>a.isCorrect && a.animal.region===region); }

  // wrong / target are only passed right after a miss.
  paint(wrong, target){
    if(!this.mapReady) return;
    this.groups
      .classed('correct',d=>this.isFound(d.name))
      .classed('wrong',d=>d.name===wrong)
      .classed('target',d=>d.name===target);
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    this.queue=shuffled(this.animals); this.idx=0; this.score=0; this.answers=[]; this.el('scoreValue').textContent='0';
    this.resetZoom(false);
    this.showQuestion();
  }

  showQuestion(){
    this.answered=false;
    this.el('map').classList.remove('answered');
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('progressText').textContent=`Animal ${this.idx+1} of ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx].name;
    this.el('hover').textContent='';
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.paint();
  }

  handleClick(region){
    if(this.answered || !this.mapReady || !this.queue.length || this.isFound(region)) return;
    const animal=this.queue[this.idx]; const isCorrect=region===animal.region;
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({animal,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.add('answered');
    const message=isCorrect
      ? `Correct — ${animal.name}: ${animal.region}. ${animal.fact}`
      : `Not quite — you clicked ${region}. ${animal.name}: ${animal.region}, now highlighted. ${animal.fact}`;
    const say=()=>{ this.el('feedback').textContent=message; this.el('feedback').className=`map-feedback ${isCorrect?'good':'bad'}`; };
    if(isCorrect){
      // Correct guess: go straight to the next animal, as the other map quizzes do.
      this.idx++;
      if(this.idx>=this.queue.length){ this.end(); return; }
      this.showQuestion();
      say();
      return;
    }
    say();
    this.paint(region, animal.region);
    // If the player is zoomed in elsewhere, zoom out so the answer is visible.
    const s=this.shapes.find(x=>x.name===animal.region);
    const [x,y]=d3.zoomTransform(this.el('map')).apply([s.cx,s.cy]);
    if(x<0||x>this.W||y<0||y>this.H) this.resetZoom(true);
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : 'Next animal →';
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus();
  }

  next(){
    if(!this.answered) return;
    this.idx++;
    if(this.idx>=this.queue.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You placed ${this.score} of ${this.N} animals (${Math.round(this.score/this.N*100)}%).`;
    const hits=new Set(this.answers.filter(a=>a.isCorrect).map(a=>a.animal.name));
    this.el('finalGrid').innerHTML=this.animals.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(a=>{
      const hit=hits.has(a.name);
      return `<div class="item ${hit?'hit':'miss'}"><span>${a.name}</span><span>${a.region} ${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false;
    this.paint();
    this.resetZoom(false);
  }
}

/* ============================================================
   Find the Constellations
   Two circular star charts (one centred on each celestial pole), each
   reaching 35° past the equator. A constellation is drawn on a chart
   only if all of it fits, so equatorial ones appear on both.
   Star positions and figure lines: d3-celestial by Olaf Frohn (BSD-3).
   ============================================================ */
function findConstellationHTML(id, N){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);">
          &middot; ${N} constellations appear one at a time in random order<br>
          &middot; You're given a name — click its figure on the star chart<br>
          &middot; Switch between the northern and southern sky; constellations near the equator are on both<br>
          &middot; Zoom with the + / − buttons (or pinch / Ctrl+scroll) and drag to pan<br>
          &middot; One click per constellation; the correct one is revealed either way<br>
          &middot; No clock — take your time and see how many you can get
        </div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">score</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">progress</div><div class="value" id="${id}-progressValue">0 / ${N}</div></div>
      </div>
      <div class="map-question">
        <div class="label">click this constellation</div>
        <h3 id="${id}-promptValue"></h3>
      </div>
      <div class="map-feedback" id="${id}-feedback" aria-live="polite"></div>
      <div class="map-next-row"><button id="${id}-nextBtn" style="display:none;">Next constellation &rarr;</button></div>
      <div class="sky-toggle">
        <button id="${id}-north">Northern sky</button>
        <button id="${id}-south">Southern sky</button>
      </div>
      <div class="state-map-wrap map-zoom-wrap">
        <svg class="sky-map" id="${id}-map" viewBox="0 0 600 600" role="img" aria-label="Star chart — click the named constellation"></svg>
      </div>${zoomControlsHTML(id)}
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>All ${N} constellations</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class FindConstellationQuiz{
  // opts.constellations : [{ name, lines: [[[raDeg, decDeg], …], …] }]
  // opts.stars          : [[raDeg, decDeg, magnitude], …]
  constructor(opts){
    this.id=opts.id; this.cons=opts.constellations; this.stars=opts.stars;
    this.N=this.cons.length; this.R=292; this.REACH=125; this.k=1; this.hemi='north';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false; this.hover=null;
    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML=findConstellationHTML(this.id, this.N);
    this.el=key=>document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click',()=>this.start());
    this.el('nextBtn').addEventListener('click',()=>this.next());
    this.el('resetBtn').addEventListener('click',()=>this.reset());
    this.el('north').addEventListener('click',()=>this.setHemisphere('north'));
    this.el('south').addEventListener('click',()=>this.setHemisphere('south'));
    wireShare(this);
    document.addEventListener('keydown',e=>{
      const screen=document.getElementById(`screen-${this.id}`);
      if(e.key==='Enter' && this.answered && screen.classList.contains('active') && this.el('game').style.display!=='none'){
        e.preventDefault(); this.next();
      }
    });
    this.buildMap();
  }

  // Azimuthal equidistant projection around the current pole, drawn as seen
  // from Earth (right ascension runs anticlockwise in the north, clockwise in the south).
  project(ra, dec){
    const north=this.hemi==='north';
    const r=(north ? 90-dec : 90+dec)/this.REACH*this.R;
    const a=ra*Math.PI/180;
    return [300+(north?1:-1)*r*Math.sin(a), 300+r*Math.cos(a)];
  }

  inReach(dec){ return (this.hemi==='north' ? 90-dec : 90+dec) <= this.REACH; }
  isVisible(c){ return c.lines.every(l=>l.every(p=>this.inReach(p[1]))); }

  buildMap(){
    const svg=d3.select(this.el('map'));
    this.layer=svg.append('g');
    this.zoom=d3.zoom().scaleExtent([1,6])
      .extent([[0,0],[600,600]]).translateExtent([[0,0],[600,600]])
      .filter(e=>e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
      .on('zoom',e=>{ this.k=e.transform.k; this.layer.attr('transform',e.transform); this.scaleMarks(); });
    svg.call(this.zoom).on('dblclick.zoom',null)
      .on('click',e=>{ const c=this.pick(e); if(c) this.handleClick(c.name); })
      .on('pointermove',e=>{ if(e.pointerType==='mouse') this.setHover(this.answered ? null : this.pick(e)); })
      .on('pointerleave',()=>this.setHover(null));
    this.el('zoomIn').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1.6));
    this.el('zoomOut').addEventListener('click',()=>svg.transition().duration(200).call(this.zoom.scaleBy,1/1.6));
    this.el('zoomReset').addEventListener('click',()=>this.resetZoom(true));
    this.drawSky();
  }

  drawSky(){
    const L=this.layer; L.selectAll('*').remove();
    L.append('circle').attr('class','sky-disc').attr('cx',300).attr('cy',300).attr('r',this.R+4);
    [30,60,90].forEach(d=>L.append('circle').attr('class','sky-grid').attr('cx',300).attr('cy',300)
      .attr('r',d/this.REACH*this.R).style('stroke-dasharray',d===90?'6 5':null));   // dashed = celestial equator
    this.starDots=L.append('g').selectAll('circle').data(this.stars.filter(s=>this.inReach(s[1]))).join('circle')
      .attr('class','sky-star')
      .attr('cx',s=>this.project(s[0],s[1])[0]).attr('cy',s=>this.project(s[0],s[1])[1])
      .attr('opacity',s=>Math.max(0.45,Math.min(1,1.15-s[2]*0.14)));
    this.visible=this.cons.filter(c=>this.isVisible(c)).map(c=>{
      const lines=c.lines.map(l=>l.map(p=>this.project(p[0],p[1])));
      const all=lines.flat(), xs=all.map(p=>p[0]), ys=all.map(p=>p[1]);
      return { name:c.name, lines, x:(Math.min(...xs)+Math.max(...xs))/2, y:(Math.min(...ys)+Math.max(...ys))/2 };
    });
    this.figures=L.append('g').selectAll('path').data(this.visible).join('path')
      .attr('class','figure')
      .attr('d',c=>c.lines.map(l=>'M'+l.map(p=>p.join(',')).join('L')).join(''));
    this.labels=L.append('g').selectAll('text').data(this.visible).join('text')
      .attr('class','sky-label').attr('x',c=>c.x).attr('y',c=>c.y).text(c=>c.name);
    this.hover=null;
    this.el('north').setAttribute('aria-pressed',this.hemi==='north');
    this.el('south').setAttribute('aria-pressed',this.hemi==='south');
    this.scaleMarks();
    this.paint();
  }

  // Stars grow only gently with zoom; labels keep a constant on-screen size.
  scaleMarks(){
    if(!this.starDots) return;
    const width=this.el('map').clientWidth || 600, unit=600/width;
    this.starDots.attr('r',s=>Math.max(0.7,(5.4-s[2])*0.7)/Math.pow(this.k,0.6));
    this.labels.style('font-size',`${13*unit/this.k}px`);
  }

  // The figure whose nearest line is closest to the pointer (within ~18 screen px),
  // so thin lines are still easy to hit with a finger.
  pick(event){
    const [x,y]=d3.pointer(event,this.layer.node());
    const width=this.el('map').clientWidth || 600;
    let best=null, bestD=18*(600/width)/this.k;
    this.visible.forEach(c=>c.lines.forEach(line=>{
      for(let i=1;i<line.length;i++){
        const [ax,ay]=line[i-1], [bx,by]=line[i], dx=bx-ax, dy=by-ay;
        const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
        const d=Math.hypot(x-ax-t*dx, y-ay-t*dy);
        if(d<bestD){ bestD=d; best=c; }
      }
    }));
    return best;
  }

  setHover(c){
    this.hover=c && !this.isFound(c.name) ? c.name : null;
    this.el('map').classList.toggle('pointing',!!this.hover);
    this.figures.classed('hover',d=>d.name===this.hover);
  }

  isFound(name){ return this.answers.some(a=>a.isCorrect && a.target===name); }

  paint(){
    const last=this.answered ? this.answers[this.answers.length-1] : null;
    const missed=last && !last.isCorrect ? last : null;
    const is=(d,key)=>!!missed && d.name===missed[key];
    this.figures
      .classed('hover',false)
      .classed('correct',d=>this.isFound(d.name))
      .classed('wrong',d=>is(d,'yourClick'))
      .classed('target',d=>is(d,'target'));
    this.figures.filter(d=>is(d,'target')||is(d,'yourClick')).raise();
    this.labels.style('display',d=>this.isFound(d.name)||is(d,'target')||is(d,'yourClick') ? null : 'none');
  }

  setHemisphere(hemi){
    if(hemi===this.hemi) return;
    this.hemi=hemi; this.drawSky(); this.resetZoom(false);
  }

  resetZoom(animate){
    const svg=d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform,d3.zoomIdentity);
  }

  // After a miss, make sure the right answer is on screen.
  reveal(name){
    let c=this.visible.find(v=>v.name===name);
    if(!c){ this.setHemisphere(this.hemi==='north'?'south':'north'); c=this.visible.find(v=>v.name===name); }
    const [tx,ty]=d3.zoomTransform(this.el('map')).apply([c.x,c.y]);
    if(tx<60||tx>540||ty<60||ty>540) this.resetZoom(true);
  }

  start(){
    this.el('intro').style.display='none'; this.el('results').style.display='none'; this.el('game').style.display='block';
    this.queue=shuffled(this.cons.map(c=>c.name)); this.idx=0; this.score=0; this.answers=[]; this.answered=false;
    this.el('scoreValue').textContent='0';
    this.hemi='north'; this.drawSky(); this.resetZoom(false);
    this.showQuestion();
  }

  showQuestion(){
    this.answered=false;
    this.el('progressValue').textContent=`${this.idx} / ${this.N}`;
    this.el('promptValue').textContent=this.queue[this.idx];
    this.el('feedback').textContent=''; this.el('feedback').className='map-feedback';
    this.el('nextBtn').style.display='none';
    this.paint();
  }

  handleClick(name){
    if(this.answered || !this.queue.length || this.isFound(name)) return;
    const target=this.queue[this.idx], isCorrect=name===target;
    this.answered=true; if(isCorrect) this.score++;
    this.answers.push({target,yourClick:name,isCorrect});
    this.el('scoreValue').textContent=this.score;
    this.el('map').classList.remove('pointing');
    if(isCorrect){
      // Correct: straight on to the next one, like the other map quizzes.
      this.idx++;
      if(this.idx>=this.N){ this.end(); return; }
      this.showQuestion();
      this.el('feedback').textContent=`Correct — that's ${target}.`;
      this.el('feedback').className='map-feedback good';
      return;
    }
    this.el('feedback').textContent=`Not quite — you clicked ${name}. ${target} is highlighted in gold.`;
    this.el('feedback').className='map-feedback bad';
    this.paint();
    this.reveal(target);
    this.el('nextBtn').textContent=this.idx===this.N-1 ? 'See results →' : 'Next constellation →';
    this.el('nextBtn').style.display='inline-block'; this.el('nextBtn').focus({preventScroll:true});
  }

  next(){
    if(!this.answered) return;
    this.idx++;
    if(this.idx>=this.N){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.N }; }

  end(){
    this.el('game').style.display='none'; this.el('results').style.display='block';
    this.el('finalScoreLine').textContent=`You found ${this.score} of ${this.N} constellations (${Math.round(this.score/this.N*100)}%).`;
    this.el('finalGrid').innerHTML=this.cons.map(c=>c.name).sort((a,b)=>a.localeCompare(b)).map(name=>{
      const hit=this.isFound(name);
      return `<div class="item ${hit?'hit':'miss'}"><span>${name}</span><span>${hit?'✓':'—'}</span></div>`;
    }).join('');
  }

  reset(){
    this.el('results').style.display='none'; this.el('intro').style.display='block'; this.el('game').style.display='none';
    this.queue=[]; this.idx=0; this.score=0; this.answers=[]; this.answered=false;
    this.hemi='north'; this.drawSky(); this.resetZoom(false);
  }
}

/* ============================================================
   Build lookups & instantiate games
   ============================================================ */

function triviaHTML(id){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <div class="trivia-progress" id="${id}-progress"></div>
      <div class="trivia-q">
        <div class="q-text" id="${id}-qText"></div>
        <div class="trivia-answer-row" style="margin-top:20px;">
          <input type="text" id="${id}-guess" placeholder="Type your answer…" autocomplete="off">
          <button class="btn-primary" id="${id}-submitBtn">Submit</button>
        </div>
        <div class="trivia-reveal" id="${id}-reveal" style="display:none;"></div>
      </div>
      <button id="${id}-nextBtn" style="display:none;">Next question &rarr;</button>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div id="${id}-review"></div>
    </div>
  `;
}

class TriviaQuiz{
  constructor(opts){
    this.id = opts.id;
    this.questions = opts.questions;
    this.rulesHTML = opts.rulesHTML;

    this.idx = 0;
    this.score = 0;
    this.answers = []; // { q, yourAnswer, correct, display }
    this.answered = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = triviaHTML(this.id);
    document.getElementById(`${this.id}-rules`).innerHTML = this.rulesHTML;

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('submitBtn').addEventListener('click', () => this.submit());
    this.el('nextBtn').addEventListener('click', () => this.next());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown', e => {
      if (e.key === 'Enter') { this.answered ? this.next() : this.submit(); }
    });
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.idx = 0;
    this.score = 0;
    this.answers = [];
    this.showQuestion();
  }

  showQuestion(){
    this.answered = false;
    const q = this.questions[this.idx];
    this.el('progress').textContent = `Question ${this.idx + 1} of ${this.questions.length}`;
    this.el('qText').textContent = q.q;
    this.el('guess').value = '';
    this.el('guess').disabled = false;
    this.el('submitBtn').style.display = 'inline-block';
    this.el('reveal').style.display = 'none';
    this.el('nextBtn').style.display = 'none';
    this.el('guess').focus();
  }

  submit(){
    if (this.answered) return;
    const q = this.questions[this.idx];
    const raw = this.el('guess').value;
    if (!raw.trim()) return;
    const key = normalize(raw);
    const isCorrect = q.accepted.map(normalize).includes(key);

    this.answered = true;
    if (isCorrect) this.score++;
    this.answers.push({ q: q.q, yourAnswer: raw.trim(), display: q.display, isCorrect });

    this.el('guess').disabled = true;
    this.el('submitBtn').style.display = 'none';
    const reveal = this.el('reveal');
    reveal.style.display = 'block';
    reveal.className = `trivia-reveal ${isCorrect ? 'correct' : 'incorrect'}`;
    reveal.textContent = isCorrect ? `Correct — ${q.display}` : `Not quite — the answer is ${q.display}`;
    this.el('nextBtn').style.display = 'inline-block';
    this.el('nextBtn').focus();
  }

  next(){
    if (!this.answered) return;
    this.idx++;
    if (this.idx >= this.questions.length){ this.end(); return; }
    this.showQuestion();
  }

  getShareResult(){ return { score: this.score, total: this.questions.length }; }

  end(){
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';
    this.el('finalScoreLine').textContent = `You scored ${this.score} of ${this.questions.length}.`;
    this.el('review').innerHTML = this.answers.map(a => `
      <div class="review-item">
        <div class="rq">${a.q}</div>
        <div class="ra ${a.isCorrect ? 'hit' : 'miss'}">
          Your answer: ${a.yourAnswer} ${a.isCorrect ? '✓' : '—'}
          ${a.isCorrect ? '' : `<span class="correct-note">Correct answer: ${a.display}</span>`}
        </div>
      </div>
    `).join('');
  }

  reset(){
    this.idx = 0;
    this.score = 0;
    this.answers = [];
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
  }
}

/* ============================================================
   Data: California trivia (source: Wikipedia)
   ============================================================ */

function stateTriviaRulesHTML(state, count){
  return `
    &middot; ${count} questions about ${state}, one at a time — no clock, just recall<br>
    &middot; Type your answer and hit enter or submit<br>
    &middot; You'll see the correct answer immediately after each question<br>
    &middot; At the end, review your full scorecard
  `;
}

function estMinutes(count){
  return Math.max(1, Math.round(count * 0.4));
}

function initStateShowcase(quizzes){
  const cardGrid = document.getElementById('showcase-card-grid');
  const screenHost = document.getElementById('showcase-screens');
  const instances = {};

  // Alphabetize automatically — no manual ordering required in the registry above.
  const sorted = [...quizzes].sort((a, b) => a.state.localeCompare(b.state));

  const countEl = document.getElementById('showcase-quiz-count');
  if (countEl) countEl.textContent = `${sorted.length} quiz${sorted.length === 1 ? '' : 'zes'}`;

  sorted.forEach(quiz => {
    const count = quiz.questions.length;

    // Home page card
    cardGrid.insertAdjacentHTML('beforeend', `
      <div class="card">
        <div class="tag">Trivia quiz &middot; ${count} questions</div>
        <h3>${quiz.state}: ${quiz.subtitle}</h3>
        <div class="meta">~${estMinutes(count)} minutes</div>
        <button class="btn-primary" onclick="showScreen('${quiz.id}')">Play</button>
      </div>
    `);

    // Screen + mount point
    screenHost.insertAdjacentHTML('beforeend', `
      <div class="screen" id="screen-${quiz.id}">
        <button class="back-link" onclick="showScreen('home')">&larr; back to arcade</button>
        <div id="${quiz.id}-mount"></div>
      </div>
    `);

    // Quiz instance
    instances[quiz.id] = new TriviaQuiz({
      id: quiz.id,
      questions: quiz.questions,
      rulesHTML: quiz.rulesHTML || stateTriviaRulesHTML(quiz.state, count)
    });
  });

  return instances;
}

// Same pattern as initStateShowcase above, wired to the Canada showcase
// section's mount points (canada-showcase-card-grid / -screens / -quiz-count)
// and keyed off each quiz's `state` field.
function initCanadaShowcase(quizzes){
  const cardGrid = document.getElementById('canada-showcase-card-grid');
  const screenHost = document.getElementById('canada-showcase-screens');
  const instances = {};

  // Alphabetize automatically — no manual ordering required in the registry above.
  const sorted = [...quizzes].sort((a, b) => a.state.localeCompare(b.state));

  const countEl = document.getElementById('canada-showcase-quiz-count');
  if (countEl) countEl.textContent = `${sorted.length} quiz${sorted.length === 1 ? '' : 'zes'}`;

  sorted.forEach(quiz => {
    const count = quiz.questions.length;

    // Home page card
    cardGrid.insertAdjacentHTML('beforeend', `
      <div class="card">
        <div class="tag">Trivia quiz &middot; ${count} questions</div>
        <h3>${quiz.state}: ${quiz.subtitle}</h3>
        <div class="meta">~${estMinutes(count)} minutes</div>
        <button class="btn-primary" onclick="showScreen('${quiz.id}')">Play</button>
      </div>
    `);

    // Screen + mount point
    screenHost.insertAdjacentHTML('beforeend', `
      <div class="screen" id="screen-${quiz.id}">
        <button class="back-link" onclick="showScreen('home')">&larr; back to arcade</button>
        <div id="${quiz.id}-mount"></div>
      </div>
    `);

    // Quiz instance
    instances[quiz.id] = new TriviaQuiz({
      id: quiz.id,
      questions: quiz.questions,
      rulesHTML: quiz.rulesHTML || stateTriviaRulesHTML(quiz.state, count)
    });
  });

  return instances;
}

/* ============================================================
   MINEFIELD ENGINE (guess items in strict descending order —
   one wrong guess ends the round)
   ============================================================ */
function minefieldHTML(id, opts){
  opts = opts || {};
  const itemNoun = opts.itemNoun || 'state';
  const itemNounPlural = opts.itemNounPlural || `${itemNoun}s`;
  const startHint = opts.startHint || 'most populous';
  const metricLabel = opts.metricLabel || 'population';
  const total = opts.total;
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate">
          <div class="label">correct so far</div>
          <div class="value" id="${id}-scoreValue">0</div>
        </div>
        <div class="plate">
          <div class="label">next rank</div>
          <div class="value" id="${id}-rankValue">#1</div>
        </div>
      </div>
      <div class="entry">
        <input type="text" id="${id}-guess" placeholder="Type the next ${itemNoun}…" autocomplete="off">
        <button class="btn-primary" id="${id}-submitBtn">Guess</button>
      </div>
      <div class="feedback" id="${id}-feedback"></div>
      <div class="section-title"><span>Correctly guessed, in order</span><span id="${id}-guessedCount">0</span></div>
      <div id="${id}-mineList" class="mine-list">
        <div class="empty-note">Nothing yet — guess the ${startHint} ${itemNoun} to start.</div>
      </div>
      <div style="margin-top:16px;">
        <button id="${id}-giveupBtn">Give up</button>
      </div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="section-title"><span>Full ranking — all ${total} ${itemNounPlural} by ${metricLabel}</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class MinefieldQuiz{
  constructor(opts){
    this.id = opts.id;
    this.items = opts.items; // [[name, population, tieGroup?], ...] sorted descending; adjacent items sharing a tieGroup may be guessed in either order
    this.lookup = opts.lookup; // normalized name -> canonical
    this.rulesHTML = opts.rulesHTML;
    this.fmtPop = opts.fmtPop || fmtPop; // allow a custom population formatter per instance
    this.itemNoun = opts.itemNoun || 'state';
    this.itemNounPlural = opts.itemNounPlural || `${this.itemNoun}s`;
    this.startHint = opts.startHint || 'most populous';
    this.metricLabel = opts.metricLabel || 'population';
    this.emptyNoteHTML = `<div class="empty-note">Nothing yet — guess the ${this.startHint} ${this.itemNoun} to start.</div>`;

    this.nextIndex = 0;
    this.guessedSoFar = []; // [{name, population}]
    this.running = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = minefieldHTML(this.id, {
      itemNoun: this.itemNoun,
      itemNounPlural: this.itemNounPlural,
      startHint: this.startHint,
      metricLabel: this.metricLabel,
      total: this.items.length
    });
    document.getElementById(`${this.id}-rules`).innerHTML = this.rulesHTML;

    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('submitBtn').addEventListener('click', () => this.submit());
    this.el('giveupBtn').addEventListener('click', () => this.giveUp());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.el('guess').addEventListener('keydown', e => { if (e.key === 'Enter') this.submit(); });
  }

  // Rank label for item i; tied items share the rank of the first member of their group
  rankOf(i){
    const t = this.items[i][2];
    if (!t) return i + 1;
    let j = i;
    while (j > 0 && this.items[j-1][2] === t) j--;
    return j + 1;
  }
  rankLabel(i){ return this.items[i][2] ? `T-${this.rankOf(i)}` : `#${i+1}`; }

  // Names accepted for the current slot: the slot's item, plus any unguessed members of its tie group
  acceptableNames(){
    const idx = this.nextIndex;
    if (idx >= this.items.length) return [];
    const t = this.items[idx][2];
    if (!t) return [this.items[idx][0]];
    const done = new Set(this.guessedSoFar.map(g => g.name));
    return this.items.filter(it => it[2] === t && !done.has(it[0])).map(it => it[0]);
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.nextIndex = 0;
    this.guessedSoFar = [];
    this.renderList();
    this.updateHeader();
    this.el('guess').disabled = false;
    this.el('guess').value = '';
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';
    this.el('guess').focus();
  }

  updateHeader(){
    this.el('scoreValue').textContent = this.guessedSoFar.length;
    const i = Math.min(this.nextIndex, this.items.length - 1);
    this.el('rankValue').textContent = this.items[i][2] ? `#${this.rankOf(i)} (tied)` : `#${this.nextIndex + 1}`;
  }

  submit(){
    if (!this.running) return;
    const raw = this.el('guess').value;
    if (!raw.trim()) return;
    const key = normalize(raw);
    const canonical = this.lookup[key];
    const accepted = this.acceptableNames();
    const hitItem = canonical && accepted.includes(canonical) ? this.items.find(it => it[0] === canonical) : null;
    const targetName = accepted.join(' or ');

    if (hitItem){
      const targetPop = hitItem[1];
      const targetName = hitItem[0];
      this.guessedSoFar.push({ name: targetName, population: targetPop, label: this.rankLabel(this.items.findIndex(it => it[0] === targetName)) });
      this.nextIndex++;
      this.el('guess').value = '';
      this.el('feedback').textContent = `${targetName} — correct! (${this.fmtPop(targetPop)})`;
      this.el('feedback').className = 'feedback good';
      this.renderList();
      this.updateHeader();
      if (this.nextIndex >= this.items.length){ this.end('complete'); return; }
      this.el('guess').focus();
    } else {
      this.end('wrong', { typed: raw.trim(), canonical, targetName });
    }
  }

  renderList(){
    this.el('guessedCount').textContent = this.guessedSoFar.length;
    const container = this.el('mineList');
    container.innerHTML = this.guessedSoFar.length
      ? this.guessedSoFar.map((g, i) => `
          <div class="row"><span><span class="mine-rank-badge">${g.label || `#${i+1}`}</span>${g.name}</span><span class="pop">${this.fmtPop(g.population)}</span></div>
        `).join('')
      : this.emptyNoteHTML;
  }

  giveUp(){
    if (!this.running) return;
    this.end('gaveup');
  }

  getShareResult(){ return { score: this.guessedSoFar.length, total: this.items.length }; }

  end(reason, details){
    if (!this.running) return;
    this.running = false;
    this.el('guess').disabled = true;
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const n = this.guessedSoFar.length;
    const total = this.items.length;
    let line;
    if (reason === 'complete'){
      line = `Perfect run — you named all ${total} ${this.itemNounPlural} in order!`;
    } else if (reason === 'wrong'){
      line = details.canonical
        ? `Game over — you got ${n} of ${total} right. "${details.typed}" is a real ${this.itemNoun}, but it wasn't next — ${details.targetName} was.`
        : `Game over — you got ${n} of ${total} right. "${details.typed}" wasn't recognized; the next ${this.itemNoun} was ${details.targetName}.`;
    } else {
      line = `You stopped after ${n} of ${total} correct.`;
    }
    this.el('finalScoreLine').textContent = line;

    const hitNames = new Set(this.guessedSoFar.map(g => g.name));
    const nextNames = reason === 'wrong' ? new Set(this.acceptableNames()) : new Set();
    this.el('finalGrid').innerHTML = this.items.map(([name, pop], i) => {
      const hit = hitNames.has(name);
      const isMissPoint = nextNames.has(name);
      const cls = hit ? 'hit' : (isMissPoint ? 'next' : 'miss');
      const mark = hit ? '✓' : (isMissPoint ? '✕' : '—');
      return `<div class="item ${cls}"><span>${this.rankLabel(i)} ${name}</span><span>${this.fmtPop(pop)} ${mark}</span></div>`;
    }).join('');
  }

  reset(){
    this.running = false;
    this.nextIndex = 0;
    this.guessedSoFar = [];
    this.el('guess').disabled = false;
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
  }
}

/* ============================================================
   BIG 4 ON THE MAP — MINEFIELD
   A map of the 50 US states plus the southern Canadian provinces.
   The player clicks every state/province that has at least one NBA,
   NFL, MLB or NHL team. One wrong click ends the game.

   - Data comes from sports.json: BIG4_TEAM_REGIONS (required regions,
     name -> teams), BIG4_BONUS_REGIONS (safe to click, not required —
     Washington, DC isn't a state), BIG4_REGION_NOTES (trivia shown on
     the results screen).
   - A team counts where it plays its home games.
   - Alaska and Hawaii are not drawn (no big 4 team plays there, and they'd just add clutter).
   - Zoom/pan works like Find the Canadian City: +/− buttons beneath
     the map, drag to pan, pinch or Ctrl/Cmd+scroll to zoom.
   ============================================================ */

function big4MapHTML(id, total){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin</button>
    </div>

    <div class="game map-quiz" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate"><div class="label">found</div><div class="value" id="${id}-scoreValue">0</div></div>
        <div class="plate"><div class="label">still hidden</div><div class="value" id="${id}-remainingValue">${total}</div></div>
      </div>
      <div class="map-question">
        <div class="label">minefield — one wrong click ends the game</div>
        <h3 class="event-clue">Click every state or province with at least one NBA, NFL, MLB or NHL team</h3>
      </div>
      <div class="state-map-wrap map-zoom-wrap">
        <svg class="state-map big4-map clickable" id="${id}-map" viewBox="0 0 900 600" role="img" aria-label="Map of the United States and southern Canada — click each state or province that has a major pro team"></svg>
      </div>
      ${zoomControlsHTML(id)}
      <div class="map-hover" id="${id}-hover">&nbsp;</div>
      <div class="map-feedback" id="${id}-feedback"></div>
      <div class="map-next-row"><button id="${id}-giveupBtn">Give up</button></div>
    </div>

    <div class="results big4-results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="big4-wrong-note" id="${id}-wrongNote" style="display:none;"></div>
      <div class="section-title"><span>Every state &amp; province with a big 4 team</span><span>Your hits in green</span></div>
      <div id="${id}-finalGrid" class="final-grid big4-grid"></div>
    </div>
  `;
}

class Big4MapQuiz{
  // opts.regions:     { "Arizona": ["Arizona Cardinals", ...], ... }  (required)
  // opts.bonus:       same shape; safe to click but not required (e.g. Washington, DC)
  // opts.notes:       { regionName: "trivia" }  shown on the results screen
  // opts.canadaShown: names of the Canadian provinces to draw
  constructor(opts){
    this.id = opts.id;
    this.regions = opts.regions;
    this.bonus = opts.bonus || {};
    this.notes = opts.notes || {};
    this.canadaShown = opts.canadaShown || [];
    this.targets = Object.keys(this.regions);
    this.N = this.targets.length;
    this.W = 900; this.H = 600; this.k = 1;
    this.found = new Set(); this.bonusFound = new Set();
    this.running = false; this.mapReady = false;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = big4MapHTML(this.id, this.N);
    this.el = key => document.getElementById(`${this.id}-${key}`);
    if (opts.rulesHTML) this.el('rules').innerHTML = opts.rulesHTML;
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('giveupBtn').addEventListener('click', () => this.end('gaveup'));
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    this.loadMap();
  }

  async loadMap(){
    try{
      const [us, ca] = await Promise.all([
        d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json'),
        d3.json('https://cdn.jsdelivr.net/gh/codeforgermany/click_that_hood@main/public/data/canada.geojson')
      ]);
      // us-atlas also contains territories; only the lower 48 + DC belong on this map
      // (Alaska and Hawaii are intentionally left off).
      const DROP = new Set(['Alaska','Hawaii','American Samoa','Guam','Commonwealth of the Northern Mariana Islands','United States Virgin Islands','Puerto Rico']);
      const usF = topojson.feature(us, us.objects.states).features
        .filter(f => !DROP.has(f.properties.name))
        .map(f => ({ ...f, properties:{ name:f.properties.name, country:'US' } }));
      const caF = ca.features
        .filter(f => this.canadaShown.includes(f.properties.name))
        .map(f => ({ ...f, properties:{ name:f.properties.name, country:'CA' } }));

      const W = this.W, H = this.H;
      // Main view: one conic projection framing the lower 48 plus the southern provinces.
      const main = d3.geoConicConformal().parallels([33,55]).rotate([96,0])
        .fitExtent([[8,8],[W-8,H-8]], { type:'MultiPoint', coordinates:[
          [-125,49],[-118,32.5],[-66,47],[-80.5,25],[-96,57],[-122,57],[-60,46],[-82,55]
        ]});
      const path = d3.geoPath(main);

      const svg = d3.select(this.el('map'));
      this.layer = svg.append('g');
      this.shapes = this.layer.selectAll('path').data([...caF, ...usF]).join('path')
        .attr('class', d => `state${d.properties.country==='CA' ? ' canada' : ''}`)
        .attr('d', d => path(d))
        .attr('data-name', d => d.properties.name)
        .on('click', (event, d) => this.handleClick(d.properties.name))
        .on('mouseenter', (event, d) => { if (this.running) this.el('hover').textContent = d.properties.name; })
        .on('mouseleave', () => { this.el('hover').innerHTML = '&nbsp;'; });

      this.zoom = d3.zoom().scaleExtent([1,12])
        .extent([[0,0],[W,H]]).translateExtent([[0,0],[W,H]])
        .filter(e => e.type==='wheel' ? (e.ctrlKey||e.metaKey) : !e.button)
        .on('zoom', e => {
          this.k = e.transform.k;
          this.layer.attr('transform', e.transform);
          svg.classed('zoomed', this.k > 1.001);   // only block page scrolling on touch while zoomed in
        });
      svg.call(this.zoom).on('dblclick.zoom', null);
      this.el('zoomIn').addEventListener('click', () => svg.transition().duration(200).call(this.zoom.scaleBy, 1.8));
      this.el('zoomOut').addEventListener('click', () => svg.transition().duration(200).call(this.zoom.scaleBy, 1/1.8));
      this.el('zoomReset').addEventListener('click', () => this.resetZoom(true));

      this.mapReady = true;
    }catch(err){
      this.el('feedback').textContent = 'The map could not be loaded. Please refresh and try again.';
      this.el('feedback').className = 'map-feedback bad';
      console.error(err);
    }
  }

  resetZoom(animate){
    if (!this.mapReady) return;
    const svg = d3.select(this.el('map'));
    (animate ? svg.transition().duration(250) : svg).call(this.zoom.transform, d3.zoomIdentity);
  }

  isFound(name){ return this.found.has(name) || this.bonusFound.has(name); }

  paint(){
    if (!this.mapReady) return;
    this.shapes.classed('correct', d => this.isFound(d.properties.name))
      .classed('wrong', false).classed('target', false);
  }

  updateHeader(){
    this.el('scoreValue').textContent = this.found.size;
    this.el('remainingValue').textContent = this.N - this.found.size;
  }

  setFeedback(text, cls){
    this.el('feedback').textContent = text;
    this.el('feedback').className = `map-feedback ${cls || ''}`;
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('game').style.display = 'block';
    this.el('results').style.display = 'none';
    this.el('giveupBtn').style.display = 'inline-block';
    this.found.clear(); this.bonusFound.clear();
    this.running = true;
    this.el('map').classList.remove('answered');
    this.resetZoom(false);
    this.paint(); this.updateHeader();
    this.setFeedback('Click a state or province you think has a big 4 team.', '');
  }

  handleClick(name){
    if (!this.running || !this.mapReady) return;
    if (this.isFound(name)) return;               // already found: treat like clicking the ocean

    if (this.bonus[name]){                        // Washington, DC: safe, not required
      this.bonusFound.add(name); this.paint();
      this.setFeedback(`${name} — safe! It isn't a state, so it's a free bonus (not required).`, 'good');
      return;
    }
    if (this.regions[name]){
      this.found.add(name); this.paint(); this.updateHeader();
      const teams = this.regions[name];
      const detail = teams.length <= 3 ? teams.join(', ') : `${teams.length} teams`;
      this.setFeedback(`${name} — correct! (${detail})`, 'good');
      if (this.found.size === this.N) this.end('complete');
      return;
    }
    this.end('wrong', name);                      // mine!
  }

  getShareResult(){ return { score: this.found.size, total: this.N, bonus: this.bonusFound.size }; }

  end(reason, clicked){
    if (!this.running) return;
    this.running = false;
    this.el('hover').innerHTML = '&nbsp;';
    this.el('giveupBtn').style.display = 'none';

    const n = this.found.size;
    let line, noteText = '';
    if (reason === 'complete'){
      line = `Perfect run — you found all ${this.N} states and provinces with a big 4 team!`;
    } else if (reason === 'wrong'){
      line = `Game over — you found ${n} of ${this.N}. No big 4 team plays in ${clicked}.`;
      noteText = this.notes[clicked] || '';
    } else {
      line = `You stopped after finding ${n} of ${this.N}.`;
    }
    this.el('finalScoreLine').textContent = line;
    const noteEl = this.el('wrongNote');
    noteEl.textContent = noteText; noteEl.style.display = noteText ? 'block' : 'none';

    const row = (name, teams, hit, label) => {
      const note = this.notes[name] ? `<div class="big4-note">${this.notes[name]}</div>` : '';
      return `<div class="item big4-item ${hit?'hit':'miss'}"><div><div class="big4-name">${label||name}</div><div class="big4-teams">${teams.join(', ')}</div>${note}</div><span>${hit?'✓':'—'}</span></div>`;
    };
    const rows = this.targets.slice().sort((a,b) => a.localeCompare(b))
      .map(name => row(name, this.regions[name], this.found.has(name)));
    // Bonus regions only appear in the answers if the player actually clicked them.
    Object.keys(this.bonus).filter(name => this.bonusFound.has(name)).forEach(name =>
      rows.push(row(name, this.bonus[name], true, `${name} <em>(bonus — not a state)</em>`)));
    this.el('finalGrid').innerHTML = rows.join('');
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';
  }

  reset(){
    this.running = false;
    this.found.clear(); this.bonusFound.clear();
    this.el('results').style.display = 'none';
    this.el('game').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.el('map').classList.remove('answered');
    this.resetZoom(false);
    this.paint(); this.updateHeader();
  }
}

/* ============================================================
   SPORTS — SPOT THE REAL TEAM (timed minefield)
   Four team names appear; exactly one is a real NBA / NFL / NHL / MLB
   team. Click it. Any wrong pick ends the quiz; so does the clock.

   FakeTeamFactory builds the three impostors for each question. It has
   no DOM code, so it can be unit-tested on its own. Fakes come in five
   difficulty tiers, and the quiz moves up a level every few questions:
     1  absurd      real city + nonsense nickname      "Denver Spreadsheets"
     2  invented    real city + believable-but-unused  "Memphis Herons"
                    nickname
     3  mashup      any real city + any real nickname  "Miami Seahawks"
                    from the Big 4 (never a real team)
     4  lookalike   city AND nickname both come from   "San Antonio Heat"
                    the same league as the real team
     5  near-miss   same league, and it keeps either   "Boston Knicks",
                    the real team's city or nickname,  "Dallas Rockets"
                    or swaps two teams from one region
   Every fake is checked against all current teams plus a blacklist of
   defunct/renamed Big 4 teams and MLS/WNBA/CFL teams (otherRealTeams in
   sports.json), so a "fake" can never secretly be a real team.
   ============================================================ */
class FakeTeamFactory{
  // d: { leagues:{NBA:[names]...}, regions, bonus, multiWordNicknames, cityAliases,
  //      extraCities, absurdNicknames, plausibleNicknames, otherRealTeams }
  constructor(d){
    this.cityAlias = d.cityAliases || {};
    const multi = d.multiWordNicknames || [];

    const regionOf = {};
    [d.regions, d.bonus].forEach(map => Object.entries(map || {}).forEach(([region, names]) => {
      names.forEach(n => { regionOf[n] = region; });
    }));

    // Split every team name into { city, nick }. Teams without a city (the Athletics) get city ''.
    this.teams = [];
    Object.entries(d.leagues).forEach(([league, names]) => names.forEach(full => {
      const nick = multi.find(m => full === m || full.endsWith(' ' + m)) || full.split(' ').pop();
      const city = full === nick ? '' : full.slice(0, full.length - nick.length).trim();
      this.teams.push({ full, league, city, nick, region: regionOf[full] || null });
    }));
    this.byLeague = {};
    this.teams.forEach(t => { (this.byLeague[t.league] = this.byLeague[t.league] || []).push(t); });

    // Anything in here is real, so a fake may never match it.
    this.realKeys = new Set(this.teams.map(t => this.key(t.city, t.nick)));
    (d.otherRealTeams || []).forEach(n => this.realKeys.add(normalize(n)));

    const cityTeams = this.teams.filter(t => t.city);
    this.cities = [...new Set([...cityTeams.map(t => this.canonCity(t.city)), ...(d.extraCities || [])])];
    this.nicks = [...new Set(cityTeams.map(t => t.nick))];

    // nickname -> regions where a real team uses it. "Texas Cowboys" or "Colorado Nuggets" would
    // be a regional name for a real team, so those combinations are rejected.
    this.nickRegions = {};
    this.teams.forEach(t => {
      if (!t.region) return;
      (this.nickRegions[t.nick] = this.nickRegions[t.nick] || new Set()).add(normalize(t.region));
    });

    this.absurd = d.absurdNicknames;
    this.plausible = d.plausibleNicknames;
  }

  canonCity(c){ return this.cityAlias[c] || c; }
  key(city, nick){ return normalize(`${this.canonCity(city)} ${nick}`); }
  pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
  label(city, nick){ return city ? `${city} ${nick}` : nick; }

  // One raw candidate for a tier (not yet validated), or null if this roll can't produce one.
  candidate(tier, ans){
    const cityless = !ans.city;                 // real answer has no city, so fakes must have none either
    if (cityless && tier > 2) tier = 2;
    if (tier === 1) return { city: cityless ? '' : this.pick(this.cities), nick: this.pick(this.absurd) };
    if (tier === 2) return { city: cityless ? '' : this.pick(this.cities), nick: this.pick(this.plausible) };
    if (tier === 3) return { city: this.pick(this.cities), nick: this.pick(this.nicks) };

    const league = (this.byLeague[ans.league] || []).filter(t => t.full !== ans.full && t.city);
    if (!league.length) return null;

    if (tier === 4){
      const a = this.pick(league), b = this.pick(league);
      if (a === b || (a.region && a.region === b.region)) return null;
      return { city: this.canonCity(a.city), nick: b.nick };
    }

    // Tier 5. Prefer teams from the real answer's own region (Texas, Pennsylvania, California...).
    const near = list => {
      const same = list.filter(t => t.region && t.region === ans.region);
      return same.length && Math.random() < 0.75 ? this.pick(same) : this.pick(list);
    };
    const strategy = this.pick(['keepCity', 'keepNick', 'swap']);
    if (strategy === 'keepCity'){
      return { city: ans.city, nick: near(league).nick };
    }
    if (strategy === 'keepNick'){
      const others = league.filter(t => this.canonCity(t.city) !== this.canonCity(ans.city));
      return others.length ? { city: this.canonCity(near(others).city), nick: ans.nick } : null;
    }
    // swap: the city of one team + the nickname of another team from the same region and league
    const groups = {};
    league.forEach(t => { if (t.region) (groups[t.region] = groups[t.region] || []).push(t); });
    const usable = Object.entries(groups).filter(([, g]) => new Set(g.map(t => t.city)).size > 1);
    if (!usable.length) return null;
    const mine = usable.find(([r]) => r === ans.region);
    const group = (mine && Math.random() < 0.75 ? mine : this.pick(usable))[1];
    const a = this.pick(group), b = this.pick(group);
    return a.city === b.city ? null : { city: this.canonCity(a.city), nick: b.nick };
  }

  valid(c, ans, ctx, tier, avoidRepeats){
    const k = this.key(c.city, c.nick);
    if (this.realKeys.has(k) || ctx.keys.has(k)) return false;
    if (avoidRepeats && ctx.used.has(k)) return false;

    const city = this.canonCity(c.city);
    const regions = this.nickRegions[c.nick];
    if (city && regions && regions.has(normalize(city))) return false;   // regional name for a real team

    // Only tier-5 fakes may reuse the real team's city or nickname, and at most one of each.
    const shareCity = city && city === this.canonCity(ans.city);
    const shareNick = c.nick === ans.nick;
    if (shareCity && (tier < 5 || ctx.sharedCity)) return false;
    if (shareNick && (tier < 5 || ctx.sharedNick)) return false;

    if (city && ctx.cities.has(city)) return false;    // the three fakes stay distinct from each other
    if (ctx.nicks.has(c.nick)) return false;
    return true;
  }

  accept(c, tier, ans, ctx){
    const k = this.key(c.city, c.nick);
    const city = this.canonCity(c.city);
    ctx.keys.add(k); ctx.used.add(k);
    if (city) ctx.cities.add(city);
    ctx.nicks.add(c.nick);
    if (city && city === this.canonCity(ans.city)) ctx.sharedCity = true;
    if (c.nick === ans.nick) ctx.sharedNick = true;
    return { name: this.label(c.city, c.nick), tier };
  }

  fake(tier, ans, ctx){
    for (let i = 0; i < 80; i++){
      const c = this.candidate(tier, ans);
      // after 50 tries, stop insisting on fakes that haven't appeared earlier in the round
      if (c && this.valid(c, ans, ctx, tier, i < 50)) return this.accept(c, tier, ans, ctx);
    }
    if (tier > 1) return this.fake(tier - 1, ans, ctx);     // couldn't find one at this tier: drop a tier
    for (;;){                                                // tier 1 can't realistically fail; last-ditch guard
      const c = this.candidate(1, ans);
      if (!this.realKeys.has(this.key(c.city, c.nick)) && !ctx.keys.has(this.key(c.city, c.nick))) return this.accept(c, 1, ans, ctx);
    }
  }

  // Three fakes for one question. At least one sits at `level`; the others are at `level` or one below.
  // `used` is a Set of fake keys already shown this round (so fakes don't repeat).
  fakes(level, ans, used){
    const tiers = [level];
    for (let i = 0; i < 2; i++) tiers.push(level > 1 && Math.random() < 0.3 ? level - 1 : level);
    tiers.sort((a, b) => b - a);        // hardest first: they get first claim on the scarce "shared" slots
    const ctx = { keys: new Set(), used: used || new Set(), cities: new Set(), nicks: new Set(), sharedCity: false, sharedNick: false };
    return tiers.map(t => this.fake(t, ans, ctx));
  }
}

function realTeamQuizHTML(id){
  return `
    <div id="${id}-intro">
      <div class="plate" style="margin-bottom:18px;">
        <div class="label">rules</div>
        <div style="font-size:14px; line-height:1.7; color:var(--paper);" id="${id}-rules"></div>
      </div>
      <button class="btn-primary" id="${id}-startBtn">Begin — start the clock</button>
    </div>

    <div class="game" id="${id}-game" style="display:none;">
      <div class="top-row">
        <div class="plate timer" id="${id}-timerPlate">
          <div class="label">time remaining</div>
          <div class="value" id="${id}-timerValue">--:--</div>
        </div>
        <div class="plate">
          <div class="label">score</div>
          <div class="value" id="${id}-scoreValue">0</div>
        </div>
        <div class="plate">
          <div class="label">level</div>
          <div class="value" id="${id}-levelValue">1</div>
        </div>
      </div>

      <div class="quiz-prompt">
        <div class="prompt-label">one is a real NBA, NFL, NHL or MLB team — three are impostors</div>
        <div class="prompt-value mc-clue">Which team is real?</div>
      </div>
      <div class="mc-options" id="${id}-options"></div>
      <div class="feedback" id="${id}-feedback" style="text-align:center;"></div>
      <div style="text-align:center;">
        <button id="${id}-endBtn" title="End the quiz now">End quiz</button>
      </div>
    </div>

    <div class="results" id="${id}-results" style="display:none;">
      ${resultsActionsHTML(id)}
      <div class="final-score" id="${id}-finalScoreLine"></div>
      <div class="rt-reason" id="${id}-reason"></div>
      <div id="${id}-lastQ" style="display:none;">
        <div class="section-title"><span>The question that ended it</span><span>The real team in green</span></div>
        <div class="rt-opts" id="${id}-lastOpts"></div>
      </div>
      <div class="section-title"><span>Real teams you spotted, in order</span><span id="${id}-spottedCount"></span></div>
      <div id="${id}-finalGrid" class="final-grid"></div>
    </div>
  `;
}

class RealTeamQuiz{
  // opts: { id, duration, data (see FakeTeamFactory), rulesHTML, questionsPerLevel?, maxLevel? }
  constructor(opts){
    this.id = opts.id;
    this.duration = opts.duration;
    this.perLevel = opts.questionsPerLevel || 5;
    this.maxLevel = opts.maxLevel || 5;
    this.factory = new FakeTeamFactory(opts.data);

    this.running = false;
    this.locked = false;
    this.timerId = null;
    this.timeLeft = this.duration;
    this.score = 0;
    this.qNum = 0;
    this.level = 1;
    this.history = [];        // real teams spotted, in order
    this.bag = [];            // shuffled real teams still to be asked (refilled when empty)
    this.usedFakes = new Set();
    this.current = null;

    initScreen(this.id);
    registerQuiz(this);
    document.getElementById(`${this.id}-mount`).innerHTML = realTeamQuizHTML(this.id);
    this.el = key => document.getElementById(`${this.id}-${key}`);
    this.el('rules').innerHTML = `
      &middot; ${minutesLabel(this.duration)} on the clock, starting when you hit begin<br>
      ${opts.rulesHTML}
    `;
    const metaEl = document.getElementById(`${this.id}-meta`);
    if (metaEl) metaEl.textContent = `${minutesLabel(this.duration)} · one wrong pick ends it`;

    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('endBtn').addEventListener('click', () => this.end('quit'));
    this.el('resetBtn').addEventListener('click', () => this.reset());
    wireShare(this);
    // Keys 1-4 pick the matching option (only while this quiz is on screen and running).
    document.addEventListener('keydown', e => {
      if (!this.running || this.locked || e.ctrlKey || e.metaKey || e.altKey) return;
      const screen = document.getElementById(`screen-${this.id}`);
      if (!screen || !screen.classList.contains('active')) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4){
        const btn = this.el('options').children[n - 1];
        if (btn) btn.click();
      }
    });
    this.updateTimerDisplay();
  }

  start(){
    this.el('intro').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('game').style.display = 'block';
    this.running = true;
    this.locked = false;
    this.timeLeft = this.duration;
    this.score = 0;
    this.qNum = 0;
    this.level = 1;
    this.history = [];
    this.bag = shuffled(this.factory.teams);      // real answers: random draw from every team in all four leagues
    this.usedFakes = new Set();
    this.el('scoreValue').textContent = '0';
    this.el('endBtn').disabled = false;
    this.updateTimerDisplay();
    this.showQuestion();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  tick(){
    this.timeLeft--;
    this.updateTimerDisplay();
    if (this.timeLeft <= 0) this.end('time');
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 30);
  }

  levelFor(qNum){ return Math.min(this.maxLevel, 1 + Math.floor((qNum - 1) / this.perLevel)); }

  showQuestion(){
    this.qNum++;
    this.level = this.levelFor(this.qNum);
    if (!this.bag.length) this.bag = shuffled(this.factory.teams);
    const answer = this.bag.pop();
    const fakes = this.factory.fakes(this.level, answer, this.usedFakes);
    const options = shuffled([
      { name: answer.full, real: true },
      ...fakes.map(f => ({ name: f.name, real: false }))
    ]);
    this.current = { answer, options, level: this.level };
    this.locked = false;

    this.el('levelValue').textContent = this.level;
    this.el('feedback').textContent = '';
    this.el('feedback').className = 'feedback';
    const box = this.el('options');
    box.innerHTML = '';
    options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mc-option';
      const key = document.createElement('span');
      key.className = 'rt-key';
      key.textContent = i + 1;
      btn.append(key, opt.name);
      btn.addEventListener('click', () => this.choose(btn, opt));
      box.appendChild(btn);
    });
  }

  choose(btn, opt){
    if (!this.running || this.locked) return;
    this.locked = true;
    if (!opt.real){ this.end('wrong', opt); return; }     // minefield: one wrong pick ends it
    btn.classList.add('correct');
    this.score++;
    this.history.push({ name: this.current.answer.full, league: this.current.answer.league });
    this.el('scoreValue').textContent = this.score;
    setTimeout(() => { if (this.running) this.showQuestion(); }, 450);
  }

  getShareResult(){
    // Open-ended: there is no fixed total, so the emoji is judged against a
    // full run of the difficulty ladder (every level's worth of questions).
    const fullRun = this.perLevel * this.maxLevel;
    const n = this.score;
    return {
      score: n,
      total: null,
      ratio: Math.min(1, n / fullRun),
      scoreText: `${n} real team${n === 1 ? '' : 's'} spotted \u00B7 level ${this.level}/${this.maxLevel}`
    };
  }

  end(reason, pickedOpt){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';

    const n = this.score;
    this.el('finalScoreLine').innerHTML =
      `You spotted ${n} real team${n === 1 ? '' : 's'}. <span>Reached level ${this.level} of ${this.maxLevel}` +
      (n ? ` &middot; ${n * 3} impostor${n * 3 === 1 ? '' : 's'} dodged` : '') + `</span>`;

    const reasonEl = this.el('reason');
    const lastQ = this.el('lastQ');
    lastQ.style.display = 'none';
    if (reason === 'wrong'){
      reasonEl.textContent = `Wrong pick — "${pickedOpt.name}" isn't a real team. ${fmtTime(this.timeLeft)} was left on the clock.`;
      this.el('lastOpts').innerHTML = this.current.options.map(o => {
        const cls = o.real ? 'real' : (o === pickedOpt ? 'picked' : '');
        const note = o.real ? `real · ${this.current.answer.league}` : (o === pickedOpt ? 'your pick — fake' : 'fake');
        return `<div class="rt-opt ${cls}"><span class="rt-name">${o.name}</span><span class="rt-note">${note}</span></div>`;
      }).join('');
      lastQ.style.display = 'block';
    } else if (reason === 'time'){
      reasonEl.textContent = `Time's up — you made it through the full ${minutesLabel(this.duration)} without a wrong pick.`;
    } else {
      reasonEl.textContent = 'You ended the quiz early.';
    }

    this.el('spottedCount').textContent = this.history.length;
    this.el('finalGrid').innerHTML = this.history.length
      ? this.history.map(h => `<div class="item hit"><span>${h.name}</span><span>${h.league} ✓</span></div>`).join('')
      : '<div class="empty-note">None this time — the first fake got you.</div>';
  }

  reset(){
    this.running = false;
    this.locked = false;
    clearInterval(this.timerId);
    this.timeLeft = this.duration;
    this.score = 0;
    this.qNum = 0;
    this.level = 1;
    this.history = [];
    this.el('scoreValue').textContent = '0';
    this.el('levelValue').textContent = '1';
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
    this.updateTimerDisplay();
  }
}

/* ============================================================
   Node/CommonJS export shim — enables unit testing with Jest.
   Has no effect in the browser (module is undefined there), so
   the app's normal <script> loading is unaffected.
   ============================================================ */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    normalize,
    fmtTime,
    minutesLabel,
    shuffled,
    fmtPopWorld,
    fmtPop,
    fmtPopCA,
    fmtElev,
    fmtLen,
    sharePercent,
    shareEmoji,
    buildShareText,
    withinOneEdit,
    FreeRecallGame,
    HintedFreeRecallGame,
    PresidentsRecallGame,
    MinefieldQuiz,
    PromptQuiz,
    StateMapQuiz,
    CountryOutlineQuiz,
    ConstellationNameQuiz,
    Big4MapQuiz,
    FakeTeamFactory,
    RealTeamQuiz,
  };
}

/* ============================================================
   CLOSEST CALL — guess the answer, score by how near you rank
   Each question has a ranked list (answer first). Points depend on
   the guess's rank; equal values share a rank. No clock of its own
   (Daily Blitz adds one, which calls end()).
   ============================================================ */
const CLOSEST_POINTS = rank => rank === 1 ? 10 : rank === 2 ? 7 : rank === 3 ? 5 : rank <= 5 ? 3 : rank <= 10 ? 1 : 0;

class ClosestCallQuiz{
  // opts: { id, questions, lookups: {type: aliasLookup}, rankings: {key: [[name, number]]}, roundSize }
  constructor(opts){
    Object.assign(this, opts);
    initScreen(this.id);
    registerQuiz(this);
    const id = this.id;
    this.el = key => document.getElementById(`${id}-${key}`);
    document.getElementById(`${id}-mount`).innerHTML = `
      <div id="${id}-intro">
        <p class="subtitle">${this.roundSize} questions, one guess each. Exact answer: 10 points. Ranked 2nd: 7. 3rd: 5. 4th or 5th: 3. 6th to 10th: 1.</p>
        <button id="${id}-startBtn" class="btn-primary">Begin</button>
      </div>
      <div id="${id}-game" style="display:none">
        <div class="top-row">
          <div class="plate"><div class="label">Question</div><div class="value" id="${id}-num"></div></div>
          <div class="plate"><div class="label">Score</div><div class="value" id="${id}-score"></div></div>
        </div>
        <div class="quiz-prompt"><div class="prompt-label" id="${id}-cat"></div><div class="prompt-value" id="${id}-prompt"></div></div>
        <div class="entry"><input type="text" id="${id}-guess" autocomplete="off" aria-label="Your guess"><button id="${id}-guessBtn">Guess</button></div>
        <div class="feedback" id="${id}-feedback" aria-live="polite"></div>
        <div id="${id}-reveal" class="reveal" aria-live="polite"></div>
        <button id="${id}-nextBtn" class="btn-primary" style="display:none">Next question</button>
      </div>
      <div id="${id}-results" style="display:none">
        ${resultsActionsHTML(id)}
        <div class="final-score" id="${id}-final"></div>
        <div class="section-title">Your round</div>
        <div id="${id}-rows"></div>
      </div>`;
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('resetBtn').addEventListener('click', () => this.start());
    this.el('guessBtn').addEventListener('click', () => this.submit());
    this.el('nextBtn').addEventListener('click', () => this.next());
    this.el('guess').addEventListener('keydown', e => {
      if (e.key === 'Enter'){ e.preventDefault(); this.submit(); }
    });
    wireShare(this);
  }

  start(){
    this.round = shuffled(this.questions).slice(0, this.roundSize);
    this.index = 0;
    this.score = 0;
    this.log = [];
    this.el('intro').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('game').style.display = 'block';
    this.show();
  }

  // Alias lookups map to a name, or (presidents) to a list of names.
  canon(type, str){
    const lookup = this.lookups[type];
    return lookup ? [].concat(lookup[normalize(str)] || []) : [];
  }

  keys(type, strings){
    return strings.flatMap(s => [s, ...this.canon(type, s)]).map(s => normalize(s).replace(/ /g, ''));
  }

  entries(q){
    const list = q.ranking
      ? [...this.rankings[q.ranking]].sort((a, b) => a[1] - b[1])
          .map(([name, n]) => [name, `population ${n.toLocaleString('en-US')}`])
      : q.list;
    return list.map(([name, value, ...aliases]) => ({
      name, value,
      rank: list.findIndex(x => x[1] === value) + 1,
      keys: this.keys(q.type, [name, ...aliases])
    }));
  }

  show(){
    const q = this.round[this.index];
    this.current = this.entries(q);
    this.answered = false;
    this.unlisted = null;
    this.el('num').textContent = `${this.index + 1}/${this.round.length}`;
    this.el('score').textContent = this.score;
    this.el('cat').textContent = q.cat;
    this.el('prompt').textContent = q.prompt;
    this.el('reveal').innerHTML = '';
    this.el('feedback').textContent = '';
    this.el('nextBtn').style.display = 'none';
    this.el('guessBtn').disabled = false;
    const input = this.el('guess');
    input.disabled = false;
    input.value = '';
    input.focus();
  }

  submit(){
    const typed = this.el('guess').value.trim();
    if (!typed || this.answered) return;
    const q = this.round[this.index];
    const keys = this.keys(q.type, [typed]);
    const say = msg => { this.el('feedback').textContent = msg; };
    if ((q.exclude || []).some(x => keys.includes(normalize(x).replace(/ /g, '')))){
      say('That one is excluded from this question. Try another.');
      return;
    }
    const matches = this.current.filter(e => e.keys.some(k => keys.includes(k)));
    if (matches.length > 1){ say('That could be more than one answer. Use the full name.'); return; }
    const hit = matches[0];
    // An unknown name might be a typo, so ask for a second press before it costs the question.
    if (!hit && !this.canon(q.type, typed).length && this.unlisted !== typed){
      this.unlisted = typed;
      say('Not recognized. Check the spelling, or guess again to lock it in.');
      return;
    }
    this.reveal(q, typed, hit);
  }

  reveal(q, typed, hit){
    this.answered = true;
    const points = hit ? CLOSEST_POINTS(hit.rank) : 0;
    this.score += points;
    const best = this.current[0];
    const yours = hit
      ? `${hit.name}, ${hit.value}${hit.rank <= 10 ? ` (ranked #${hit.rank})` : ''}`
      : `${typed}, not among the ranked answers`;
    this.log.push({ prompt: q.prompt, answer: `${best.name}, ${best.value}`, yours, points });
    this.el('score').textContent = this.score;
    this.el('feedback').textContent = '';
    this.el('reveal').innerHTML = this.rowHTML(this.log[this.log.length - 1]);
    this.el('guess').disabled = true;
    this.el('guessBtn').disabled = true;
    const btn = this.el('nextBtn');
    btn.textContent = this.index + 1 < this.round.length ? 'Next question' : 'See results';
    btn.style.display = 'inline-block';
    btn.focus();
  }

  rowHTML(r){
    const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    const tone = r.points === 10 ? 'exact' : r.points ? 'close' : 'miss';
    return `<div class="closest-row ${tone}">
      <strong>+${r.points} ${r.points === 1 ? 'point' : 'points'}</strong>
      <div>Answer: ${esc(r.answer)}</div>
      <div>Your guess: ${esc(r.yours)}</div>
    </div>`;
  }

  next(){
    this.index++;
    if (this.index < this.round.length){ this.show(); return; }
    this.end();
  }

  // Also called mid-round when the Daily Blitz clock runs out.
  end(){
    this.el('game').style.display = 'none';
    this.el('final').textContent = `You scored ${this.score} of ${this.round.length * 10} points, with ${this.log.length} of ${this.round.length} questions answered.`;
    this.el('rows').innerHTML = this.log.map(r => `<p>${r.prompt}</p>${this.rowHTML(r)}`).join('');
    this.el('results').style.display = 'block';
  }

  reset(){
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
  }

  getShareResult(){
    return { score: this.score, total: this.round.length * 10, dailyText: `Scored ${this.score} points` };
  }
}

/* ============================================================
   LINE THEM UP — tap four items into order
   Each question draws 4 items at random from its list. One point
   for every pair left in the right relative order (6 per question).
   No clock of its own (Daily Blitz adds one, which calls end()).
   ============================================================ */
class LineUpQuiz{
  // opts: { id, questions: [{ cat, prompt, first, last, desc?, items: [[name, value, shown]] }], roundSize }
  constructor(opts){
    Object.assign(this, opts);
    initScreen(this.id);
    registerQuiz(this);
    const id = this.id;
    this.el = key => document.getElementById(`${id}-${key}`);
    this.el('mount').innerHTML = `
      <div id="${id}-intro">
        <p class="subtitle">${this.roundSize} questions. Tap four things into order, then check. You get 1 point for every pair in the right order, so up to 6 a question.</p>
        <button id="${id}-startBtn" class="btn-primary">Begin</button>
      </div>
      <div id="${id}-game" style="display:none">
        <div class="top-row">
          <div class="plate"><div class="label">Question</div><div class="value" id="${id}-num"></div></div>
          <div class="plate"><div class="label">Score</div><div class="value" id="${id}-score"></div></div>
        </div>
        <div class="quiz-prompt"><div class="prompt-label" id="${id}-cat"></div><div class="prompt-value lineup-prompt" id="${id}-prompt"></div></div>
        <div class="lineup-end" id="${id}-first"></div>
        <ol class="lineup-slots" id="${id}-slots"></ol>
        <div class="lineup-end" id="${id}-last"></div>
        <div class="lineup-tray" id="${id}-tray"></div>
        <div class="feedback" id="${id}-feedback" aria-live="polite" style="text-align:center;"></div>
        <div style="text-align:center;">
          <button id="${id}-checkBtn" class="btn-primary">Check order</button>
          <button id="${id}-nextBtn" class="btn-primary" style="display:none"></button>
        </div>
      </div>
      <div id="${id}-results" style="display:none">
        ${resultsActionsHTML(id)}
        <div class="final-score" id="${id}-final"></div>
        <div class="section-title">Your round</div>
        <div id="${id}-rows"></div>
      </div>`;
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('resetBtn').addEventListener('click', () => this.start());
    this.el('checkBtn').addEventListener('click', () => this.check());
    this.el('nextBtn').addEventListener('click', () => this.next());
    wireShare(this);
  }

  start(){
    this.round = shuffled(this.questions).slice(0, this.roundSize);
    this.index = 0;
    this.score = 0;
    this.log = [];
    this.el('intro').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('game').style.display = 'block';
    this.show();
  }

  show(){
    const q = this.round[this.index];
    // Indices into q.items (stored in correct order), so sorting them gives the answer.
    this.tray = shuffled(q.items.map((_, i) => i)).slice(0, 4);
    this.answer = [...this.tray].sort((a, b) => a - b);
    this.picks = [];
    this.answered = false;
    this.el('num').textContent = `${this.index + 1}/${this.round.length}`;
    this.el('score').textContent = this.score;
    this.el('cat').textContent = q.cat;
    this.el('prompt').textContent = q.prompt;
    this.el('first').textContent = q.first;
    this.el('last').textContent = q.last;
    this.el('feedback').textContent = '';
    this.el('nextBtn').style.display = 'none';
    this.el('checkBtn').style.display = 'inline-block';
    this.draw();
  }

  button(label, className, onClick){
    const b = document.createElement('button');
    b.type = 'button';
    b.className = className;
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  // Slots fill from the top; tapping a filled slot sends that item back.
  draw(focus){
    const items = this.round[this.index].items;
    const slots = this.el('slots'), tray = this.el('tray');
    slots.innerHTML = '';
    tray.innerHTML = '';
    for (let n = 0; n < 4; n++){
      const li = document.createElement('li');
      const i = this.picks[n];
      if (i === undefined) li.className = 'empty';
      else {
        const b = this.button(items[i][0], 'lineup-item', () => {
          this.picks.splice(n, 1);
          this.draw(i);
        });
        b.title = 'Remove';
        li.appendChild(b);
      }
      slots.appendChild(li);
    }
    this.tray.forEach(i => {
      const b = this.button(items[i][0], 'lineup-item', () => {
        this.picks.push(i);
        this.draw(this.tray.find(x => !this.picks.includes(x)));
      });
      b.disabled = this.picks.includes(i);
      b.dataset.item = i;
      tray.appendChild(b);
    });
    this.el('checkBtn').disabled = this.picks.length < 4;
    // Rebuilding drops keyboard focus, so put it back on the next sensible button.
    if (focus !== undefined) tray.querySelector(`[data-item="${focus}"]`)?.focus();
    else if (this.picks.length === 4) this.el('checkBtn').focus();
  }

  check(){
    if (this.answered || this.picks.length < 4) return;
    this.answered = true;
    const q = this.round[this.index];
    let points = 0;
    this.picks.forEach((a, n) => this.picks.slice(n + 1).forEach(b => { if (a < b) points++; }));
    this.score += points;
    const entry = { prompt: q.prompt, points, first: q.first,
      order: this.answer.map((i, n) => ({ name: q.items[i][0], shown: q.items[i][2], right: this.picks[n] === i })) };
    this.log.push(entry);
    // The ladder now shows the correct order; green marks the places you had right.
    this.el('slots').innerHTML = this.slotsHTML(entry);
    this.el('tray').innerHTML = '';
    this.el('score').textContent = this.score;
    this.el('feedback').textContent = points === 6 ? 'Perfect order, +6 points.' : `+${points} ${points === 1 ? 'point' : 'points'}. The correct order is shown above.`;
    this.el('checkBtn').style.display = 'none';
    const btn = this.el('nextBtn');
    btn.textContent = this.index + 1 < this.round.length ? 'Next question' : 'See results';
    btn.style.display = 'inline-block';
    btn.focus();
  }

  slotsHTML(entry){
    return entry.order.map(o =>
      `<li class="${o.right ? 'right' : 'wrong'}"><div class="lineup-item"><span>${o.name} ${o.right ? '✓' : '✗'}</span><span>${o.shown}</span></div></li>`).join('');
  }

  next(){
    this.index++;
    if (this.index < this.round.length){ this.show(); return; }
    this.end();
  }

  // Also called mid-round when the Daily Blitz clock runs out.
  end(){
    this.el('game').style.display = 'none';
    this.el('final').textContent = `You scored ${this.score} of ${this.round.length * 6} points, with ${this.log.length} of ${this.round.length} questions answered.`;
    this.el('rows').innerHTML = this.log.map(e =>
      `<p>${e.prompt} (${e.first.toLowerCase()} at the top): ${e.points}/6</p><ol class="lineup-slots">${this.slotsHTML(e)}</ol>`).join('');
    this.el('results').style.display = 'block';
  }

  reset(){
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
  }

  getShareResult(){
    return { score: this.score, total: this.round.length * 6, dailyText: `Scored ${this.score} points` };
  }
}

/* ============================================================
   NAME ANY… — "Name any ___ starting with _"
   Letters run A to Z and wrap around; the category is random.
   An answer can't be reused within a round.
   ============================================================ */
class NameAnyQuiz{
  // opts: { id, duration, categories: [{ label, items: [{id, letter}], find(typed) -> [{id, letter}] }] }
  constructor(opts){
    Object.assign(this, opts);
    initScreen(this.id);
    registerQuiz(this);
    const id = this.id;
    this.el = key => document.getElementById(`${id}-${key}`);
    this.el('mount').innerHTML = `
      <div id="${id}-intro">
        <p class="subtitle">${minutesLabel(this.duration)}. Name anything in the category that starts with the letter, then press Enter or Guess. Letters run A to Z and start over. No repeat answers. Skipping moves to the next letter. Presidents go by last name; "The", "A" and book numbers don't count.</p>
        <button id="${id}-startBtn" class="btn-primary">Begin — start the clock</button>
      </div>
      <div id="${id}-game" style="display:none">
        <div class="top-row">
          <div class="plate timer" id="${id}-timerPlate"><div class="label">time remaining</div><div class="value" id="${id}-timerValue"></div></div>
          <div class="plate"><div class="label">score</div><div class="value" id="${id}-score"></div></div>
        </div>
        <div class="quiz-prompt"><div class="prompt-value" id="${id}-prompt"></div></div>
        <div class="entry"><input type="text" id="${id}-guess" autocomplete="off" aria-label="Your answer"><button id="${id}-guessBtn">Guess</button></div>
        <div class="feedback" id="${id}-feedback" aria-live="polite" style="text-align:center;"></div>
        <div style="text-align:center;">
          <button id="${id}-skipBtn">Skip</button>
          <button id="${id}-endBtn" title="End the round now">End round</button>
        </div>
      </div>
      <div id="${id}-results" style="display:none">
        ${resultsActionsHTML(id)}
        <div class="final-score" id="${id}-final"></div>
        <div id="${id}-rows" class="final-grid"></div>
      </div>`;
    this.el('startBtn').addEventListener('click', () => this.start());
    this.el('resetBtn').addEventListener('click', () => this.reset());
    this.el('guessBtn').addEventListener('click', () => { this.submit(); this.el('guess').focus(); });
    this.el('skipBtn').addEventListener('click', () => this.advance(null));
    this.el('endBtn').addEventListener('click', () => this.end());
    this.el('guess').addEventListener('keydown', e => { if (e.key === 'Enter') this.submit(); });
    wireShare(this);
  }

  start(){
    clearInterval(this.timerId);
    Object.assign(this, { running: true, timeLeft: this.duration, turn: 0, score: 0, log: [], used: new Set(), category: null });
    this.el('intro').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('game').style.display = 'block';
    this.el('feedback').textContent = '';
    this.updateTimerDisplay();
    this.show();
    this.timerId = setInterval(() => {
      this.timeLeft--;
      this.updateTimerDisplay();
      if (this.timeLeft <= 0) this.end();
    }, 1000);
  }

  updateTimerDisplay(){
    this.el('timerValue').textContent = fmtTime(this.timeLeft);
    this.el('timerPlate').classList.toggle('low', this.timeLeft <= 60);
  }

  open(cat){ return cat.items.filter(i => i.letter === this.letter && !this.used.has(cat.label + i.id)); }

  show(){
    // Only categories that still have an answer for this letter; avoid back-to-back repeats.
    for (;; this.turn++){
      this.letter = 'abcdefghijklmnopqrstuvwxyz'[this.turn % 26];
      let pool = this.categories.filter(c => this.open(c).length);
      if (pool.length > 1) pool = pool.filter(c => c !== this.category);
      if (pool.length){ this.category = shuffled(pool)[0]; break; }
      if (this.turn > 2000){ this.end(); return; }
    }
    this.el('prompt').textContent = `Name any ${this.category.label} starting with ${this.letter.toUpperCase()}`;
    this.el('score').textContent = this.score;
    this.el('guess').value = '';
    this.el('guess').focus();
  }

  say(msg, tone){
    this.el('feedback').textContent = msg;
    this.el('feedback').className = 'feedback ' + tone;
  }

  submit(){
    const typed = this.el('guess').value.trim();
    if (!this.running || !typed) return;
    const found = this.category.find(typed);
    const right = found.filter(f => f.letter === this.letter);
    const hit = right.find(f => !this.used.has(this.category.label + f.id));
    if (hit) this.advance(hit);
    else this.say(right.length ? 'You already used that one.'
      : found.length ? `That doesn’t start with ${this.letter.toUpperCase()}.` : 'Not recognized. Try again or skip.', right.length ? 'dup' : 'bad');
  }

  // answer is null when skipped
  advance(answer){
    if (!this.running) return;
    const pick = shuffled(this.open(this.category))[0];
    const example = pick.name || pick.id;
    const shown = answer && (answer.name || answer.id);
    this.log.push({ prompt: `${this.letter.toUpperCase()}: ${this.category.label}`, answer: shown, example });
    if (answer){ this.score++; this.used.add(this.category.label + answer.id); this.say(`${shown} — correct!`, 'good'); }
    else this.say(`Skipped. One answer: ${example}`, 'bad');
    this.turn++;
    this.show();
  }

  end(){
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timerId);
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'block';
    this.el('final').textContent = `You named ${this.score}.`;
    this.el('rows').innerHTML = this.log.map(r =>
      `<div class="item ${r.answer ? 'hit' : 'miss'}"><span>${r.prompt}</span><span>${r.answer ? r.answer + ' ✓' : 'e.g. ' + r.example}</span></div>`).join('');
  }

  reset(){
    this.running = false;
    clearInterval(this.timerId);
    this.el('game').style.display = 'none';
    this.el('results').style.display = 'none';
    this.el('intro').style.display = 'block';
  }

  // Open-ended score: one full alphabet counts as 100% for the share emoji.
  getShareResult(){
    return { score: this.score, total: null, ratio: Math.min(1, this.score / 26), scoreText: `Named ${this.score}`, dailyText: `Named ${this.score}` };
  }
}
