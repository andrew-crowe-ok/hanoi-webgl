import './styles.css';
import {
  applyManualMove,
  canMoveDisk,
  createInitialState,
  nextOptimalMove,
  ROD_NAMES,
  stateAtStep,
  stepHaskell,
  type HanoiState,
  type RodIndex,
} from './algorithm/hanoiHaskell';
import { TactileAudio } from './audio/tactileAudio';
import { ControlsBar } from './ui/controlsBar';
import { InspectorPanel } from './ui/inspectorPanel';
import { CAMERA_PRESETS } from './webgl/camera';
import { clamp } from './webgl/math';
import {
  HanoiWebGLRenderer,
  type AppMode,
  type DebugSnapshot,
  type StudioTheme,
} from './webgl/renderer';

declare global {
  interface Window {
    __HANOI_DEBUG__?: () => DebugSnapshot;
  }
}

const canvas = document.getElementById('gl-canvas') as HTMLCanvasElement | null;
const uiRoot = document.getElementById('ui-root') as HTMLElement | null;

if (!canvas || !uiRoot) {
  throw new Error('Missing #gl-canvas or #ui-root element.');
}

// Application state
let mode: AppMode = 'inspect';
let theme: StudioTheme = 'sunlit';
let showFractal = false;
let pureSculpture = false;
let autoOrbit = false;
let inspectorOpen = true;
let isPlaying = false;
let isAutoSolving = false;
let speed = 2.0; // moves/sec
let trailLimit = 480;
let inspectN = 5;
let playN = 4;
let selectedRod: RodIndex | null = null;
let hoveredRod: RodIndex | null = null;
let hintMove: { disk: number; from: RodIndex; to: RodIndex } | null = null;
let playBanner: string | null = null;
let undoStack: HanoiState[] = [];
let state: HanoiState = createInitialState(inspectN);

const audio = new TactileAudio();
let renderer: HanoiWebGLRenderer;

try {
  renderer = new HanoiWebGLRenderer(canvas, state);
} catch (err) {
  const card = document.createElement('div');
  card.className = 'webgl-error-card';
  card.innerHTML = `
    <h2>WebGL2 Unavailable</h2>
    <p>${err instanceof Error ? err.message : 'Unable to initialize WebGL2 context.'}</p>
  `;
  uiRoot.appendChild(card);
  throw err;
}

window.__HANOI_DEBUG__ = () => renderer.getDebugSnapshot();

const inspector = new InspectorPanel(uiRoot, {
  onToggleCollapse: () => {
    inspectorOpen = false;
    syncAllUI();
  },
  onToggleSentinels: () => {
    syncAllUI();
  },
  onTrigger404: (badN) => {
    triggerError404(badN);
  },
  onRecoverFrom404: () => {
    setDiskCount(5);
  },
  onRunN2Shortcut: () => {
    if (state.n !== 2 || state.isError404) return;
    isPlaying = false;
    const initial = createInitialState(2);
    const shortcutState = stepHaskell(initial, { shortCircuitN2: true });
    state = shortcutState;
    renderer.setState(state, true);
    renderer.triggerRipple(2, 'init');
    audio.playSolvedChord();
    syncAllUI();
  },
});

const controls = new ControlsBar(uiRoot, {
  onModeChange: (nextMode) => switchMode(nextMode),
  onThemeToggle: () => {
    theme = theme === 'sunlit' ? 'evening' : 'sunlit';
    document.documentElement.setAttribute('data-theme', theme);
    syncAllUI();
  },
  onFractalToggle: () => {
    showFractal = !showFractal;
    syncAllUI();
  },
  onSoundToggle: () => {
    audio.toggle();
    syncAllUI();
  },
  onCameraReset: () => applyCameraPresetForMode(),
  onInspectorToggle: () => {
    inspectorOpen = !inspectorOpen;
    syncAllUI();
  },

  onDiskCountChange: (n) => setDiskCount(n),
  onTrigger404: () => triggerError404(0),
  onStepTo: (k) => jumpToStep(k),
  onStepDelta: (delta) => stepDelta(delta),
  onPlayPauseToggle: () => {
    if (state.isError404) return;
    if (state.isSolved) {
      jumpToStep(0);
    }
    isPlaying = !isPlaying;
    syncAllUI();
  },
  onSpeedChange: (nextSpeed) => {
    speed = nextSpeed;
    syncAllUI();
  },

  onPureSculptureToggle: (pure) => {
    pureSculpture = pure;
    applyCameraPresetForMode();
    syncAllUI();
  },
  onAutoOrbitToggle: (on) => {
    autoOrbit = on;
    renderer.camera.autoOrbit = on;
    syncAllUI();
  },
  onTrailLimitChange: (limit) => {
    trailLimit = limit;
    syncAllUI();
  },
  onClearTrails: () => {
    renderer.clearTrails();
    syncAllUI();
  },

  onUndo: () => undoPlayMove(),
  onHint: () => showPlayHint(),
  onAutoSolve: () => toggleAutoSolve(),
  onResetPlay: () => resetPlayPuzzle(),
});

