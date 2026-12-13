import { EditorHelperBar } from './helper.js';

export const STORAGE_KEY = 'picopon8_cartridge_v1';

export const TEMPLATES = [
  {
    id: 'star-catcher',
    name: 'STAR CATCHER (サンプル)',
    code: `// STAR CATCHER - PICOPON8
let px, py, score, lives, items, tick, over;

function _init() {
  px = 60;
  py = 112;
  score = 0;
  lives = 3;
  tick = 0;
  over = false;
  items = [];
}

function spawnItem() {
  const isEnemy = rnd(1) < 0.3;
  items.push({
    x: flr(rnd(120)),
    y: -8,
    vy: 1.2 + rnd(1.1) + min(1.5, score * 0.03),
    enemy: isEnemy,
  });
}

function _update() {
  if (over) {
    if (btnp(4)) {
      sfx(5);
      _init();
    }
    return;
  }

  tick++;
  const spd = btn(4) ? 3.2 : 2.1;
  if (btn(0)) px -= spd;
  if (btn(1)) px += spd;
  if (btn(2)) py -= spd * 0.7;
  if (btn(3)) py += spd * 0.7;
  px = mid(0, px, 120);
  py = mid(72, py, 118);

  if (tick % 18 === 0) spawnItem();

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.y += it.vy;

    if (abs(it.x - px) < 7 && abs(it.y - py) < 7) {
      if (it.enemy) {
        lives--;
        sfx(3);
        if (lives <= 0) {
          over = true;
          sfx(7);
        }
      } else {
        score++;
        sfx(1);
      }
      items.splice(i, 1);
      continue;
    }

    if (it.y > 130) items.splice(i, 1);
  }
}

function _draw() {
  cls(1);
  // Starry sky
  for (let i = 0; i < 12; i++) {
    const sx = (i * 37 + tick * (i % 2 + 1)) % 128;
    const sy = (i * 23 + tick) % 128;
    pset(sx, sy, 5);
  }

  // Ground
  rectfill(0, 124, 128, 4, 3);

  // Items
  for (const it of items) {
    spr(it.enemy ? 2 : 1, it.x, it.y);
  }

  // Player
  spr(0, px, py);

  // HUD
  print("SCORE:" + score, 3, 3, 7);
  for (let i = 0; i < lives; i++) {
    spr(3, 118 - i * 9, 2);
  }

  if (over) {
    rectfill(20, 48, 88, 30, 0);
    rect(20, 48, 88, 30, 8);
    print("GAME OVER", 46, 54, 8);
    print("A: RETRY", 48, 65, 10);
  }
}`,
  },
  {
    id: 'sprite-walk',
    name: 'SPRITE DEMO (スプライト)',
    code: `// SPRITE & SOUND DEMO
let x, y, flip, t;

function _init() {
  x = 60;
  y = 60;
  flip = false;
  t = 0;
  // Custom sprite #8
  sprdata(8, [
    "00aaaa00",
    "0a9999a0",
    "a979979a",
    "a999999a",
    "0a9889a0",
    "00aaaa00",
    "0a0aa0a0",
    "a000000a",
  ]);
}

function _update() {
  t++;
  if (btn(0)) { x -= 2; flip = true; }
  if (btn(1)) { x += 2; flip = false; }
  if (btn(2)) y -= 2;
  if (btn(3)) y += 2;
  x = mid(0, x, 120);
  y = mid(14, y, 120);

  if (btnp(4)) sfx(0);
  if (btnp(5)) sfx(2);
}

function _draw() {
  cls(0);
  rectfill(0, 0, 128, 12, 1);
  print("ARROWS:MOVE  A/B:SFX", 4, 4, 7);

  circ(64, 70, 26 + sin(t * 0.1) * 4, 12);
  spr(5, 20, 24);
  spr(6, 100, 24);
  spr(8, x, y, flip);
}`,
  },
  {
    id: 'minimal',
    name: 'MINIMAL (最小テンプレート)',
    code: `// MINIMAL TEMPLATE
let x, y;

function _init() {
  x = 64;
  y = 64;
}

function _update() {
  if (btn(0)) x -= 2;
  if (btn(1)) x += 2;
  if (btn(2)) y -= 2;
  if (btn(3)) y += 2;
}

function _draw() {
  cls(1);
  circfill(x, y, 6, 10);
  print("PICOPON8", 4, 4, 7);
}`,
  },
];

/**
 * Manages code editing UI, line numbers, templates, localStorage persistence, and helper bar.
 */
