export type RodIndex = 0 | 1 | 2;
export type RodName = 'tA' | 'tB' | 'tC';
export type MoveOpKind = 'init' | 'evenOp' | 'oddOp' | 'manual';

export type HaskellClauseId =
  | 'hanoi_guard_n2'
  | 'hanoi_guard_404'
  | 'hanoi_init_call'
  | 'towers_base_B'
  | 'towers_base_C'
  | 'towers_odd_op'
  | 'towers_even_op_a'
  | 'towers_even_op_b'
  | 'towers_even_op_c'
  | 'moveTop_bAndC_takeB'
  | 'moveTop_bAndC_takeC'
  | 'moveTop_aAndC_takeC'
  | 'moveTop_aAndC_takeA'
  | 'moveTop_aAndB_takeA'
  | 'moveTop_aAndB_takeB'
  | 'minThree_x00'
  | 'minThree_0y0'
  | 'minThree_00z'
  | 'minThree_xy0'
  | 'minThree_x0z'
  | 'minThree_0yz'
  | 'minThree_xyz';

export interface MinThreeEval {
  x: number;
  y: number;
  z: number;
  result: number;
  branchClause: HaskellClauseId;
  patternLabel: string;
  helperName: 'bAndC' | 'aAndC' | 'aAndB';
  comparison: string;
}

export interface HanoiMove {
  disk: number;
  from: RodIndex;
  to: RodIndex;
  kBefore: number;
  kAfter: number;
  opKind: MoveOpKind;
  minThree: MinThreeEval | null;
}

export interface HanoiState {
  n: number;
  rods: [number[], number[], number[]];
  k: number;
  totalMoves: number;
  targetRod: RodIndex;
  isError404: boolean;
  isSolved: boolean;
  activeClauses: HaskellClauseId[];
  lastMove: HanoiMove | null;
}

export interface HanoiResultTuple {
  tA: number[];
  tB: number[];
  tC: number[];
  k: number;
}

export const ROD_NAMES: readonly [RodName, RodName, RodName] = ['tA', 'tB', 'tC'];

function cloneRods(rods: readonly [number[], number[], number[]]): [number[], number[], number[]] {
  return [[...rods[0]], [...rods[1]], [...rods[2]]];
}

export function rodsEqual(
  a: readonly [number[], number[], number[]],
  b: readonly [number[], number[], number[]],
): boolean {
  for (let r = 0; r < 3; r++) {
    if (a[r].length !== b[r].length) return false;
    for (let i = 0; i < a[r].length; i++) {
      if (a[r][i] !== b[r][i]) return false;
    }
  }
  return true;
}

function minThreeDetailed(x: number, y: number, z: number): {
  result: number;
  branchClause: HaskellClauseId;
  patternLabel: string;
} {
  if (y === 0 && z === 0) {
    return { result: x, branchClause: 'minThree_x00', patternLabel: 'minThree x 0 0 = x' };
  }
  if (x === 0 && z === 0) {
    return { result: y, branchClause: 'minThree_0y0', patternLabel: 'minThree 0 y 0 = y' };
  }
  if (x === 0 && y === 0) {
    return { result: z, branchClause: 'minThree_00z', patternLabel: 'minThree 0 0 z = z' };
  }
  if (z === 0) {
    return {
      result: Math.min(x, y),
      branchClause: 'minThree_xy0',
      patternLabel: 'minThree x y 0 = min x y',
    };
  }
  if (y === 0) {
    return {
      result: Math.min(x, z),
      branchClause: 'minThree_x0z',
      patternLabel: 'minThree x 0 z = min x z',
    };
  }
  if (x === 0) {
    return {
      result: Math.min(y, z),
      branchClause: 'minThree_0yz',
      patternLabel: 'minThree 0 y z = min y z',
    };
  }
  return {
    result: Math.min(x, Math.min(y, z)),
    branchClause: 'minThree_xyz',
    patternLabel: 'minThree x y z = min x $ min y z',
  };
}

/**
 * Exact translation of the Haskell helper `minThree :: Int -> Int -> Int -> Int`.
 */
export function minThree(x: number, y: number, z: number): number {
  return minThreeDetailed(x, y, z).result;
}

