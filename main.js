import { VRAM, SCREEN_WIDTH, SCREEN_HEIGHT } from './core/vram.js';
import { createAPI, compileCartridge } from './core/api.js';
import { InputManager } from './core/input.js';
import { AudioEngine } from './core/audio.js';
import { CodeEditor } from './editor/editor.js';

const FPS = 30;
const FRAME_STEP_MS = 1000 / FPS;

class PicoponConsole {
  constructor() {
    this.mode = 'play';
    this.running = false;
    this.hooks = { _init: null, _update: null, _draw: null };

    this.vram = new VRAM();
    this.audio = new AudioEngine();
    this.input = new InputManager({
      onFirstInteraction: () => this.audio.ensureContext(),
      shouldCaptureKeyboard: () => this.mode === 'play',
    });
    this.api = createAPI(this.vram, this.input, this.audio);

    this.playView = document.getElementById('play-view');
    this.editorView = document.getElementById('editor-view');

    this.playCanvas = document.getElementById('play-canvas');
    this.playCtx = this.playCanvas.getContext('2d');
    this.miniCanvas = document.getElementById('mini-canvas');
    this.miniCtx = this.miniCanvas.getContext('2d');
    this.imageData = this.playCtx.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);

    this.btnMute = document.getElementById('btn-mute');
    this.btnReset = document.getElementById('btn-reset');
    this.btnToEditor = document.getElementById('btn-to-editor');

    this._setupInput();
    this._setupEditor();
    this._setupPlayControls();
    this._setupViewportSync();