function applyCameraPresetForMode(): void {
  if (mode === 'play') {
    renderer.camera.setPreset(CAMERA_PRESETS.play);
  } else if (mode === 'atelier') {
    renderer.camera.setPreset(
      pureSculpture ? CAMERA_PRESETS.atelierSculpture : CAMERA_PRESETS.atelierBoard,
    );
  } else {
    renderer.camera.setPreset(CAMERA_PRESETS.inspect);
  }
}

function syncAllUI(): void {
  inspector.setOpen(inspectorOpen);
  inspector.update(state, mode);
  renderer.setViewOptions({
    mode,
    theme,
    showFractal,
    pureSculpture,
    trailLimit,
    selectedRod,
    hoveredRod,
    hintMove,
  });
  controls.update(
    state,
    {
      mode,
      theme,
      showFractal,
      pureSculpture,
      autoOrbit,
      soundOn: audio.isEnabled(),
      inspectorOpen,
      isPlaying,
      isAutoSolving,
      speed,
      trailLimit,
      selectedRod,
      playBanner,
    },
    undoStack.length > 0,
  );
  canvas!.classList.toggle('pickable', mode === 'play' && hoveredRod !== null);
}

function switchMode(nextMode: AppMode): void {
  if (nextMode === mode) return;
  isPlaying = false;
  isAutoSolving = false;
  selectedRod = null;
  hoveredRod = null;
  hintMove = null;
  playBanner = null;
  mode = nextMode;

  if (nextMode === 'play') {
    undoStack = [];
    state = createInitialState(playN);
    renderer.clearTrails();
    renderer.setState(state, true);
  } else {
    if (state.isError404) {
      state = createInitialState(inspectN);
    } else {
      state = createInitialState(inspectN);
    }
    renderer.clearTrails();
    renderer.setState(state, true);
    if (nextMode === 'atelier') {
      showFractal = true;
    }
  }
  applyCameraPresetForMode();
  syncAllUI();
}

function setDiskCount(n: number): void {
  const clamped = clamp(Math.round(n), 1, 20);
  isPlaying = false;
  isAutoSolving = false;
  selectedRod = null;
  hintMove = null;
  playBanner = null;
  if (mode === 'play') {
    playN = clamped;
    undoStack = [];
  } else {
    inspectN = clamped;
  }
  state = createInitialState(clamped);
  renderer.clearTrails();
  renderer.setState(state, true);
  syncAllUI();
}

function triggerError404(badN: number): void {
  isPlaying = false;
  isAutoSolving = false;
  selectedRod = null;
  hintMove = null;
  if (mode === 'play') {
    mode = 'inspect';
    applyCameraPresetForMode();
  }
  state = createInitialState(badN);
  renderer.setState(state, true);
  audio.playError404();
  syncAllUI();
}

function jumpToStep(k: number): void {
  if (state.isError404) return;
  isPlaying = false;
  renderer.finishActiveFlight();
  const clampedK = clamp(Math.round(k), 0, state.totalMoves);
  const next = stateAtStep(state.n, clampedK);
  if (clampedK > state.k && clampedK - state.k <= 64) {
    // Populate smooth fractal trail segments when scrubbing forward short distances
    let cur = state;
    for (let s = state.k + 1; s <= clampedK; s++) {
      const nxt = stepHaskell(cur);
      if (nxt.lastMove) {
        renderer.recordTrailTransition(cur, nxt, nxt.lastMove.opKind);
      }
      cur = nxt;
    }
  } else if (clampedK < state.k) {
    renderer.clearTrails();
  }
  state = next;
  renderer.setState(state, true);
  syncAllUI();
}

function stepDelta(delta: number): void {
  if (state.isError404) return;
  isPlaying = false;
  renderer.finishActiveFlight();
  if (delta > 0 && state.k < state.totalMoves) {
    const prev = state;
    const next = stepHaskell(prev);
    state = next;
    if (next.lastMove) {
      renderer.recordTrailTransition(prev, next, next.lastMove.opKind);
      renderer.animateMove(next.lastMove, next, 0.38, () => {
        audio.playDiskLand(next.lastMove!.disk, next.n, next.lastMove!.opKind);
        if (next.isSolved) audio.playSolvedChord();
      });
    }
  } else if (delta < 0 && state.k > 0) {
    state = stateAtStep(state.n, state.k - 1);
    renderer.setState(state, true);
  }
  syncAllUI();
}

