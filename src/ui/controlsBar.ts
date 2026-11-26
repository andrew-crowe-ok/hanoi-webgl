import {
  isOnCanonicalPath,
  remainingOptimalMoves,
  ROD_NAMES,
  type HanoiState,
} from '../algorithm/hanoiHaskell';
import type { AppMode, StudioTheme } from '../webgl/renderer';

export interface ControlsCallbacks {
  onModeChange: (mode: AppMode) => void;
  onThemeToggle: () => void;
  onFractalToggle: () => void;
  onSoundToggle: () => void;
  onCameraReset: () => void;
  onInspectorToggle: () => void;

  onDiskCountChange: (n: number) => void;
  onTrigger404: () => void;
  onStepTo: (k: number) => void;
  onStepDelta: (delta: number) => void;
  onPlayPauseToggle: () => void;
  onSpeedChange: (speedMovesPerSec: number) => void;

  onPureSculptureToggle: (pure: boolean) => void;
  onAutoOrbitToggle: (on: boolean) => void;
  onTrailLimitChange: (limit: number) => void;
  onClearTrails: () => void;

  onUndo: () => void;
  onHint: () => void;
  onAutoSolve: () => void;
  onResetPlay: () => void;
}

export interface ControlsSnapshot {
  mode: AppMode;
  theme: StudioTheme;
  showFractal: boolean;
  pureSculpture: boolean;
  autoOrbit: boolean;
  soundOn: boolean;
  inspectorOpen: boolean;
  isPlaying: boolean;
  isAutoSolving: boolean;
  speed: number;
  trailLimit: number;
  selectedRod: number | null;
  playBanner: string | null;
}

export class ControlsBar {
  private readonly topBar: HTMLElement;
  private readonly bottomDock: HTMLElement;

  private readonly targetBadgeEl: HTMLElement;
  private readonly modeBtns: Record<AppMode, HTMLButtonElement>;
  private readonly fractalBtn: HTMLButtonElement;
  private readonly themeBtn: HTMLButtonElement;
  private readonly soundBtn: HTMLButtonElement;
  private readonly inspectorBtn: HTMLButtonElement;

  private readonly inspectSection: HTMLElement;
  private readonly atelierExtras: HTMLElement;
  private readonly playSection: HTMLElement;

  // Inspect / Atelier controls
  private readonly nReadoutEl: HTMLElement;
  private readonly nSlider: HTMLInputElement;
  private readonly playPauseBtn: HTMLButtonElement;
  private readonly stepScrubber: HTMLInputElement;
  private readonly stepReadoutEl: HTMLElement;
  private readonly speedSlider: HTMLInputElement;
  private readonly speedReadoutEl: HTMLElement;
  private readonly pureSculptureBtn: HTMLButtonElement;
  private readonly boardFractalBtn: HTMLButtonElement;
  private readonly autoOrbitBtn: HTMLButtonElement;
  private readonly trailSlider: HTMLInputElement;

  // Play controls
  private readonly playNReadoutEl: HTMLElement;
  private readonly playNSlider: HTMLInputElement;
  private readonly playMovesEl: HTMLElement;
  private readonly playOptimalEl: HTMLElement;
  private readonly playRemainingEl: HTMLElement;
  private readonly playPathBadgeEl: HTMLElement;
  private readonly playBannerEl: HTMLElement;
  private readonly autoSolveBtn: HTMLButtonElement;
  private readonly undoBtn: HTMLButtonElement;

  private speedFromSlider(v: number): number {
    // v in [0..100] -> 0.4 .. 25000 moves/sec logarithmically
    const minLog = Math.log10(0.4);
    const maxLog = Math.log10(25000);
    return 10 ** (minLog + (v / 100) * (maxLog - minLog));
  }

  private sliderFromSpeed(speed: number): number {
    const minLog = Math.log10(0.4);
    const maxLog = Math.log10(25000);
    const clamped = Math.max(0.4, Math.min(25000, speed));
    return ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 100;
  }