    this._lastTime = 0;
    this._accumulator = 0;
    this._rafId = null;
  }

  _setupInput() {
    this.input.attachKeyboard(window);
    this.input.bindVirtualPad({
      dpadEl: document.getElementById('dpad'),
      btnAEl: document.getElementById('btn-a'),
      btnBEl: document.getElementById('btn-b'),
      dirIndicators: {
        left: document.querySelector('.dpad-left'),
        right: document.querySelector('.dpad-right'),
        up: document.querySelector('.dpad-up'),
        down: document.querySelector('.dpad-down'),
      },
    });
  }

  _setupEditor() {
    this.editor = new CodeEditor({
      textarea: document.getElementById('code-editor'),
      lineNumbersEl: document.getElementById('line-numbers'),
      templateSelectEl: document.getElementById('template-select'),
      cursorPosEl: document.getElementById('cursor-pos'),
      statusEl: document.getElementById('editor-status'),
      helperTabsEl: document.getElementById('helper-tabs') || document.querySelector('.helper-tabs'),
      helperKeysEl: document.getElementById('helper-keys'),
      btnRun: document.getElementById('btn-run'),
      btnStop: document.getElementById('btn-stop'),
      btnSave: document.getElementById('btn-save'),
      btnLoad: document.getElementById('btn-load'),
      btnToPlay: document.getElementById('btn-to-play'),
      onRun: (code) => this.runCode(code),
      onStop: () => this.stop(),
      onSwitchToPlay: () => this.setMode('play'),
    });
  }

  _setupPlayControls() {
    this.btnMute.addEventListener('click', () => {
      this.audio.ensureContext();
      const nextMuted = !this.audio.isMuted();
      this.audio.setMuted(nextMuted);
      this.btnMute.textContent = nextMuted ? 'SFX: OFF' : 'SFX: ON';
      this.btnMute.setAttribute('aria-pressed', String(nextMuted));
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.ensureContext();
      this.runCode(this.editor.getCode());
    });

    this.btnToEditor.addEventListener('click', () => {
      this.setMode('editor');
    });
  }

  _setupViewportSync() {
    this._baseViewportHeight = window.visualViewport
      ? window.visualViewport.height
      : window.innerHeight;

    const syncViewport = () => {
      if (this.mode !== 'editor') return;
      const vv = window.visualViewport;
      const vh = vv ? vv.height : window.innerHeight;
      const offsetTop = vv ? vv.offsetTop : 0;

      if (vh > this._baseViewportHeight) {
        this._baseViewportHeight = vh;
      }

      document.documentElement.style.setProperty('--vv-height', `${Math.round(vh)}px`);
      document.documentElement.style.setProperty('--vv-offset-top', `${Math.round(offsetTop)}px`);

      const isKeyboardOpen = vh < this._baseViewportHeight * 0.78 || vh < 440;
      this.editorView.classList.toggle('keyboard-open', isKeyboardOpen);

      if (window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };

    this._syncViewport = syncViewport;

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncViewport);
      window.visualViewport.addEventListener('scroll', syncViewport);
    }
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', () => {
      this._baseViewportHeight = 0;
      setTimeout(syncViewport, 120);
    });
  }

  setMode(mode) {
    this.mode = mode === 'editor' ? 'editor' : 'play';
    document.body.dataset.mode = this.mode;
    this.input.reset();

    if (this.mode === 'editor') {
      this.playView.hidden = true;
      this.editorView.hidden = false;
      this._baseViewportHeight = window.visualViewport
        ? window.visualViewport.height
        : window.innerHeight;
      this._syncViewport();
      this.editor.updateLineNumbers();
      this.editor.updateCursorPosition();
    } else {
      this.editorView.hidden = true;
      this.playView.hidden = false;
      this.editorView.classList.remove('keyboard-open');
    }
    this._blitActiveCanvas();
  }

  runCode(code) {
    this.input.reset();
    try {
      this.hooks = compileCartridge(code, this.api);
      this.vram.clear(0);
      if (this.hooks._init) {
        this.hooks._init();
      }
      if (this.hooks._draw) {
        this.hooks._draw();
      }
      this.running = true;
      this._accumulator = 0;
      this.editor.setStatus('RUNNING (30FPS)', 'ok');
      this._blitActiveCanvas();
    } catch (err) {
      this._handleRuntimeError(err);
    }
  }

  stop() {
    this.running = false;
    this.input.reset();
    this.editor.setStatus('STOPPED');
  }

  _handleRuntimeError(err) {
    this.running = false;
    const msg = err?.message || String(err);
    this.editor.setStatus(`ERR: ${msg}`, 'error');

    this.vram.clear(2);
    this.api.rect(2, 2, 124, 124, 8);
    this.api.print('RUNTIME ERROR', 6, 8, 10);
    const wrapped = this._wrapText(msg, 28).slice(0, 14).join('\n');
    this.api.print(wrapped, 6, 20, 7);
    this._blitActiveCanvas();
  }

  _wrapText(str, maxChars) {
    const words = String(str).split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxChars) {
        if (current) lines.push(current);
        current = word.slice(0, maxChars);
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  _stepFrame() {
    if (!this.running) return;
    try {
      this.input.update();
      if (this.hooks._update) {
        this.hooks._update();
      }
      if (this.hooks._draw) {
        this.hooks._draw();
      }
      this._blitActiveCanvas();
    } catch (err) {
      this._handleRuntimeError(err);
    }
  }

  _blitActiveCanvas() {
    this.vram.renderToImageData(this.imageData);
    if (this.mode === 'play') {
      this.playCtx.putImageData(this.imageData, 0, 0);
    } else {
      this.miniCtx.putImageData(this.imageData, 0, 0);
    }
  }

  start() {
    this.runCode(this.editor.getCode());
    this._lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(100, Math.max(0, now - this._lastTime));
      this._lastTime = now;

      if (this.running) {
        this._accumulator += dt;
        // Cap catch-up steps to avoid spiral of death on slow frames
        let steps = 0;
        while (this._accumulator >= FRAME_STEP_MS && steps < 3) {
          this._stepFrame();
          this._accumulator -= FRAME_STEP_MS;
          steps++;
        }
        if (steps >= 3) {
          this._accumulator = 0;
        }
      }

      this._rafId = requestAnimationFrame(tick);
    };

    this._rafId = requestAnimationFrame(tick);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const app = new PicoponConsole();
  app.start();
});