function checkBaseCaseClause(rods: readonly [number[], number[], number[]]): HaskellClauseId | null {
  const isOnlyZero = (rod: readonly number[]): boolean => rod.length === 1 && rod[0] === 0;
  if (isOnlyZero(rods[0]) && isOnlyZero(rods[2])) {
    return 'towers_base_B';
  }
  if (isOnlyZero(rods[0]) && isOnlyZero(rods[1])) {
    return 'towers_base_C';
  }
  return null;
}

export function createInitialState(n: number): HanoiState {
  if (!Number.isInteger(n) || n < 1 || n > 20) {
    return {
      n,
      rods: [[404], [404], [404]],
      k: 0,
      totalMoves: 0,
      targetRod: 1,
      isError404: true,
      isSolved: false,
      activeClauses: ['hanoi_guard_404'],
      lastMove: null,
    };
  }

  const tA: number[] = [];
  for (let d = 1; d <= n; d++) {
    tA.push(d);
  }
  tA.push(0);

  return {
    n,
    rods: [tA, [0], [0]],
    k: 0,
    totalMoves: 2 ** n - 1,
    targetRod: n % 2 === 1 ? 1 : 2,
    isError404: false,
    isSolved: false,
    activeClauses: n === 2 ? ['hanoi_guard_n2'] : ['hanoi_init_call'],
    lastMove: null,
  };
}

export function stepHaskell(
  state: HanoiState,
  options?: { shortCircuitN2?: boolean },
): HanoiState {
  if (state.isError404 || state.isSolved) {
    return state;
  }

  if (state.k === 0) {
    if (state.n === 2 && options?.shortCircuitN2) {
      return {
        ...state,
        rods: [[0], [0], [1, 2, 0]],
        k: 3,
        isSolved: true,
        activeClauses: ['hanoi_guard_n2'],
        lastMove: {
          disk: 1,
          from: 0,
          to: 2,
          kBefore: 0,
          kAfter: 3,
          opKind: 'init',
          minThree: null,
        },
      };
    }

    const nextRods = cloneRods(state.rods);
    const disk = nextRods[0].shift()!;
    nextRods[1].unshift(disk);
    const baseClause = checkBaseCaseClause(nextRods);
    const activeClauses: HaskellClauseId[] = ['hanoi_init_call'];
    if (baseClause) {
      activeClauses.push(baseClause);
    }

    return {
      ...state,
      rods: nextRods,
      k: 1,
      isSolved: baseClause !== null,
      activeClauses,
      lastMove: {
        disk,
        from: 0,
        to: 1,
        kBefore: 0,
        kAfter: 1,
        opKind: 'init',
        minThree: null,
      },
    };
  }

  const baseBefore = checkBaseCaseClause(state.rods);
  if (baseBefore) {
    return {
      ...state,
      isSolved: true,
      activeClauses: [baseBefore],
    };
  }

  const nextRods = cloneRods(state.rods);
  const a = nextRods[0][0];
  const b = nextRods[1][0];
  const c = nextRods[2][0];
  const kpp = state.k + 1;

  let from: RodIndex;
  let to: RodIndex;
  let opKind: MoveOpKind;
  let minEval: MinThreeEval | null = null;
  const activeClauses: HaskellClauseId[] = [];

  if (state.k % 2 > 0) {
    opKind = 'oddOp';
    activeClauses.push('towers_odd_op');

    if (a === 1) {
      const m = minThreeDetailed(b, c, 0);
      const takeB = m.result === b;
      from = takeB ? 1 : 2;
      to = takeB ? 2 : 1;
      activeClauses.push(takeB ? 'moveTop_bAndC_takeB' : 'moveTop_bAndC_takeC', m.branchClause);
      minEval = {
        x: b,
        y: c,
        z: 0,
        result: m.result,
        branchClause: m.branchClause,
        patternLabel: m.patternLabel,
        helperName: 'bAndC',
        comparison: `secondSmall ${b} ${c} = ${m.result} ${takeB ? '==' : '!='} ${b}`,
      };
    } else if (b === 1) {
      const m = minThreeDetailed(c, a, 0);
      const takeC = m.result === c;
      from = takeC ? 2 : 0;
      to = takeC ? 0 : 2;
      activeClauses.push(takeC ? 'moveTop_aAndC_takeC' : 'moveTop_aAndC_takeA', m.branchClause);
      minEval = {
        x: c,
        y: a,
        z: 0,
        result: m.result,
        branchClause: m.branchClause,
        patternLabel: m.patternLabel,
        helperName: 'aAndC',
        comparison: `secondSmall ${c} ${a} = ${m.result} ${takeC ? '==' : '!='} ${c}`,
      };
    } else {
      const m = minThreeDetailed(a, b, 0);
      const takeA = m.result === a;
      from = takeA ? 0 : 1;
      to = takeA ? 1 : 0;
      activeClauses.push(takeA ? 'moveTop_aAndB_takeA' : 'moveTop_aAndB_takeB', m.branchClause);
      minEval = {
        x: a,
        y: b,
        z: 0,
        result: m.result,
        branchClause: m.branchClause,
        patternLabel: m.patternLabel,
        helperName: 'aAndB',
        comparison: `secondSmall ${a} ${b} = ${m.result} ${takeA ? '==' : '!='} ${a}`,
      };
    }
  } else {
    opKind = 'evenOp';
    if (a === 1) {
      from = 0;
      to = 1;
      activeClauses.push('towers_even_op_a');
    } else if (b === 1) {
      from = 1;
      to = 2;
      activeClauses.push('towers_even_op_b');
    } else {
      from = 2;
      to = 0;
      activeClauses.push('towers_even_op_c');
    }
  }

  const movedDisk = nextRods[from].shift()!;
  nextRods[to].unshift(movedDisk);

  const baseAfter = checkBaseCaseClause(nextRods);
  if (baseAfter) {
    activeClauses.push(baseAfter);
  }

  return {
    ...state,
    rods: nextRods,
    k: kpp,
    isSolved: baseAfter !== null,
    activeClauses,
    lastMove: {
      disk: movedDisk,
      from,
      to,
      kBefore: state.k,
      kAfter: kpp,
      opKind,
      minThree: minEval,
    },
  };
}

