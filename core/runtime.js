import {
  createDrawAPI,
  createInputView,
  createReadOnlyState,
  createWorld,
  compileLogic,
  compileDraw,
} from './api.js';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from './vram.js';

export const DEFAULT_FPS = 30;

function tagError(scope, err) {
  const msg = err?.message || String(err);
  if (msg.startsWith(`[${scope}]`)) {
    return err instanceof Error ? err : new Error(msg);
  }
  const wrapped = new Error(`[${scope}] ${msg}`);
  wrapped.cause = err;
  return wrapped;
}

/**
 * Executes separated Logic (init/update) and Draw (draw) scripts
 * with frame-end side-effect event digestion and read-only state protection.
 */
export class CartridgeRuntime {
  constructor({ vram, input, audio, fps = DEFAULT_FPS }) {
    this.vram = vram;
    this.input = input;
    this.audio = audio;
    this.world = createWorld(SCREEN_WIDTH, SCREEN_HEIGHT, fps);
    this.inputView = createInputView(input);
    this.drawApi = createDrawAPI(vram);
    this.hooks = { init: null, update: null, draw: null };
    this.state = undefined;
  }

  /**
   * Compile and initialize a { logic, draw } cartridge and render the initial frame.
   */
  load({ logic = '', draw = '' }) {
    this.input.reset();
    this.drawApi = createDrawAPI(this.vram);

    let logicHooks;
    try {
      logicHooks = compileLogic(logic);
    } catch (err) {
      throw tagError('LOGIC', err);
    }

    let drawHooks;
    try {
      drawHooks = compileDraw(draw, this.drawApi);
    } catch (err) {
      throw tagError('DRAW', err);
    }

    this.hooks = {
      init: logicHooks.init,
      update: logicHooks.update,
      draw: drawHooks.draw,
    };

    this.vram.clear(0);

    try {
      this.state = this.hooks.init ? this.hooks.init(this.world) : {};
      if (this.state === undefined) {
        this.state = {};
      }
      this.consumeEvents();
    } catch (err) {
      throw tagError('LOGIC', err);
    }

    try {
      if (this.hooks.draw) {
        this.hooks.draw(
          createReadOnlyState(this.state),
          this.world,
          this.drawApi
        );
      }
    } catch (err) {
      throw tagError('DRAW', err);
    }
  }

  /**
   * Digest queued side-effect events (such as sfx/tone) from state.events.
   */
  consumeEvents() {
    if (
      !this.state ||
      !Array.isArray(this.state.events) ||
      this.state.events.length === 0
    ) {
      return;
    }

    const events = this.state.events.slice();
    if (Object.isFrozen(this.state.events)) {
      this.state = Object.isFrozen(this.state)
        ? { ...this.state, events: [] }
        : Object.assign(this.state, { events: [] });
    } else {
      this.state.events.length = 0;
    }

    for (const ev of events) {
      if (!ev || typeof ev !== 'object') continue;
      if (ev.type === 'sfx') {
        this.audio?.sfx(ev.id);
      } else if (ev.type === 'tone') {
        this.audio?.tone(
          ev.freq,
          ev.duration,
          ev.wave,
          ev.volume,
          ev.endFreq
        );
      }
    }
  }

  /**
   * Run one frame: input.update -> logic.update -> consumeEvents -> draw.
   */
  step() {
    this.input.update();

    try {
      if (this.hooks.update) {
        const nextState = this.hooks.update(
          this.state,
          this.inputView,
          this.world
        );
        if (nextState !== undefined) {
          this.state = nextState;
        }
      }
    } catch (err) {
      throw tagError('LOGIC', err);
    }

    try {
      this.consumeEvents();
    } catch (err) {
      throw tagError('EFFECT', err);
    }

    try {
      if (this.hooks.draw) {
        this.hooks.draw(
          createReadOnlyState(this.state),
          this.world,
          this.drawApi
        );
      }
    } catch (err) {
      throw tagError('DRAW', err);
    }
  }
}