  constructor(container: HTMLElement, callbacks: ControlsCallbacks) {
    this.topBar = document.createElement('header');
    this.topBar.className = 'top-bar';
    this.topBar.innerHTML = `
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">◎</div>
        <div>
          <div class="brand-title">Towers of Hanoi</div>
          <div class="brand-sub">Haskell × WebGL2</div>
        </div>
        <span class="target-badge" data-el="target-badge">n = 5 → tB</span>
      </div>

      <nav class="mode-switcher" aria-label="Experience Mode">
        <button type="button" class="mode-btn active" data-mode="inspect">Inspect</button>
        <button type="button" class="mode-btn" data-mode="play">Play</button>
        <button type="button" class="mode-btn" data-mode="atelier">Atelier</button>
      </nav>

      <div class="top-actions">
        <button type="button" class="pill-btn" data-action="fractal" title="Toggle Sierpiński Lattice">Fractal</button>
        <button type="button" class="pill-btn" data-action="theme" title="Switch Studio Lighting">Evening</button>
        <button type="button" class="pill-btn" data-action="sound" title="Toggle Ceramic Sound">Sound: Off</button>
        <button type="button" class="pill-btn" data-action="camera" title="Reset Camera">Reset View</button>
        <button type="button" class="pill-btn active" data-action="inspector" title="Toggle Haskell Inspector">Haskell</button>
      </div>
    `;

    this.bottomDock = document.createElement('section');
    this.bottomDock.className = 'bottom-dock';
    this.bottomDock.innerHTML = `
      <div class="dock-section" data-section="inspect">
        <div class="dock-row">
          <div class="control-cluster">
            <span class="ctrl-label">Disks <strong data-el="n-readout">5</strong></span>
            <input type="range" min="1" max="20" value="5" class="range-input short" data-el="n-slider" aria-label="Disk count" />
            <button type="button" class="pill-btn warn" data-action="trigger-404" title="Test n=0 error guard">404</button>
          </div>

          <div class="control-cluster transport">
            <button type="button" class="icon-pill" data-action="first" title="Reset (0)">|&lt;</button>
            <button type="button" class="icon-pill" data-action="prev" title="Previous step">&lt;</button>
            <button type="button" class="pill-btn primary" data-action="play-pause">Play</button>
            <button type="button" class="icon-pill" data-action="next" title="Next step">&gt;</button>
            <button type="button" class="icon-pill" data-action="last" title="Jump to end">&gt;|</button>
          </div>

          <div class="control-cluster">
            <span class="ctrl-label">Speed <strong data-el="speed-readout">2.0/s</strong></span>
            <input type="range" min="0" max="100" value="22" class="range-input short" data-el="speed-slider" aria-label="Playback speed" />
          </div>
        </div>

        <div class="dock-row scrubber-row">
          <input type="range" min="0" max="31" value="0" class="range-input scrubber" data-el="step-scrubber" aria-label="Step scrubber" />
          <span class="step-readout" data-el="step-readout">k = 0 / 31</span>
        </div>

        <div class="dock-row atelier-row hidden" data-el="atelier-extras">
          <div class="segmented-small">
            <button type="button" class="seg-btn active" data-action="board-fractal">Board + Fractal</button>
            <button type="button" class="seg-btn" data-action="pure-sculpture">Pure Sculpture</button>
          </div>
          <div class="control-cluster">
            <span class="ctrl-label">Trails</span>
            <input type="range" min="60" max="1200" step="20" value="480" class="range-input short" data-el="trail-slider" aria-label="Trail length" />
          </div>
          <div class="control-cluster">
            <button type="button" class="pill-btn" data-action="auto-orbit">Auto-Orbit</button>
            <button type="button" class="pill-btn" data-action="clear-trails">Clear Trails</button>
          </div>
        </div>
      </div>

      <div class="dock-section hidden" data-section="play">
        <div class="dock-row">
          <div class="control-cluster">
            <span class="ctrl-label">Disks <strong data-el="play-n-readout">4</strong></span>
            <input type="range" min="1" max="20" value="4" class="range-input short" data-el="play-n-slider" aria-label="Play disk count" />
          </div>

          <div class="play-stats">
            <span>Moves: <strong data-el="play-moves">0</strong></span>
            <span>Optimal: <strong data-el="play-optimal">15</strong></span>
            <span>Left: <strong data-el="play-remaining">15</strong></span>
            <span class="path-badge" data-el="play-path-badge">On Haskell Path</span>
          </div>

          <div class="control-cluster">
            <button type="button" class="pill-btn" data-action="undo">Undo (Z)</button>
            <button type="button" class="pill-btn" data-action="hint">Hint (H)</button>
            <button type="button" class="pill-btn primary" data-action="auto-solve">Auto-Solve</button>
            <button type="button" class="pill-btn" data-action="reset-play">Reset (R)</button>
          </div>
        </div>
        <div class="play-banner" data-el="play-banner">
          Click a rod or press A / B / C (or 1 / 2 / 3) to pick up and place disks.
        </div>
      </div>
    `;

    container.appendChild(this.topBar);
    container.appendChild(this.bottomDock);

    this.targetBadgeEl = this.topBar.querySelector('[data-el="target-badge"]')!;
    this.modeBtns = {
      inspect: this.topBar.querySelector('[data-mode="inspect"]')!,
      play: this.topBar.querySelector('[data-mode="play"]')!,
      atelier: this.topBar.querySelector('[data-mode="atelier"]')!,
    };
    this.fractalBtn = this.topBar.querySelector('[data-action="fractal"]')!;
    this.themeBtn = this.topBar.querySelector('[data-action="theme"]')!;
    this.soundBtn = this.topBar.querySelector('[data-action="sound"]')!;
    this.inspectorBtn = this.topBar.querySelector('[data-action="inspector"]')!;

    this.inspectSection = this.bottomDock.querySelector('[data-section="inspect"]')!;
    this.atelierExtras = this.bottomDock.querySelector('[data-el="atelier-extras"]')!;
    this.playSection = this.bottomDock.querySelector('[data-section="play"]')!;

    this.nReadoutEl = this.bottomDock.querySelector('[data-el="n-readout"]')!;
    this.nSlider = this.bottomDock.querySelector('[data-el="n-slider"]')!;
    this.playPauseBtn = this.bottomDock.querySelector('[data-action="play-pause"]')!;
    this.stepScrubber = this.bottomDock.querySelector('[data-el="step-scrubber"]')!;
    this.stepReadoutEl = this.bottomDock.querySelector('[data-el="step-readout"]')!;
    this.speedSlider = this.bottomDock.querySelector('[data-el="speed-slider"]')!;
    this.speedReadoutEl = this.bottomDock.querySelector('[data-el="speed-readout"]')!;
    this.boardFractalBtn = this.bottomDock.querySelector('[data-action="board-fractal"]')!;
    this.pureSculptureBtn = this.bottomDock.querySelector('[data-action="pure-sculpture"]')!;
    this.autoOrbitBtn = this.bottomDock.querySelector('[data-action="auto-orbit"]')!;
    this.trailSlider = this.bottomDock.querySelector('[data-el="trail-slider"]')!;

    this.playNReadoutEl = this.bottomDock.querySelector('[data-el="play-n-readout"]')!;
    this.playNSlider = this.bottomDock.querySelector('[data-el="play-n-slider"]')!;
    this.playMovesEl = this.bottomDock.querySelector('[data-el="play-moves"]')!;
    this.playOptimalEl = this.bottomDock.querySelector('[data-el="play-optimal"]')!;
    this.playRemainingEl = this.bottomDock.querySelector('[data-el="play-remaining"]')!;
    this.playPathBadgeEl = this.bottomDock.querySelector('[data-el="play-path-badge"]')!;
    this.playBannerEl = this.bottomDock.querySelector('[data-el="play-banner"]')!;
    this.autoSolveBtn = this.bottomDock.querySelector('[data-action="auto-solve"]')!;
    this.undoBtn = this.bottomDock.querySelector('[data-action="undo"]')!;

    // Event bindings
    (Object.keys(this.modeBtns) as AppMode[]).forEach((m) => {
      this.modeBtns[m].addEventListener('click', () => callbacks.onModeChange(m));
    });

    this.fractalBtn.addEventListener('click', callbacks.onFractalToggle);
    this.themeBtn.addEventListener('click', callbacks.onThemeToggle);
    this.soundBtn.addEventListener('click', callbacks.onSoundToggle);
    this.topBar
      .querySelector('[data-action="camera"]')!
      .addEventListener('click', callbacks.onCameraReset);
    this.inspectorBtn.addEventListener('click', callbacks.onInspectorToggle);

    this.nSlider.addEventListener('input', () => {
      callbacks.onDiskCountChange(Number.parseInt(this.nSlider.value, 10));
    });
    this.playNSlider.addEventListener('input', () => {
      callbacks.onDiskCountChange(Number.parseInt(this.playNSlider.value, 10));
    });
    this.bottomDock
      .querySelector('[data-action="trigger-404"]')!
      .addEventListener('click', callbacks.onTrigger404);

    this.bottomDock
      .querySelector('[data-action="first"]')!
      .addEventListener('click', () => callbacks.onStepTo(0));
    this.bottomDock
      .querySelector('[data-action="prev"]')!
      .addEventListener('click', () => callbacks.onStepDelta(-1));
    this.playPauseBtn.addEventListener('click', callbacks.onPlayPauseToggle);
    this.bottomDock
      .querySelector('[data-action="next"]')!
      .addEventListener('click', () => callbacks.onStepDelta(1));
    this.bottomDock
      .querySelector('[data-action="last"]')!
      .addEventListener('click', () =>
        callbacks.onStepTo(Number.parseInt(this.stepScrubber.max, 10)),
      );

    this.stepScrubber.addEventListener('input', () => {
      callbacks.onStepTo(Number.parseInt(this.stepScrubber.value, 10));
    });
    this.speedSlider.addEventListener('input', () => {
      callbacks.onSpeedChange(this.speedFromSlider(Number.parseFloat(this.speedSlider.value)));
    });

    this.boardFractalBtn.addEventListener('click', () => callbacks.onPureSculptureToggle(false));
    this.pureSculptureBtn.addEventListener('click', () => callbacks.onPureSculptureToggle(true));
    this.autoOrbitBtn.addEventListener('click', () =>
      callbacks.onAutoOrbitToggle(!this.autoOrbitBtn.classList.contains('active')),
    );
    this.trailSlider.addEventListener('input', () => {
      callbacks.onTrailLimitChange(Number.parseInt(this.trailSlider.value, 10));
    });
    this.bottomDock
      .querySelector('[data-action="clear-trails"]')!
      .addEventListener('click', callbacks.onClearTrails);

    this.undoBtn.addEventListener('click', callbacks.onUndo);
    this.bottomDock
      .querySelector('[data-action="hint"]')!
      .addEventListener('click', callbacks.onHint);
    this.autoSolveBtn.addEventListener('click', callbacks.onAutoSolve);
    this.bottomDock
      .querySelector('[data-action="reset-play"]')!
      .addEventListener('click', callbacks.onResetPlay);
  }