function buildCanonicalRodsAtK(n: number, k: number): [number[], number[], number[]] {
  const rods: [number[], number[], number[]] = [[], [], []];
  for (let d = 1; d <= n; d++) {
    const stride = 2 ** (d - 1);
    const movesOfD = Math.floor((Math.floor(k / stride) + 1) / 2);
    const dir = d % 2 === 1 ? 1 : 2;
    const rod = (movesOfD * dir) % 3;
    rods[rod].push(d);
  }
  rods[0].push(0);
  rods[1].push(0);
  rods[2].push(0);
  return rods;
}

/**
 * Computes the exact state at step `targetK` in O(n) time so scrubbing works
 * smoothly up to n = 20 (1,048,575 moves).
 */
export function stateAtStep(n: number, targetK: number): HanoiState {
  if (!Number.isInteger(n) || n < 1 || n > 20) {
    return createInitialState(n);
  }
  const totalMoves = 2 ** n - 1;
  const clampedK = Math.max(0, Math.min(totalMoves, Math.floor(targetK)));
  if (clampedK === 0) {
    return createInitialState(n);
  }

  const kPrev = clampedK - 1;
  const prevRods = buildCanonicalRodsAtK(n, kPrev);
  const prevState: HanoiState = {
    n,
    rods: prevRods,
    k: kPrev,
    totalMoves,
    targetRod: n % 2 === 1 ? 1 : 2,
    isError404: false,
    isSolved: false,
    activeClauses: [],
    lastMove: null,
  };
  return stepHaskell(prevState);
}

/**
 * Exact mirror of `hanoi :: Int -> ([Int],[Int],[Int], Int)`.
 */
export function runHanoi(n: number): HanoiResultTuple {
  if (!Number.isInteger(n) || n < 1 || n > 20) {
    return { tA: [404], tB: [404], tC: [404], k: 0 };
  }
  if (n === 2) {
    return { tA: [], tB: [], tC: [1, 2], k: 3 };
  }
  const finalState = stateAtStep(n, 2 ** n - 1);
  return {
    tA: finalState.rods[0].slice(0, -1),
    tB: finalState.rods[1].slice(0, -1),
    tC: finalState.rods[2].slice(0, -1),
    k: finalState.k,
  };
}

