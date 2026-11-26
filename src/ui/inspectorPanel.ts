import {
  formatHaskellTuple,
  ROD_NAMES,
  type HanoiState,
} from '../algorithm/hanoiHaskell';
import { getHighlightedLines, HASKELL_LINES } from '../algorithm/haskellSource';

export interface InspectorCallbacks {
  onToggleCollapse: () => void;
  onToggleSentinels: (show: boolean) => void;
  onTrigger404: (n: number) => void;
  onRecoverFrom404: () => void;
  onRunN2Shortcut: () => void;
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function highlightHaskellSyntax(line: string): string {
  const escaped = escapeHtml(line);
  if (escaped.trimStart().startsWith('{-') || escaped.trimStart().startsWith('-') || escaped.trimStart().startsWith('--')) {
    return `<span class="hl-comment">${escaped}</span>`;
  }
  return escaped
    .replace(
      /\b(where|otherwise|mod|init|min)\b/g,
      '<span class="hl-kw">$1</span>',
    )
    .replace(
      /\b(hanoi|towers|moveTop|minThree|oddOp|evenOp|secondSmall|bAndC|aAndC|aAndB|Int)\b/g,
      '<span class="hl-fn">$1</span>',
    )
    .replace(/\b(404|[0-9]+)\b/g, '<span class="hl-num">$1</span>');
}

export class InspectorPanel {
  private readonly root: HTMLElement;
  private readonly tupleValueEl: HTMLElement;
  private readonly sentinelToggle: HTMLInputElement;
  private readonly decisionBoxEl: HTMLElement;
  private readonly errorBannerEl: HTMLElement;
  private readonly n2RowEl: HTMLElement;
  private readonly codeContainerEl: HTMLElement;
  private readonly lineEls: HTMLElement[] = [];
  private showSentinels = true;
  private lastScrolledLine = -1;

  constructor(container: HTMLElement, callbacks: InspectorCallbacks) {
    this.root = document.createElement('aside');
    this.root.className = 'inspector-drawer';
    this.root.setAttribute('aria-label', 'Haskell Algorithm Inspector');

    this.root.innerHTML = `
      <div class="inspector-header">
        <div>
          <div class="eyebrow">HASKELL SOURCE &amp; TRACE</div>
          <h2 class="inspector-title">Hanoi.hs</h2>
        </div>
        <button type="button" class="icon-btn" data-action="collapse" title="Collapse Inspector">✕</button>
      </div>

      <div class="error-404-banner hidden" data-el="error-banner">
        <div class="error-404-title">Guard Triggered: n &lt; 1 || n &gt; 20</div>
        <p class="error-404-desc">Returned <code>([404],[404],[404], 0)</code> to prevent unreasonable runtimes.</p>
        <button type="button" class="pill-btn accent" data-action="recover">Restore n = 5</button>
      </div>

      <div class="inspector-card">
        <div class="card-row">
          <span class="card-label">Live Haskell Tuple</span>
          <label class="sentinel-check">
            <input type="checkbox" checked data-el="sentinel-toggle" />
            <span>[0] sentinels</span>
          </label>
        </div>
        <div class="tuple-readout" data-el="tuple-value"></div>
      </div>

      <div class="inspector-card" data-el="decision-box"></div>

      <div class="inspector-card n2-card hidden" data-el="n2-row">
        <div class="card-row">
          <span class="card-label">Special Clause: <code>n == 2</code></span>
          <button type="button" class="pill-btn" data-action="n2-shortcut">Run Shortcut</button>
        </div>
        <div class="muted-small"><code>hanoi 2 = ([], [], [1,2], 3)</code> returns in 1 guard match.</div>
      </div>

      <div class="inspector-card guard-test-row">
        <span class="card-label">Test Bounds Guard</span>
        <div class="btn-row">
          <button type="button" class="pill-btn" data-action="err-0">n = 0</button>
          <button type="button" class="pill-btn" data-action="err-21">n = 21</button>
        </div>
      </div>

      <div class="code-scroll" data-el="code-scroll"></div>
    `;

    container.appendChild(this.root);

    this.tupleValueEl = this.root.querySelector('[data-el="tuple-value"]')!;
    this.sentinelToggle = this.root.querySelector('[data-el="sentinel-toggle"]')!;
    this.decisionBoxEl = this.root.querySelector('[data-el="decision-box"]')!;
    this.errorBannerEl = this.root.querySelector('[data-el="error-banner"]')!;
    this.n2RowEl = this.root.querySelector('[data-el="n2-row"]')!;
    this.codeContainerEl = this.root.querySelector('[data-el="code-scroll"]')!;

    HASKELL_LINES.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      const row = document.createElement('div');
      row.className = 'code-line';
      row.dataset.line = String(lineNum);
      row.innerHTML = `<span class="ln">${String(lineNum).padStart(2, ' ')}</span><span class="lc">${highlightHaskellSyntax(lineText) || ' '}</span>`;
      this.codeContainerEl.appendChild(row);
      this.lineEls.push(row);
    });

