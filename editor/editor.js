import { EditorHelperBar } from './helper.js';

export const STORAGE_KEY = 'picopon8_cartridge_v2';

export const TEMPLATES = [
  {
    id: 'star-catcher',
    name: 'STAR CATCHER (サンプル)',
    logic: `// STAR CATCHER - LOGIC
function init(world) {
  return {
    px: 60,
    py: 112,
    score: 0,
    lives: 3,
    tick: 0,
    over: false,
    items: [],
    events: [],
  };
}

function spawnItem(score, world) {
  return {
    x: flr(rnd(world.width - 8)),
    y: -8,
    vy: 1.2 + rnd(1.1) + min(1.5, score * 0.03),
    enemy: rnd(1) < 0.3,
  };
}

function update(state, input, world) {
  if (state.over) {
    if (input.btnp(4)) {
      const next = init(world);
      next.events.push({ type: 'sfx', id: 5 });
      return next;
    }
    return state;
  }

  const events = [];
  const tick = state.tick + 1;
  const spd = input.btn(4) ? 3.2 : 2.1;

  let px = state.px;
  let py = state.py;
  if (input.btn(0)) px -= spd;
  if (input.btn(1)) px += spd;
  if (input.btn(2)) py -= spd * 0.7;
  if (input.btn(3)) py += spd * 0.7;
  px = mid(0, px, world.width - 8);
  py = mid(72, py, world.height - 10);

  let score = state.score;
  let lives = state.lives;
  let over = false;
  const nextItems = [];

  if (tick % 18 === 0) {
    nextItems.push(spawnItem(score, world));
  }

  for (const it of state.items) {
    const ny = it.y + it.vy;
    if (abs(it.x - px) < 7 && abs(ny - py) < 7) {
      if (it.enemy) {
        lives--;
        events.push({ type: 'sfx', id: 3 });
        if (lives <= 0) {
          over = true;
          events.push({ type: 'sfx', id: 7 });
        }
      } else {
        score++;
        events.push({ type: 'sfx', id: 1 });
      }
      continue;
    }
    if (ny <= world.height + 2) {
      nextItems.push({ ...it, y: ny });
    }
  }

  return { px, py, score, lives, tick, over, items: nextItems, events };
}`,
    draw: `// STAR CATCHER - DRAW
function draw(state, world, drawApi) {
  drawApi.cls(1);

  // Starry sky
  for (let i = 0; i < 12; i++) {
    const sx = (i * 37 + state.tick * (i % 2 + 1)) % world.width;
    const sy = (i * 23 + state.tick) % world.height;
    drawApi.pset(sx, sy, 5);
  }

  // Ground
  drawApi.rectfill(0, 124, world.width, 4, 3);

  // Items
  for (const it of state.items) {
    drawApi.spr(it.enemy ? 2 : 1, it.x, it.y);
  }

  // Player
  drawApi.spr(0, state.px, state.py);

  // HUD
  drawApi.print("SCORE:" + state.score, 3, 3, 7);
  for (let i = 0; i < state.lives; i++) {
    drawApi.spr(3, 118 - i * 9, 2);
  }

  if (state.over) {
    drawApi.rectfill(20, 48, 88, 30, 0);
    drawApi.rect(20, 48, 88, 30, 8);
    drawApi.print("GAME OVER", 46, 54, 8);
    drawApi.print("A: RETRY", 48, 65, 10);
  }
}`,
  },
  {
    id: 'sprite-walk',
    name: 'SPRITE DEMO (スプライト)',
    logic: `// SPRITE & SOUND DEMO - LOGIC
function init(world) {
  return {
    x: 60,
    y: 60,
    flip: false,
    t: 0,
    events: [],
  };
}

function update(state, input, world) {
  let { x, y, flip, t } = state;
  const events = [];
  t++;

  if (input.btn(0)) { x -= 2; flip = true; }
  if (input.btn(1)) { x += 2; flip = false; }
  if (input.btn(2)) y -= 2;
  if (input.btn(3)) y += 2;
  x = mid(0, x, world.width - 8);
  y = mid(14, y, world.height - 8);

  if (input.btnp(4)) events.push({ type: 'sfx', id: 0 });
  if (input.btnp(5)) events.push({ type: 'sfx', id: 2 });

  return { x, y, flip, t, events };
}`,
    draw: `// SPRITE & SOUND DEMO - DRAW
// Custom sprite #8
drawApi.sprdata(8, [
  "00aaaa00",
  "0a9999a0",
  "a979979a",
  "a999999a",
  "0a9889a0",
  "00aaaa00",
  "0a0aa0a0",
  "a000000a",
]);

function draw(state, world, drawApi) {
  drawApi.cls(0);
  drawApi.rectfill(0, 0, world.width, 12, 1);
  drawApi.print("ARROWS:MOVE  A/B:SFX", 4, 4, 7);

  drawApi.circ(64, 70, 26 + sin(state.t * 0.1) * 4, 12);
  drawApi.spr(5, 20, 24);
  drawApi.spr(6, 100, 24);
  drawApi.spr(8, state.x, state.y, state.flip);
}`,
  },
  {
    id: 'minimal',
    name: 'MINIMAL (最小テンプレート)',
    logic: `// MINIMAL - LOGIC
function init(world) {
  return {
    x: flr(world.width / 2),
    y: flr(world.height / 2),
    events: [],
  };
}

function update(state, input, world) {
  let { x, y } = state;
  if (input.btn(0)) x -= 2;
  if (input.btn(1)) x += 2;
  if (input.btn(2)) y -= 2;
  if (input.btn(3)) y += 2;
  return { ...state, x, y, events: [] };
}`,
    draw: `// MINIMAL - DRAW
function draw(state, world, drawApi) {
  drawApi.cls(1);
  drawApi.circfill(state.x, state.y, 6, 10);
  drawApi.print("PICOPON8", 4, 4, 7);
}`,
  },
];