export function diskPositionsFromRods(
  rods: readonly [number[], number[], number[]],
  n: number,
): RodIndex[] {
  const pos = new Array<RodIndex>(n).fill(0);
  for (let r = 0; r < 3; r++) {
    for (const d of rods[r]) {
      if (d >= 1 && d <= n) {
        pos[d - 1] = r as RodIndex;
      }
    }
  }
  return pos;
}

export function canMoveDisk(
  rods: readonly [number[], number[], number[]],
  from: RodIndex,
  to: RodIndex,
): { ok: boolean; disk?: number; reason?: string } {
  if (from === to) {
    return { ok: false, reason: 'Select a different destination rod.' };
  }
  const srcTop = rods[from][0];
  if (srcTop === 0 || srcTop === undefined) {
    return { ok: false, reason: `Rod ${ROD_NAMES[from]} is empty ([0]).` };
  }
  const dstTop = rods[to][0];
  if (dstTop !== 0 && dstTop < srcTop) {
    return {
      ok: false,
      disk: srcTop,
      reason: `Cannot place disk ${srcTop} onto smaller disk ${dstTop}.`,
    };
  }
  return { ok: true, disk: srcTop };
}

export function nextOptimalMove(
  rods: readonly [number[], number[], number[]],
  n: number,
  targetRod: RodIndex,
): { disk: number; from: RodIndex; to: RodIndex } | null {
  if (n < 1 || n > 20) return null;
  const pos = diskPositionsFromRods(rods, n);
  let tgt = targetRod;
  let pending: { disk: number; from: RodIndex; to: RodIndex } | null = null;
  for (let d = n; d >= 1; d--) {
    const cur = pos[d - 1];
    if (cur !== tgt) {
      pending = { disk: d, from: cur, to: tgt };
      tgt = (3 - cur - tgt) as RodIndex;
    }
  }
  return pending;
}

export function remainingOptimalMoves(
  rods: readonly [number[], number[], number[]],
  n: number,
  targetRod: RodIndex,
): number {
  if (n < 1 || n > 20) return 0;
  const pos = diskPositionsFromRods(rods, n);
  let tgt = targetRod;
  let rem = 0;
  for (let d = n; d >= 1; d--) {
    const cur = pos[d - 1];
    if (cur !== tgt) {
      rem += 2 ** (d - 1);
      tgt = (3 - cur - tgt) as RodIndex;
    }
  }
  return rem;
}

export function isOnCanonicalPath(state: HanoiState): {
  onPath: boolean;
  canonicalK: number | null;
} {
  if (state.isError404) {
    return { onPath: false, canonicalK: null };
  }
  const rem = remainingOptimalMoves(state.rods, state.n, state.targetRod);
  const canonicalK = state.totalMoves - rem;
  const expected = buildCanonicalRodsAtK(state.n, canonicalK);
  return {
    onPath: rodsEqual(state.rods, expected),
    canonicalK: rodsEqual(state.rods, expected) ? canonicalK : null,
  };
}

export function applyManualMove(
  state: HanoiState,
  from: RodIndex,
  to: RodIndex,
): HanoiState | null {
  if (state.isError404) return null;
  const check = canMoveDisk(state.rods, from, to);
  if (!check.ok || check.disk === undefined) return null;

  const nextRods = cloneRods(state.rods);
  const movedDisk = nextRods[from].shift()!;
  nextRods[to].unshift(movedDisk);
  const nextK = state.k + 1;
  const baseClause = checkBaseCaseClause(nextRods);
  const activeClauses: HaskellClauseId[] = baseClause ? [baseClause] : [];

  return {
    ...state,
    rods: nextRods,
    k: nextK,
    isSolved: baseClause !== null,
    activeClauses,
    lastMove: {
      disk: movedDisk,
      from,
      to,
      kBefore: state.k,
      kAfter: nextK,
      opKind: 'manual',
      minThree: null,
    },
  };
}

export function formatHaskellTuple(state: HanoiState, showSentinels: boolean): string {
  const fmtRod = (rod: number[]): string => {
    if (state.isError404) {
      return '[404]';
    }
    const items = showSentinels ? rod : rod.slice(0, -1);
    return `[${items.join(',')}]`;
  };
  return `(${fmtRod(state.rods[0])}, ${fmtRod(state.rods[1])}, ${fmtRod(state.rods[2])}, ${state.k})`;
}
