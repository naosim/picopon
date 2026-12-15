import { PALETTE } from '../core/vram.js';

export const HELPER_TABS = {
  apiLogic: [
    { label: 'input.btn()', text: 'input.btn(0)', cursorOffset: 10 },
    { label: 'input.btnp()', text: 'input.btnp(4)', cursorOffset: 11 },
    { label: 'sfx event', text: "{ type: 'sfx', id: 0 }", cursorOffset: 20 },
    { label: 'tone event', text: "{ type: 'tone', freq: 440, duration: 0.1 }", cursorOffset: 22 },
    { label: 'flr()', text: 'flr()', cursorOffset: 4 },
    { label: 'rnd()', text: 'rnd(1)', cursorOffset: 4 },
    { label: 'mid()', text: 'mid(0, x, 120)', cursorOffset: 7 },
    { label: 'abs()', text: 'abs()', cursorOffset: 4 },
    { label: 'if(){}', text: 'if () {\n  \n}', cursorOffset: 4 },
    { label: 'for(){}', text: 'for (let i = 0; i < 10; i++) {\n  \n}', cursorOffset: 33 },
    { label: 'function', text: 'function name() {\n  \n}', cursorOffset: 9 },
  ],
  apiDraw: [
    { label: 'cls(0)', text: 'drawApi.cls(0)', cursorOffset: 13 },
    { label: 'pset()', text: 'drawApi.pset(x, y, 7)', cursorOffset: 13 },
    { label: 'rectfill()', text: 'drawApi.rectfill(x, y, w, h, 8)', cursorOffset: 17 },
    { label: 'circfill()', text: 'drawApi.circfill(x, y, r, 10)', cursorOffset: 17 },
    { label: 'line()', text: 'drawApi.line(x0, y0, x1, y1, 7)', cursorOffset: 13 },
    { label: 'spr()', text: 'drawApi.spr(0, x, y)', cursorOffset: 12 },
    { label: 'print()', text: 'drawApi.print("HELLO", 4, 4, 7)', cursorOffset: 15 },
    { label: 'sprdata()', text: 'drawApi.sprdata(8, [\n  "00000000",\n])', cursorOffset: 16 },
    { label: 'if(){}', text: 'if () {\n  \n}', cursorOffset: 4 },
    { label: 'for(){}', text: 'for (let i = 0; i < 10; i++) {\n  \n}', cursorOffset: 33 },
    { label: 'function', text: 'function name() {\n  \n}', cursorOffset: 9 },
  ],
  symbols: [
    { label: '()', pair: ['(', ')'] },
    { label: '{}', pair: ['{', '}'] },
    { label: '[]', pair: ['[', ']'] },
    { label: '""', pair: ['"', '"'] },
    { label: "''", pair: ["'", "'"] },
    { label: '=', text: ' = ' },
    { label: '===', text: ' === ' },
    { label: ';', text: ';' },
    { label: ',', text: ', ' },
    { label: '.', text: '.' },
    { label: '=>', text: ' => ' },
    { label: '+=', text: ' += ' },
    { label: '-=', text: ' -= ' },
    { label: '+', text: ' + ' },
    { label: '-', text: ' - ' },
    { label: '*', text: ' * ' },
    { label: '/', text: ' / ' },
    { label: '<', text: ' < ' },
    { label: '>', text: ' > ' },
    { label: '&&', text: ' && ' },
    { label: '||', text: ' || ' },
    { label: '!', text: '!' },
  ],
  cursor: [
    { label: '◀', action: 'left' },
    { label: '▶', action: 'right' },
    { label: '▲', action: 'up' },
    { label: '▼', action: 'down' },
    { label: '行頭', action: 'home' },
    { label: '行末', action: 'end' },
    { label: 'Tab', action: 'tab' },
    { label: 'Enter', action: 'enter' },
    { label: 'BS', action: 'backspace' },
  ],
};

/**
 * Replace current selection with text and place cursor.
 */
export function insertSnippet(value, selStart, selEnd, text, cursorOffset = null) {
  const before = value.slice(0, selStart);
  const after = value.slice(selEnd);
  const nextValue = before + text + after;
  const offset = cursorOffset === null ? text.length : cursorOffset;
  return {
    value: nextValue,
    cursorPos: selStart + offset,
  };
}

/**
 * Insert a bracket/quote pair, wrapping selected text if non-empty.
 */
export function insertPair(value, selStart, selEnd, open, close) {
  const before = value.slice(0, selStart);
  const selected = value.slice(selStart, selEnd);
  const after = value.slice(selEnd);
  if (selStart !== selEnd) {
    return {
      value: before + open + selected + close + after,
      selStart: selStart + open.length,
      selEnd: selEnd + open.length,
    };
  }
  return {
    value: before + open + close + after,
    selStart: selStart + open.length,
    selEnd: selStart + open.length,
  };
}

/**
 * Insert a newline while preserving (and extending after '{') current indentation.
 */