  update(state: HanoiState, snap: ControlsSnapshot, canUndo: boolean): void {
    // Top bar
    (Object.keys(this.modeBtns) as AppMode[]).forEach((m) => {
      this.modeBtns[m].classList.toggle('active', snap.mode === m);
    });

    if (state.isError404) {
      this.targetBadgeEl.textContent = `n = ${state.n} → [404] Guard`;
      this.targetBadgeEl.classList.add('error');
    } else {
      this.targetBadgeEl.classList.remove('error');
      const parity = state.n % 2 === 1 ? 'odd' : 'even';
      this.targetBadgeEl.textContent = `n = ${state.n} (${parity}) → ${ROD_NAMES[state.targetRod]}`;
    }

    this.fractalBtn.classList.toggle('active', snap.showFractal || snap.mode === 'atelier');
    this.fractalBtn.disabled = snap.mode === 'atelier';
    this.themeBtn.textContent = snap.theme === 'sunlit' ? 'Evening' : 'Sunlit';
    this.soundBtn.textContent = snap.soundOn ? 'Sound: On' : 'Sound: Off';
    this.soundBtn.classList.toggle('active', snap.soundOn);
    this.inspectorBtn.classList.toggle('active', snap.inspectorOpen);

    // Bottom dock visibility
    const isPlay = snap.mode === 'play';
    this.inspectSection.classList.toggle('hidden', isPlay);
    this.atelierExtras.classList.toggle('hidden', snap.mode !== 'atelier');
    this.playSection.classList.toggle('hidden', !isPlay);

    if (!isPlay) {
      const displayN = state.isError404 ? 0 : state.n;
      this.nReadoutEl.textContent = state.isError404 ? '404' : String(state.n);
      if (!state.isError404) {
        this.nSlider.value = String(displayN);
      }

      this.playPauseBtn.textContent = snap.isPlaying ? 'Pause' : 'Play';
      this.playPauseBtn.disabled = state.isError404;

      this.stepScrubber.max = String(Math.max(0, state.totalMoves));
      this.stepScrubber.value = String(Math.min(state.k, state.totalMoves));
      this.stepScrubber.disabled = state.isError404;
      this.stepReadoutEl.textContent = state.isError404
        ? '([404],[404],[404], 0)'
        : `k = ${state.k.toLocaleString()} / ${state.totalMoves.toLocaleString()}`;

      this.speedSlider.value = String(this.sliderFromSpeed(snap.speed));
      this.speedReadoutEl.textContent =
        snap.speed >= 100
          ? `${Math.round(snap.speed).toLocaleString()}/s`
          : `${snap.speed.toFixed(1)}/s`;

      this.boardFractalBtn.classList.toggle('active', !snap.pureSculpture);
      this.pureSculptureBtn.classList.toggle('active', snap.pureSculpture);
      this.autoOrbitBtn.classList.toggle('active', snap.autoOrbit);
      this.trailSlider.value = String(snap.trailLimit);
    } else {
      const safeN = state.isError404 ? 4 : state.n;
      this.playNReadoutEl.textContent = String(safeN);
      this.playNSlider.value = String(safeN);

      const rem = remainingOptimalMoves(state.rods, safeN, state.targetRod);
      const pathStatus = isOnCanonicalPath(state);

      this.playMovesEl.textContent = state.k.toLocaleString();
      this.playOptimalEl.textContent = state.totalMoves.toLocaleString();
      this.playRemainingEl.textContent = rem.toLocaleString();

      if (state.isSolved) {
        this.playPathBadgeEl.textContent =
          state.k === state.totalMoves ? 'Solved Optimally!' : `Solved in ${state.k}`;
        this.playPathBadgeEl.className = 'path-badge solved';
      } else if (pathStatus.onPath) {
        this.playPathBadgeEl.textContent = 'On Haskell Path';
        this.playPathBadgeEl.className = 'path-badge on';
      } else {
        this.playPathBadgeEl.textContent = 'Off-Path (Auto-Solve Recovers)';
        this.playPathBadgeEl.className = 'path-badge off';
      }

      this.undoBtn.disabled = !canUndo || snap.isAutoSolving;
      this.autoSolveBtn.textContent = snap.isAutoSolving ? 'Stop Solve' : 'Auto-Solve';

      if (snap.playBanner) {
        this.playBannerEl.textContent = snap.playBanner;
      } else if (state.isSolved) {
        this.playBannerEl.textContent = `Puzzle solved onto ${ROD_NAMES[state.targetRod]}! Try another disk count or Reset (R).`;
      } else if (snap.selectedRod !== null) {
        const topDisk = state.rods[snap.selectedRod][0];
        this.playBannerEl.textContent = `Holding Disk ${topDisk} from ${ROD_NAMES[snap.selectedRod]} — click destination rod or press A / B / C.`;
      } else {
        this.playBannerEl.textContent = `Goal: move all ${safeN} disks to ${ROD_NAMES[state.targetRod]}. Click a rod or press A / B / C.`;
      }
    }
  }
}
