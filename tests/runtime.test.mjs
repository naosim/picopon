import test from 'node:test';
import assert from 'node:assert/strict';

import { VRAM } from '../core/vram.js';
import { InputManager } from '../core/input.js';
import { CartridgeRuntime } from '../core/runtime.js';
import { TEMPLATES } from '../editor/editor.js';

function createMockAudio() {
  const calls = [];
  return {
    calls,
    sfx(id) {
      calls.push({ kind: 'sfx', id });
    },
    tone(freq, duration, wave, volume, endFreq) {
      calls.push({ kind: 'tone', freq, duration, wave, volume, endFreq });
    },
  };
}

test('CartridgeRuntime executes init -> update -> consumeEvents -> draw in order', () => {
  const vram = new VRAM();
  const input = new InputManager();
  const audio = createMockAudio();
  const runtime = new CartridgeRuntime({ vram, input, audio });

  const order = [];
  const origInputUpdate = input.update.bind(input);
  input.update = () => {
    order.push('input.update');
    origInputUpdate();
  };
  audio.sfx = (id) => {
    order.push(`audio.sfx:${id}`);
  };

  runtime.load({
    logic: `
      function init(world) {
        return { count: 0, width: world.width, events: [] };
      }
      function update(state, input, world) {
        return {
          ...state,
          count: state.count + 1,
          events: [{ type: 'sfx', id: 2 }],
        };
      }
    `,
    draw: `
      function draw(state, world, drawApi) {
        drawApi.cls(0);
        drawApi.pset(state.count, 10, 7);
      }
    `,
  });

  // Wrap draw hook to observe timing relative to consumeEvents
  const origDraw = runtime.hooks.draw;
  runtime.hooks.draw = (state, world, drawApi) => {
    order.push(`draw:${state.count}:events=${state.events.length}`);
    origDraw(state, world, drawApi);
  };

  runtime.step();

  assert.deepEqual(order, [
    'input.update',
    'audio.sfx:2',
    'draw:1:events=0',
  ]);
  assert.equal(vram.pget(1, 10), 7);
});

test('Logic cannot call draw or audio APIs directly', () => {
  const vram = new VRAM();
  const input = new InputManager();
  const audio = createMockAudio();

  for (const forbidden of ['cls(0)', 'pset(0, 0, 7)', 'sfx(0)', 'tone(440)', 'btn(0)']) {
    const runtime = new CartridgeRuntime({ vram, input, audio });
    assert.throws(
      () => {
        runtime.load({
          logic: `
            function init() { return {}; }
            function update(state) { ${forbidden}; return state; }
          `,
          draw: `function draw() {}`,
        });
        runtime.step();
      },
      (err) => err instanceof Error && err.message.startsWith('[LOGIC]')
    );
  }
});

test('Draw cannot call input/audio APIs or mutate state', () => {
  const vram = new VRAM();
  const input = new InputManager();
  const audio = createMockAudio();

  for (const mutation of [
    'state.x = 99;',
    'state.nested.hp = 0;',
    "Object.getOwnPropertyDescriptor(state, 'nested').value.hp = 0;",
    'state.items.push(4);',
    'state.items[0].x = 10;',
    'delete state.x;',
  ]) {
    const runtime = new CartridgeRuntime({ vram, input, audio });
    assert.throws(
      () => {
        runtime.load({
          logic: `
            function init() {
              return { x: 1, nested: { hp: 3 }, items: [{ x: 2 }], events: [] };
            }
            function update(state) { return state; }
          `,
          draw: `
            function draw(state, world, drawApi) {
              ${mutation}
            }
          `,
        });
      },
      (err) => err instanceof Error && err.message.startsWith('[DRAW]')
    );
    assert.equal(runtime.state.nested.hp, 3);
  }

  for (const forbidden of ['btn(0)', 'btnp(4)', 'sfx(1)', 'tone(440)']) {
    const runtime = new CartridgeRuntime({ vram, input, audio });
    assert.throws(
      () => {
        runtime.load({
          logic: `function init() { return {}; } function update(s) { return s; }`,
          draw: `function draw(state, world, drawApi) { ${forbidden}; }`,
        });
      },
      (err) => err instanceof Error && err.message.startsWith('[DRAW]')
    );
  }
});

test('Mutable state in logic still works across frames while draw remains read-only', () => {
  const vram = new VRAM();
  const input = new InputManager();
  const audio = createMockAudio();
  const runtime = new CartridgeRuntime({ vram, input, audio });

  runtime.load({
    logic: `
      function init() {
        return { x: 0, events: [] };
      }
      function update(state) {
        state.x += 1;
        if (state.x === 2) {
          state.events.push({ type: 'sfx', id: 4 });
        }
        return state;
      }
    `,
    draw: `
      function draw(state, world, drawApi) {
        drawApi.cls(0);
        drawApi.pset(state.x, 5, 11);
      }
    `,
  });

  runtime.step();
  assert.equal(audio.calls.length, 0);
  assert.equal(vram.pget(1, 5), 11);

  runtime.step();
  assert.deepEqual(audio.calls, [{ kind: 'sfx', id: 4 }]);
  assert.equal(vram.pget(2, 5), 11);

  runtime.step();
  assert.equal(audio.calls.length, 1);
  assert.equal(vram.pget(3, 5), 11);
});

test('Frozen immutable state with events is digested without re-triggering', () => {
  const vram = new VRAM();
  const input = new InputManager();
  const audio = createMockAudio();
  const runtime = new CartridgeRuntime({ vram, input, audio });

  runtime.load({
    logic: `
      function init() {
        return Object.freeze({ frame: 0, events: Object.freeze([]) });
      }
      function update(state) {
        const frame = state.frame + 1;
        const events = frame === 1
          ? Object.freeze([{ type: 'tone', freq: 520, duration: 0.1, wave: 'triangle', volume: 0.4, endFreq: 700 }])
          : state.events;
        return Object.freeze({ frame, events });
      }
    `,
    draw: `
      function draw(state, world, drawApi) {
        drawApi.cls(0);
        drawApi.pset(state.frame, 0, 10);
      }
    `,
  });

  runtime.step();
  assert.equal(audio.calls.length, 1);
  assert.equal(audio.calls[0].kind, 'tone');
  assert.equal(audio.calls[0].freq, 520);

  runtime.step();
  assert.equal(audio.calls.length, 1);
  assert.equal(vram.pget(2, 0), 10);
});

test('All built-in templates run cleanly under Logic/Draw separation', () => {
  for (const tpl of TEMPLATES) {
    const vram = new VRAM();
    const input = new InputManager();
    const audio = createMockAudio();
    const runtime = new CartridgeRuntime({ vram, input, audio });

    runtime.load({ logic: tpl.logic, draw: tpl.draw });

    // Simulate directional + A/B presses over 40 frames
    for (let f = 0; f < 40; f++) {
      input.virtualMask = f % 10 === 0 ? (1 << 4) | (1 << 1) : (1 << 1);
      if (f % 10 === 0) {
        input.pendingMask |= 1 << 4;
      }
      runtime.step();
    }

    // Confirm VRAM has drawn non-zero pixels
    const hasPixels = vram.buffer.some((c) => c !== 0);
    assert.equal(hasPixels, true, `Template ${tpl.id} should render pixels`);
  }
});