    this.root
      .querySelector('[data-action="collapse"]')!
      .addEventListener('click', callbacks.onToggleCollapse);
    this.root
      .querySelector('[data-action="recover"]')!
      .addEventListener('click', callbacks.onRecoverFrom404);
    this.root
      .querySelector('[data-action="n2-shortcut"]')!
      .addEventListener('click', callbacks.onRunN2Shortcut);
    this.root
      .querySelector('[data-action="err-0"]')!
      .addEventListener('click', () => callbacks.onTrigger404(0));
    this.root
      .querySelector('[data-action="err-21"]')!
      .addEventListener('click', () => callbacks.onTrigger404(21));

    this.sentinelToggle.addEventListener('change', () => {
      this.showSentinels = this.sentinelToggle.checked;
      callbacks.onToggleSentinels(this.showSentinels);
    });
  }

  setOpen(open: boolean): void {
    this.root.classList.toggle('collapsed', !open);
  }

  update(state: HanoiState, mode: 'inspect' | 'play' | 'atelier'): void {
    this.errorBannerEl.classList.toggle('hidden', !state.isError404);
    this.n2RowEl.classList.toggle('hidden', state.isError404 || state.n !== 2);

    this.tupleValueEl.textContent = formatHaskellTuple(state, this.showSentinels);

    // Decision summary
    if (state.isError404) {
      this.decisionBoxEl.innerHTML = `
        <div class="card-row">
          <span class="card-label">Active Clause</span>
          <span class="parity-pill error">404 Guard</span>
        </div>
        <div class="decision-main"><code>n = ${state.n}</code> failed <code>1 ≤ n ≤ 20</code></div>
      `;
    } else if (state.lastMove === null) {
      this.decisionBoxEl.innerHTML = `
        <div class="card-row">
          <span class="card-label">Initial State</span>
          <span class="parity-pill neutral">k = 0</span>
        </div>
        <div class="decision-main">
          ${
            mode === 'play'
              ? 'Click a rod or press A / B / C to move disks.'
              : 'Ready: <code>hanoi</code> moves disk 1 to <code>tB</code> and calls <code>towers ... 1</code>.'
          }
        </div>
      `;
    } else {
      const mv = state.lastMove;
      const parityClass =
        mv.opKind === 'oddOp'
          ? 'odd'
          : mv.opKind === 'manual'
            ? 'manual'
            : 'even';
      const parityText =
        mv.opKind === 'init'
          ? 'hanoi init (k = 1)'
          : mv.opKind === 'oddOp'
            ? `k=${mv.kBefore} odd → oddOp / moveTop`
            : mv.opKind === 'evenOp'
              ? `k=${mv.kBefore} even → evenOp`
              : `manual move (k = ${mv.kAfter})`;

      const minThreeHtml = mv.minThree
        ? `<div class="min3-detail"><code>${mv.minThree.helperName}</code>: <code>${mv.minThree.comparison}</code><br><span class="muted-small">${mv.minThree.patternLabel}</span></div>`
        : '';

      const solvedNote = state.isSolved
        ? `<div class="solved-chip">Base pattern matched: <code>${state.targetRod === 1 ? 'towers [0] tB [0] k' : 'towers [0] [0] tC k'}</code></div>`
        : '';

      this.decisionBoxEl.innerHTML = `
        <div class="card-row">
          <span class="card-label">Step ${mv.kBefore} → ${mv.kAfter}</span>
          <span class="parity-pill ${parityClass}">${parityText}</span>
        </div>
        <div class="decision-main">Moved <strong>Disk ${mv.disk}</strong>: <code>${ROD_NAMES[mv.from]}</code> → <code>${ROD_NAMES[mv.to]}</code></div>
        ${minThreeHtml}
        ${solvedNote}
      `;
    }

    // Highlight active Haskell lines
    const highlighted = getHighlightedLines(state.activeClauses);
    let firstHighlighted = -1;
    for (let i = 0; i < this.lineEls.length; i++) {
      const lineNum = i + 1;
      const active = highlighted.has(lineNum);
      this.lineEls[i].classList.toggle('active', active);
      if (active && firstHighlighted === -1) {
        firstHighlighted = lineNum;
      }
    }

    if (
      firstHighlighted !== -1 &&
      firstHighlighted !== this.lastScrolledLine &&
      !this.root.classList.contains('collapsed')
    ) {
      this.lastScrolledLine = firstHighlighted;
      const targetEl = this.lineEls[firstHighlighted - 1];
      targetEl?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}