export function computeAutoIndentNewline(value, selStart, selEnd) {
  const lineStart = value.lastIndexOf('\n', selStart - 1) + 1;
  const currentLineBeforeCursor = value.slice(lineStart, selStart);
  const match = currentLineBeforeCursor.match(/^[ \t]*/);
  let indent = match ? match[0] : '';

  const trimmed = currentLineBeforeCursor.trimEnd();
  if (trimmed.endsWith('{') || trimmed.endsWith('(') || trimmed.endsWith('[')) {
    indent += '  ';
  }

  const nextChar = value[selEnd] || '';
  if (trimmed.endsWith('{') && nextChar === '}') {
    const baseIndent = match ? match[0] : '';
    const inserted = `\n${indent}\n${baseIndent}`;
    return {
      value: value.slice(0, selStart) + inserted + value.slice(selEnd),
      cursorPos: selStart + 1 + indent.length,
    };
  }

  const inserted = `\n${indent}`;
  return {
    value: value.slice(0, selStart) + inserted + value.slice(selEnd),
    cursorPos: selStart + inserted.length,
  };
}

export function moveCursorHorizontal(value, pos, delta) {
  return Math.max(0, Math.min(value.length, pos + delta));
}

export function moveCursorVertical(value, pos, deltaLines) {
  const lineStart = value.lastIndexOf('\n', pos - 1) + 1;
  const col = pos - lineStart;

  if (deltaLines < 0) {
    if (lineStart === 0) return 0;
    const prevLineEnd = lineStart - 1;
    const prevLineStart = value.lastIndexOf('\n', prevLineEnd - 1) + 1;
    const prevLen = prevLineEnd - prevLineStart;
    return prevLineStart + Math.min(col, prevLen);
  }

  const nextNewline = value.indexOf('\n', pos);
  if (nextNewline === -1) return value.length;
  const nextLineStart = nextNewline + 1;
  const nextLineEndIdx = value.indexOf('\n', nextLineStart);
  const nextLineEnd = nextLineEndIdx === -1 ? value.length : nextLineEndIdx;
  const nextLen = nextLineEnd - nextLineStart;
  return nextLineStart + Math.min(col, nextLen);
}

export function moveCursorLineEdge(value, pos, toEnd) {
  if (!toEnd) {
    return value.lastIndexOf('\n', pos - 1) + 1;
  }
  const nextNewline = value.indexOf('\n', pos);
  return nextNewline === -1 ? value.length : nextNewline;
}

export function backspaceAtCursor(value, selStart, selEnd) {
  if (selStart !== selEnd) {
    return {
      value: value.slice(0, selStart) + value.slice(selEnd),
      cursorPos: selStart,
    };
  }
  if (selStart <= 0) {
    return { value, cursorPos: 0 };
  }
  const prevChar = value[selStart - 1];
  const nextChar = value[selStart] || '';
  const pairs = { '(': ')', '{': '}', '[': ']', '"': '"', "'": "'" };
  if (pairs[prevChar] === nextChar) {
    return {
      value: value.slice(0, selStart - 1) + value.slice(selStart + 1),
      cursorPos: selStart - 1,
    };
  }
  return {
    value: value.slice(0, selStart - 1) + value.slice(selStart),
    cursorPos: selStart - 1,
  };
}

/**
 * Attach mobile helper bar tabs, key rendering, and textarea keyboard helpers.
 */
export class EditorHelperBar {
  constructor({
    textarea,
    tabsContainer,
    keysContainer,
    onCodeChange,
    onCursorChange,
    activePane = 'logic',
  }) {
    this.textarea = textarea;
    this.tabsContainer = tabsContainer;
    this.keysContainer = keysContainer;
    this.onCodeChange = onCodeChange || (() => {});
    this.onCursorChange = onCursorChange || (() => {});
    this.activeTab = 'api';
    this.activePane = activePane === 'draw' ? 'draw' : 'logic';

    this._bindTabs();
    this._bindTextareaShortcuts();
    this.renderKeys();
  }

  setPane(pane) {
    const nextPane = pane === 'draw' ? 'draw' : 'logic';
    if (this.activePane === nextPane) return;
    this.activePane = nextPane;
    if (this.activeTab === 'api') {
      this.renderKeys();
    }
  }