export class CodeEditor {
  constructor({
    textarea,
    lineNumbersEl,
    templateSelectEl,
    cursorPosEl,
    statusEl,
    helperTabsEl,
    helperKeysEl,
    btnRun,
    btnStop,
    btnSave,
    btnLoad,
    btnToPlay,
    onRun,
    onStop,
    onSwitchToPlay,
  }) {
    this.textarea = textarea;
    this.lineNumbersEl = lineNumbersEl;
    this.templateSelectEl = templateSelectEl;
    this.cursorPosEl = cursorPosEl;
    this.statusEl = statusEl;

    this.onRun = onRun;
    this.onStop = onStop;
    this.onSwitchToPlay = onSwitchToPlay;

    this.helperBar = new EditorHelperBar({
      textarea,
      tabsContainer: helperTabsEl,
      keysContainer: helperKeysEl,
      onCodeChange: () => this.updateLineNumbers(),
      onCursorChange: () => this.updateCursorPosition(),
    });

    this._populateTemplates();
    this._bindEvents({ btnRun, btnStop, btnSave, btnLoad, btnToPlay });
    this.loadInitialCode();
  }

  _populateTemplates() {
    for (const tpl of TEMPLATES) {
      const opt = document.createElement('option');
      opt.value = tpl.id;
      opt.textContent = tpl.name;
      this.templateSelectEl.appendChild(opt);
    }
  }

  _bindEvents({ btnRun, btnStop, btnSave, btnLoad, btnToPlay }) {
    this.textarea.addEventListener('input', () => {
      this.updateLineNumbers();
      this.updateCursorPosition();
    });
    this.textarea.addEventListener('click', () => this.updateCursorPosition());
    this.textarea.addEventListener('keyup', () => this.updateCursorPosition());
    this.textarea.addEventListener('scroll', () => {
      this.lineNumbersEl.scrollTop = this.textarea.scrollTop;
    });

    this.textarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.onRun(this.getCode());
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        this.saveToStorage();
      }
    });

    this.templateSelectEl.addEventListener('change', () => {
      const tpl = TEMPLATES.find((t) => t.id === this.templateSelectEl.value);
      if (!tpl) return;
      this.setCode(tpl.code);
      this.setStatus(`LOADED: ${tpl.id}`, 'ok');
      this.onRun(tpl.code);
    });

    btnRun.addEventListener('click', () => this.onRun(this.getCode()));
    btnStop.addEventListener('click', () => this.onStop());
    btnSave.addEventListener('click', () => this.saveToStorage());
    btnLoad.addEventListener('click', () => this.loadFromStorage());
    btnToPlay.addEventListener('click', () => {
      this.onRun(this.getCode());
      this.onSwitchToPlay();
    });
  }

  getCode() {
    return this.textarea.value;
  }

  setCode(code) {
    this.textarea.value = code;
    this.updateLineNumbers();
    this.updateCursorPosition();
  }

  updateCursorPosition() {
    if (!this.cursorPosEl) return;
    const pos = this.textarea.selectionStart ?? 0;
    const before = this.textarea.value.slice(0, pos);
    const lines = before.split('\n');
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    this.cursorPosEl.textContent = `Ln ${line}:${col}`;
  }

  updateLineNumbers() {
    const count = this.textarea.value.split('\n').length;
    const lines = [];
    for (let i = 1; i <= count; i++) {
      lines.push(String(i));
    }
    this.lineNumbersEl.textContent = lines.join('\n');
    this.lineNumbersEl.scrollTop = this.textarea.scrollTop;
  }

  setStatus(message, type = '') {
    this.statusEl.textContent = message;
    this.statusEl.classList.remove('error', 'ok');
    if (type) {
      this.statusEl.classList.add(type);
    }
  }

  loadInitialCode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && saved.trim().length > 0) {
        this.setCode(saved);
        return;
      }
    } catch {
      // Ignore storage restrictions
    }
    this.setCode(TEMPLATES[0].code);
    this.templateSelectEl.value = TEMPLATES[0].id;
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, this.getCode());
      this.setStatus('SAVED', 'ok');
    } catch (err) {
      this.setStatus(`SAVE ERR: ${err.message}`, 'error');
    }
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        this.setStatus('NO SAVED DATA', 'error');
        return;
      }
      this.setCode(saved);
      this.setStatus('LOADED FROM STORAGE', 'ok');
      this.onRun(saved);
    } catch (err) {
      this.setStatus(`LOAD ERR: ${err.message}`, 'error');
    }
  }
}