function handleRodAction(rod: RodIndex): void {
  if (mode !== 'play' || state.isError404) return;
  if (isAutoSolving) {
    isAutoSolving = false;
  }
  if (renderer.isAnimatingMove()) {
    renderer.finishActiveFlight();
  }

  playBanner = null;
  if (selectedRod === null) {
    if (state.rods[rod][0] === 0) {
      playBanner = `Rod ${ROD_NAMES[rod]} is empty ([0]). Pick a rod with disks.`;
      syncAllUI();
      return;
    }
    selectedRod = rod;
    syncAllUI();
    return;
  }

  if (selectedRod === rod) {
    selectedRod = null;
    syncAllUI();
    return;
  }

  const check = canMoveDisk(state.rods, selectedRod, rod);
  if (!check.ok) {
    playBanner = check.reason ?? 'Illegal move.';
    syncAllUI();
    return;
  }

  const prev = state;
  const next = applyManualMove(prev, selectedRod, rod);
  selectedRod = null;
  hintMove = null;
  if (!next || !next.lastMove) {
    syncAllUI();
    return;
  }

  undoStack.push(prev);
  state = next;
  renderer.recordTrailTransition(prev, next, 'manual');
  renderer.animateMove(next.lastMove, next, 0.34, () => {
    audio.playDiskLand(next.lastMove!.disk, next.n, 'manual');
    if (next.isSolved) audio.playSolvedChord();
  });
  syncAllUI();
}

function undoPlayMove(): void {
  if (mode !== 'play' || undoStack.length === 0 || isAutoSolving) return;
  renderer.finishActiveFlight();
  state = undoStack.pop()!;
  selectedRod = null;
  hintMove = null;
  playBanner = null;
  renderer.setState(state, true);
  syncAllUI();
}

function showPlayHint(): void {
  if (mode !== 'play' || state.isSolved || state.isError404) return;
  const mv = nextOptimalMove(state.rods, state.n, state.targetRod);
  if (!mv) return;
  hintMove = mv;
  playBanner = `Haskell Hint: Move Disk ${mv.disk} from ${ROD_NAMES[mv.from]} → ${ROD_NAMES[mv.to]}.`;
  syncAllUI();
}

function toggleAutoSolve(): void {
  if (mode !== 'play' || state.isError404) return;
  if (state.isSolved) {
    resetPlayPuzzle();
    return;
  }
  isAutoSolving = !isAutoSolving;
  selectedRod = null;
  hintMove = null;
  playBanner = isAutoSolving
    ? `Auto-solving toward ${ROD_NAMES[state.targetRod]} using optimal Haskell recovery...`
    : null;
  syncAllUI();
}

function resetPlayPuzzle(): void {
  isAutoSolving = false;
  selectedRod = null;
  hintMove = null;
  playBanner = null;
  undoStack = [];
  state = createInitialState(playN);
  renderer.clearTrails();
  renderer.setState(state, true);
  syncAllUI();
}

// Pointer & Camera Interaction
let isDragging = false;
let dragMode: 'orbit' | 'pan' = 'orbit';
let downX = 0;
let downY = 0;
let lastX = 0;
let lastY = 0;
let totalDragDist = 0;
let pinchDist = 0;

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragMode = e.button === 2 || e.shiftKey ? 'pan' : 'orbit';
  downX = lastX = e.clientX;
  downY = lastY = e.clientY;
  totalDragDist = 0;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (isDragging) {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    totalDragDist += Math.hypot(dx, dy);

    if (dragMode === 'pan') {
      renderer.camera.pan(dx, dy);
    } else {
      renderer.camera.orbit(-dx * 0.0065, dy * 0.0065);
    }
    return;
  }

  if (mode === 'play') {
    const picked = renderer.pickRod(e.clientX, e.clientY);
    if (picked !== hoveredRod) {
      hoveredRod = picked;
      syncAllUI();
    }
  } else if (hoveredRod !== null) {
    hoveredRod = null;
    syncAllUI();
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (isDragging && e.button === 0 && totalDragDist < 6 && mode === 'play') {
    const picked = renderer.pickRod(downX, downY) ?? renderer.pickRod(e.clientX, e.clientY);
    if (picked !== null) {
      handleRodAction(picked);
    }
  }
  isDragging = false;
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }
});

canvas.addEventListener('pointerleave', () => {
  if (hoveredRod !== null) {
    hoveredRod = null;
    syncAllUI();
  }
});

canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    renderer.camera.zoom(e.deltaY);
  },
  { passive: false },
);

