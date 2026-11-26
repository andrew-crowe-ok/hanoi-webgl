import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  applyManualMove,
  createInitialState,
  nextOptimalMove,
  remainingOptimalMoves,
  rodsEqual,
  runHanoi,
  stateAtStep,
  stepHaskell,
} from '../src/algorithm/hanoiHaskell.ts';

function parseHaskellList(str) {
  const inner = str.trim().slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(',').map((s) => Number.parseInt(s.trim(), 10));
}

console.log('1) Checking runghc output parity against TypeScript runHanoi(n)...');
const ghcOut = execFileSync('runghc', ['-ihaskell', 'haskell/VerifyMain.hs'], {
  encoding: 'utf8',
});
const rows = ghcOut
  .trim()
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean);

assert(rows.length >= 18, `Expected >= 18 GHC rows, got ${rows.length}`);

for (const row of rows) {
  const [nStr, aStr, bStr, cStr, kStr] = row.split('|');
  const n = Number.parseInt(nStr, 10);
  const expected = {
    tA: parseHaskellList(aStr),
    tB: parseHaskellList(bStr),
    tC: parseHaskellList(cStr),
    k: Number.parseInt(kStr, 10),
  };
  const actual = runHanoi(n);
  assert.deepEqual(actual, expected, `GHC mismatch at n=${n}`);
}
console.log(`   PASS (${rows.length} GHC test cases matched exactly)`);

console.log('2) Checking step-by-step stepHaskell vs O(n) stateAtStep for n = 1..12...');
for (let n = 1; n <= 12; n++) {
  let s = createInitialState(n);
  const total = 2 ** n - 1;
  assert.equal(s.totalMoves, total);
  for (let step = 0; step <= total; step++) {
    const fast = stateAtStep(n, step);
    assert.equal(fast.k, s.k, `k mismatch at n=${n}, step=${step}`);
    assert.equal(fast.isSolved, s.isSolved, `isSolved mismatch at n=${n}, step=${step}`);
    assert(
      rodsEqual(fast.rods, s.rods),
      `Rods mismatch at n=${n}, step=${step}: fast=${JSON.stringify(fast.rods)} vs step=${JSON.stringify(s.rods)}`,
    );
    if (step > 0) {
      assert.deepEqual(fast.lastMove, s.lastMove, `lastMove mismatch at n=${n}, step=${step}`);
      assert.deepEqual(
        fast.activeClauses,
        s.activeClauses,
        `activeClauses mismatch at n=${n}, step=${step}`,
      );
    }
    if (step < total) {
      s = stepHaskell(s);
    }
  }
}
console.log('   PASS (All 8,179 states across n = 1..12 matched 100%)');

console.log('3) Checking nextOptimalMove & remainingOptimalMoves (canonical + random states)...');
for (let n = 1; n <= 10; n++) {
  let s = createInitialState(n);
  const total = 2 ** n - 1;
  for (let step = 0; step < total; step++) {
    const opt = nextOptimalMove(s.rods, n, s.targetRod);
    const rem = remainingOptimalMoves(s.rods, n, s.targetRod);
    assert.equal(rem, total - step, `Remaining count mismatch at n=${n}, step=${step}`);
    const next = stepHaskell(s);
    assert(opt !== null && next.lastMove !== null);
    assert.equal(opt.disk, next.lastMove.disk);
    assert.equal(opt.from, next.lastMove.from);
    assert.equal(opt.to, next.lastMove.to);
    s = next;
  }
  assert.equal(nextOptimalMove(s.rods, n, s.targetRod), null);
  assert.equal(remainingOptimalMoves(s.rods, n, s.targetRod), 0);
}

// Deterministic pseudo-random generator for reproducible random valid states
let seed = 0x12345678;
function randInt(mod) {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed % mod;
}

for (let trial = 0; trial < 50; trial++) {
  const n = 3 + (trial % 6);
  const rods = [[], [], []];
  for (let d = 1; d <= n; d++) {
    rods[randInt(3)].push(d);
  }
  rods[0].push(0);
  rods[1].push(0);
  rods[2].push(0);
  let state = {
    ...createInitialState(n),
    rods,
    k: 0,
    isSolved: false,
  };
  const expectedRem = remainingOptimalMoves(state.rods, n, state.targetRod);
  let stepsTaken = 0;
  while (true) {
    const mv = nextOptimalMove(state.rods, n, state.targetRod);
    if (!mv) break;
    const next = applyManualMove(state, mv.from, mv.to);
    assert(next !== null, `Illegal optimal move suggested: ${JSON.stringify(mv)}`);
    assert.equal(next.lastMove?.disk, mv.disk);
    state = next;
    stepsTaken++;
    assert(stepsTaken <= 2 ** n, 'Exceeded maximum possible moves during recovery');
  }
  assert.equal(stepsTaken, expectedRem);
  assert(state.isSolved, `Random state trial ${trial} did not finish solved on target rod`);
}
console.log('   PASS (Canonical optimal parity & 50 arbitrary state recoveries passed)');

console.log('4) Checking n = 20 performance and final state...');
const t0 = performance.now();
const state20 = stateAtStep(20, 1048575);
const elapsed = performance.now() - t0;
const tuple20 = runHanoi(20);
assert.equal(state20.k, 1048575);
assert.equal(state20.isSolved, true);
assert.equal(tuple20.tA.length, 0);
assert.equal(tuple20.tB.length, 0);
assert.equal(tuple20.tC.length, 20);
assert.equal(tuple20.k, 1048575);
assert(elapsed < 50, `Expected fast O(n) computation, took ${elapsed.toFixed(2)}ms`);
console.log(`   PASS (n=20 k=1,048,575 computed in ${elapsed.toFixed(3)} ms)`);
console.log('ALL HASKELL PARITY VERIFICATION CHECKS PASSED!');