/**
 * Manages dual-pane (LOGIC / DRAW) code editing UI, line numbers,
 * templates, localStorage persistence, and helper bar.
 */
export class CodeEditor {
  constructor({
    textarea,
    lineNumbersEl,
    codeTabsEl,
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
    this.codeTabsEl = codeTabsEl;
    this.templateSelectEl = templateSelectEl;
    this.cursorPosEl = cursorPosEl;
    this.statusEl = statusEl;

    this.onRun = onRun;
    this.onStop = onStop;
    this.onSwitchToPlay = onSwitchToPlay;

    this.activePane = 'logic';
    this.panes = {
      logic: { code: '', selectionStart: 0, selectionEnd: 0, scrollTop: 0 },
      draw: { code: '', selectionStart: 0, selectionEnd: 0, scrollTop: 0 },
    };

    this.helperBar = new EditorHelperBar({
      textarea,
      tabsContainer: helperTabsEl,
      keysContainer: helperKeysEl,
      activePane: this.activePane,
      onCodeChange: () => {
        this._syncActivePaneState();
        this.updateLineNumbers();
      },
      onCursorChange: () => {
        this._syncActivePaneState();
        this.updateCursorPosition();
      },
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
    if (this.codeTabsEl) {
      this.codeTabsEl.addEventListener('mousedown', (e) => {
        if (e.target.closest('.code-tab')) {
          e.preventDefault();
        }
      });
      this.codeTabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.code-tab');
        if (!btn) return;
        this.switchPane(btn.dataset.pane);
      });
    }

    this.textarea.addEventListener('input', () => {
      this._syncActivePaneState();
      this.updateLineNumbers();
      this.updateCursorPosition();
    });
    this.textarea.addEventListener('click', () => {
      this._syncActivePaneState();
      this.updateCursorPosition();
    });
    this.textarea.addEventListener('keyup', () => {
      this._syncActivePaneState();
      this.updateCursorPosition();
    });
    this.textarea.addEventListener('scroll', () => {
      this.panes[this.activePane].scrollTop = this.textarea.scrollTop;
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
      this.setCode({ logic: tpl.logic, draw: tpl.draw });
      this.setStatus(`LOADED: ${tpl.id}`, 'ok');
      this.onRun(this.getCode());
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

  _syncActivePaneState() {
    const pane = this.panes[this.activePane];
    pane.code = this.textarea.value;
    pane.scrollTop = this.textarea.scrollTop;
    if (document.activeElement === this.textarea) {
      pane.selectionStart = this.textarea.selectionStart ?? 0;
      pane.selectionEnd = this.textarea.selectionEnd ?? pane.selectionStart;
    }
  }

  switchPane(pane) {
    const nextPane = pane === 'draw' ? 'draw' : 'logic';
    if (nextPane === this.activePane) return;

    this._syncActivePaneState();
    this.activePane = nextPane;

    const nextState = this.panes[nextPane];
    this.textarea.value = nextState.code;
    this.textarea.scrollTop = nextState.scrollTop;
    if (document.activeElement === this.textarea) {
      this.textarea.setSelectionRange(
        nextState.selectionStart,
        nextState.selectionEnd
      );
    }

    if (this.codeTabsEl) {
      for (const tabEl of this.codeTabsEl.querySelectorAll('.code-tab')) {
        const isActive = tabEl.dataset.pane === nextPane;
        tabEl.classList.toggle('active', isActive);
        tabEl.setAttribute('aria-selected', String(isActive));
      }
    }

    this.helperBar.setPane(nextPane);
    this.updateLineNumbers();
    this.updateCursorPosition();
  }

  getCode() {
    this._syncActivePaneState();
    return {
      logic: this.panes.logic.code,
      draw: this.panes.draw.code,
    };
  }

  setCode({ logic = '', draw = '' }) {
    this.panes.logic = {
      code: String(logic),
      selectionStart: 0,
      selectionEnd: 0,
      scrollTop: 0,
    };
    this.panes.draw = {
      code: String(draw),
      selectionStart: 0,
      selectionEnd: 0,
      scrollTop: 0,
    };

    const current = this.panes[this.activePane];
    this.textarea.value = current.code;
    this.textarea.scrollTop = 0;
    if (document.activeElement === this.textarea) {
      this.textarea.setSelectionRange(0, 0);
    }
    this.updateLineNumbers();
    this.updateCursorPosition();
  }

  updateCursorPosition() {
    if (!this.cursorPosEl) return;
    const pos =
      document.activeElement === this.textarea
        ? this.textarea.selectionStart ?? 0
        : this.panes[this.activePane].selectionStart;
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

  _parseSavedCartridge(raw) {
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.logic === 'string' &&
      typeof parsed.draw === 'string'
    ) {
      return { logic: parsed.logic, draw: parsed.draw };
    }
    return null;
  }

  loadInitialCode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const cartridge = this._parseSavedCartridge(saved);
      if (cartridge) {
        this.setCode(cartridge);
        return;
      }
    } catch {
      // Ignore storage restrictions or malformed saved JSON
    }
    this.setCode({ logic: TEMPLATES[0].logic, draw: TEMPLATES[0].draw });
    this.templateSelectEl.value = TEMPLATES[0].id;
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.getCode()));
      this.setStatus('SAVED', 'ok');
    } catch (err) {
      this.setStatus(`SAVE ERR: ${err.message}`, 'error');
    }
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const cartridge = this._parseSavedCartridge(saved);
      if (!cartridge) {
        this.setStatus('NO SAVED DATA', 'error');
        return;
      }
      this.setCode(cartridge);
      this.setStatus('LOADED FROM STORAGE', 'ok');
      this.onRun(cartridge);
    } catch (err) {
      this.setStatus(`LOAD ERR: ${err.message}`, 'error');
    }
  }
}
