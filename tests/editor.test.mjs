import test from 'node:test';
import assert from 'node:assert/strict';

import { CodeEditor, STORAGE_KEY, TEMPLATES } from '../editor/editor.js';

function createElement(tag = 'div', dataset = {}) {
  const listeners = new Map();
  const classes = new Set();
  const attributes = new Map();
  const children = [];
  let innerHtmlValue = '';

  return {
    tagName: tag.toUpperCase(),
    dataset: { ...dataset },
    value: '',
    textContent: '',
    get innerHTML() {
      return innerHtmlValue;
    },
    set innerHTML(val) {
      innerHtmlValue = String(val);
      if (innerHtmlValue === '') {
        children.length = 0;
      }
    },
    scrollTop: 0,
    clientHeight: 200,
    selectionStart: 0,
    selectionEnd: 0,
    children,
    classList: {
      add(c) {
        classes.add(c);
      },
      remove(c) {
        classes.delete(c);
      },
      toggle(c, force) {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c);
          else classes.add(c);
          return;
        }
        if (force) classes.add(c);
        else classes.delete(c);
      },
      contains(c) {
        return classes.has(c);
      },
    },
    setAttribute(k, v) {
      attributes.set(k, String(v));
    },
    getAttribute(k) {
      return attributes.get(k);
    },
    appendChild(child) {
      children.push(child);
      return child;
    },
    append(...nodes) {
      children.push(...nodes);
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) || []) {
        fn(event);
      }
    },
    querySelectorAll(selector) {
      if (selector === '.code-tab') {
        return children.filter((c) => c.classList.contains('code-tab'));
      }
      if (selector === '.helper-tab') {
        return children.filter((c) => c.classList.contains('helper-tab'));
      }
      return [];
    },
    closest() {
      return null;
    },
    setSelectionRange(start, end) {
      this.selectionStart = start;
      this.selectionEnd = end;
    },
  };
}

function setupEditorHarness(initialStorage = new Map()) {
  const storage = initialStorage;
  globalThis.localStorage = {
    getItem(k) {
      return storage.has(k) ? storage.get(k) : null;
    },
    setItem(k, v) {
      storage.set(k, String(v));
    },
  };

  const textarea = createElement('textarea');
  let selectionRangeCalls = 0;
  textarea.setSelectionRange = (s, e) => {
    selectionRangeCalls++;
    textarea.selectionStart = s;
    textarea.selectionEnd = e;
  };

  globalThis.document = {
    activeElement: null,
    createElement(tag) {
      return createElement(tag);
    },
  };

  const codeTabsEl = createElement('div');
  const logicTab = createElement('button', { pane: 'logic' });
  logicTab.classList.add('code-tab', 'active');
  const drawTab = createElement('button', { pane: 'draw' });
  drawTab.classList.add('code-tab');
  codeTabsEl.append(logicTab, drawTab);

  const helperTabsEl = createElement('div');
  const apiTab = createElement('button', { tab: 'api' });
  apiTab.classList.add('helper-tab', 'active');
  helperTabsEl.append(apiTab);

  const helperKeysEl = createElement('div');
  const templateSelectEl = createElement('select');
  const lineNumbersEl = createElement('div');
  const cursorPosEl = createElement('span');
  const statusEl = createElement('span');
  const btnRun = createElement('button');
  const btnStop = createElement('button');
  const btnSave = createElement('button');
  const btnLoad = createElement('button');
  const btnToPlay = createElement('button');

  const runs = [];
  const editor = new CodeEditor({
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
    onRun: (cartridge) => runs.push(cartridge),
    onStop: () => {},
    onSwitchToPlay: () => {},
  });

  return {
    editor,
    textarea,
    codeTabsEl,
    logicTab,
    drawTab,
    helperKeysEl,
    templateSelectEl,
    statusEl,
    btnRun,
    btnSave,
    btnLoad,
    runs,
    storage,
    getSelectionRangeCalls: () => selectionRangeCalls,
  };
}

test('CodeEditor switches between LOGIC and DRAW panes and updates helper keys', () => {
  const h = setupEditorHarness();

  assert.equal(h.editor.activePane, 'logic');
  assert.equal(h.textarea.value, TEMPLATES[0].logic);

  // Logic helper bar should expose input.btn() / sfx event, not cls(0)
  const logicLabels = h.helperKeysEl.children.map((b) => b.textContent);
  assert.ok(logicLabels.includes('input.btn()'));
  assert.ok(logicLabels.includes('sfx event'));
  assert.ok(!logicLabels.includes('cls(0)'));

  // Edit logic pane
  h.textarea.value = 'function init() { return { n: 1 }; }';
  h.textarea.dispatch('input');

  // Switch to DRAW pane (without textarea focused, should not call setSelectionRange)
  h.editor.switchPane('draw');
  assert.equal(h.editor.activePane, 'draw');
  assert.equal(h.textarea.value, TEMPLATES[0].draw);
  assert.equal(h.getSelectionRangeCalls(), 0);
  assert.equal(h.drawTab.classList.contains('active'), true);
  assert.equal(h.logicTab.classList.contains('active'), false);

  // Draw helper bar should expose cls(0) / spr(), not input.btn()
  const drawLabels = h.helperKeysEl.children.map((b) => b.textContent);
  assert.ok(drawLabels.includes('cls(0)'));
  assert.ok(drawLabels.includes('spr()'));
  assert.ok(!drawLabels.includes('input.btn()'));

  // Edit draw pane and verify getCode() returns both panes
  h.textarea.value = 'function draw(s, w, api) { api.cls(2); }';
  h.textarea.dispatch('input');

  assert.deepEqual(h.editor.getCode(), {
    logic: 'function init() { return { n: 1 }; }',
    draw: 'function draw(s, w, api) { api.cls(2); }',
  });

  // Switch back to LOGIC pane preserves edits
  h.editor.switchPane('logic');
  assert.equal(h.textarea.value, 'function init() { return { n: 1 }; }');
});

test('CodeEditor saves and loads { logic, draw } cartridge in localStorage', () => {
  const h = setupEditorHarness();

  h.editor.setCode({
    logic: 'function init() { return { ok: true }; }',
    draw: 'function draw(s, w, d) { d.cls(3); }',
  });

  h.btnSave.dispatch('click');
  assert.equal(h.statusEl.textContent, 'SAVED');

  const stored = JSON.parse(h.storage.get(STORAGE_KEY));
  assert.deepEqual(stored, {
    logic: 'function init() { return { ok: true }; }',
    draw: 'function draw(s, w, d) { d.cls(3); }',
  });

  // Overwrite current editor and reload from storage
  h.editor.setCode({ logic: 'temp', draw: 'temp' });
  h.btnLoad.dispatch('click');

  assert.deepEqual(h.editor.getCode(), stored);
  assert.equal(h.runs.length, 1);
  assert.deepEqual(h.runs[0], stored);
});