  _bindTabs() {
    this.tabsContainer.addEventListener('mousedown', (e) => {
      if (e.target.closest('.helper-tab')) {
        e.preventDefault();
      }
    });
    this.tabsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.helper-tab');
      if (!btn) return;
      this.activeTab = btn.dataset.tab;
      for (const tabEl of this.tabsContainer.querySelectorAll('.helper-tab')) {
        const isActive = tabEl.dataset.tab === this.activeTab;
        tabEl.classList.toggle('active', isActive);
        tabEl.setAttribute('aria-selected', String(isActive));
      }
      this.renderKeys();
    });
  }

  _bindTextareaShortcuts() {
    this.textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const { selectionStart, selectionEnd, value } = this.textarea;
        const res = computeAutoIndentNewline(value, selectionStart, selectionEnd);
        this._applyEdit(res.value, res.cursorPos, res.cursorPos);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const { selectionStart, selectionEnd, value } = this.textarea;
        const res = insertSnippet(value, selectionStart, selectionEnd, '  ');
        this._applyEdit(res.value, res.cursorPos, res.cursorPos);
      }
    });
  }

  _ensureCursorVisible() {
    const ta = this.textarea;
    const pos = ta.selectionStart ?? 0;
    const lineIndex = ta.value.slice(0, pos).split('\n').length - 1;
    const style = typeof getComputedStyle === 'function' ? getComputedStyle(ta) : null;
    const lineHeight = parseFloat(style?.lineHeight) || 19.5;
    const paddingTop = parseFloat(style?.paddingTop) || 10;
    const cursorTop = paddingTop + lineIndex * lineHeight;
    const cursorBottom = cursorTop + lineHeight;

    if (cursorTop < ta.scrollTop) {
      ta.scrollTop = Math.max(0, cursorTop - paddingTop);
    } else if (cursorBottom > ta.scrollTop + ta.clientHeight) {
      ta.scrollTop = cursorBottom - ta.clientHeight + paddingTop;
    }
  }

  _applyEdit(nextValue, selStart, selEnd) {
    this.textarea.value = nextValue;
    this.textarea.setSelectionRange(selStart, selEnd);
    this._ensureCursorVisible();
    this.onCodeChange();
    this.onCursorChange();
  }

  _setCursorPosition(start, end = start) {
    this.textarea.setSelectionRange(start, end);
    this._ensureCursorVisible();
    this.onCursorChange();
  }

  _handleKeyTap(item) {
    const ta = this.textarea;
    const { value, selectionStart, selectionEnd } = ta;

    if (item.pair) {
      const res = insertPair(
        value,
        selectionStart,
        selectionEnd,
        item.pair[0],
        item.pair[1]
      );
      this._applyEdit(res.value, res.selStart, res.selEnd);
      return;
    }

    if (item.text !== undefined) {
      const res = insertSnippet(
        value,
        selectionStart,
        selectionEnd,
        item.text,
        item.cursorOffset ?? null
      );
      this._applyEdit(res.value, res.cursorPos, res.cursorPos);
      return;
    }

    switch (item.action) {
      case 'left': {
        const pos = moveCursorHorizontal(value, selectionStart, -1);
        this._setCursorPosition(pos);
        break;
      }
      case 'right': {
        const pos = moveCursorHorizontal(value, selectionEnd, 1);
        this._setCursorPosition(pos);
        break;
      }
      case 'up': {
        const pos = moveCursorVertical(value, selectionStart, -1);
        this._setCursorPosition(pos);
        break;
      }
      case 'down': {
        const pos = moveCursorVertical(value, selectionEnd, 1);
        this._setCursorPosition(pos);
        break;
      }
      case 'home': {
        const pos = moveCursorLineEdge(value, selectionStart, false);
        this._setCursorPosition(pos);
        break;
      }
      case 'end': {
        const pos = moveCursorLineEdge(value, selectionEnd, true);
        this._setCursorPosition(pos);
        break;
      }
      case 'tab': {
        const res = insertSnippet(value, selectionStart, selectionEnd, '  ');
        this._applyEdit(res.value, res.cursorPos, res.cursorPos);
        break;
      }
      case 'enter': {
        const res = computeAutoIndentNewline(value, selectionStart, selectionEnd);
        this._applyEdit(res.value, res.cursorPos, res.cursorPos);
        break;
      }
      case 'backspace': {
        const res = backspaceAtCursor(value, selectionStart, selectionEnd);
        this._applyEdit(res.value, res.cursorPos, res.cursorPos);
        break;
      }
    }
  }

  _bindHelperButton(btn, item) {
    // Preserve textarea focus if already open, without triggering focus when closed.
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => this._handleKeyTap(item));
  }

  renderKeys() {
    this.keysContainer.innerHTML = '';

    if (this.activeTab === 'colors') {
      PALETTE.forEach((rgb, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'helper-key color-swatch';
        const box = document.createElement('span');
        box.className = 'swatch-box';
        box.style.backgroundColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
        const label = document.createElement('span');
        label.textContent = String(idx);
        btn.append(box, label);
        this._bindHelperButton(btn, { text: String(idx) });
        this.keysContainer.appendChild(btn);
      });
      return;
    }

    const items =
      this.activeTab === 'api'
        ? this.activePane === 'draw'
          ? HELPER_TABS.apiDraw
          : HELPER_TABS.apiLogic
        : HELPER_TABS[this.activeTab] || [];
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'helper-key';
      btn.textContent = item.label;
      this._bindHelperButton(btn, item);
      this.keysContainer.appendChild(btn);
    }
  }
}