canvas.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length === 2) {
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
    }
  },
  { passive: true },
);

canvas.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      if (pinchDist > 0) {
        renderer.camera.zoom((pinchDist - d) * 3.0);
      }
      pinchDist = d;
    }
  },
  { passive: true },
);

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  const target = e.target as HTMLElement | null;
  if (target && (target.tagName === 'TEXTAREA' || (target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range'))) {
    return;
  }

  const key = e.key.toLowerCase();
  if (mode === 'play') {
    if (key === 'a' || key === '1') {
      e.preventDefault();
      handleRodAction(0);
    } else if (key === 'b' || key === '2') {
      e.preventDefault();
      handleRodAction(1);
    } else if (key === 'c' || key === '3') {
      e.preventDefault();
      handleRodAction(2);
    } else if (key === 'z') {
      e.preventDefault();
      undoPlayMove();
    } else if (key === 'h') {
      e.preventDefault();
      showPlayHint();
    } else if (key === 'r') {
      e.preventDefault();
      resetPlayPuzzle();
    }
    return;
  }

  if (e.code === 'Space') {
    e.preventDefault();
    if (!state.isError404) {
      if (state.isSolved) jumpToStep(0);
      isPlaying = !isPlaying;
      syncAllUI();
    }
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepDelta(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepDelta(-1);
  }
});

// Main Animation Loop
let lastTimeMs = performance.now();
let fastAcc = 0;

function tick(nowMs: number): void {
  const dt = Math.min(0.05, Math.max(0.0001, (nowMs - lastTimeMs) / 1000));
  lastTimeMs = nowMs;

  if (mode === 'play' && isAutoSolving && !state.isSolved && !renderer.isAnimatingMove()) {
    const mv = nextOptimalMove(state.rods, state.n, state.targetRod);
    if (!mv) {
      isAutoSolving = false;
      syncAllUI();
    } else {
      const prev = state;
      const next = applyManualMove(prev, mv.from, mv.to);
      if (next && next.lastMove) {
        undoStack.push(prev);
        state = next;
        const dur = state.n >= 8 ? 0.14 : 0.3;
        renderer.recordTrailTransition(prev, next, 'evenOp');
        renderer.animateMove(next.lastMove, next, dur, () => {
          audio.playDiskLand(next.lastMove!.disk, next.n, 'evenOp');
          if (next.isSolved) {
            isAutoSolving = false;
            playBanner = null;
            audio.playSolvedChord();
            syncAllUI();
          }
        });
        syncAllUI();
      }
    }
  } else if (mode !== 'play' && isPlaying && !state.isError404) {
    if (state.isSolved) {
      isPlaying = false;
      fastAcc = 0;
      syncAllUI();
    } else if (speed <= 12) {
      fastAcc = 0;
      if (!renderer.isAnimatingMove()) {
        const prev = state;
        const next = stepHaskell(prev);
        state = next;
        if (next.lastMove) {
          const dur = clamp(0.68 / speed, 0.08, 0.72);
          renderer.recordTrailTransition(prev, next, next.lastMove.opKind);
          renderer.animateMove(next.lastMove, next, dur, () => {
            audio.playDiskLand(next.lastMove!.disk, next.n, next.lastMove!.opKind);
            if (next.isSolved) {
              isPlaying = false;
              audio.playSolvedChord();
              syncAllUI();
            }
          });
        }
        syncAllUI();
      }
    } else {
      renderer.finishActiveFlight();
      fastAcc += speed * dt;
      const batch = Math.floor(fastAcc);
      if (batch >= 1) {
        fastAcc -= batch;
        const targetK = Math.min(state.totalMoves, state.k + batch);
        const startK = state.k;
        const sampleStride = Math.max(1, Math.floor((targetK - startK) / 16));
        let prevSample = state;
        for (let k = startK + sampleStride; k <= targetK; k += sampleStride) {
          const curSample = stateAtStep(state.n, k);
          renderer.recordTrailTransition(
            prevSample,
            curSample,
            curSample.lastMove?.opKind ?? 'evenOp',
          );
          prevSample = curSample;
        }
        state = stateAtStep(state.n, targetK);
        if (state.lastMove) {
          renderer.triggerRipple(state.lastMove.to, state.lastMove.opKind);
          audio.playDiskLand(state.lastMove.disk, state.n, state.lastMove.opKind);
        }
        renderer.setState(state, true);
        if (state.isSolved) {
          isPlaying = false;
          audio.playSolvedChord();
        }
        syncAllUI();
      }
    }
  }

  renderer.render(dt);
  requestAnimationFrame(tick);
}

syncAllUI();
requestAnimationFrame(tick);
