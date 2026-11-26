# Towers of Hanoi — Haskell × WebGL2

An interactive 3D WebGL2 + custom GLSL studio built around the iterative-parity Haskell Tower of Hanoi algorithm in [`haskell/Hanoi.hs`](haskell/Hanoi.hs).

Live demo: https://andrew-crowe-ok.github.io/hanoi-webgl/

## Highlights

- **Exact Haskell Execution Parity**
  - Mirrors `hanoi`, `towers`, `moveTop`, and `minThree` clause-for-clause, including the `[0]` list sentinel tails, `(k \`mod\` 2) > 0` parity branching (`evenOp` vs `oddOp`), `n == 2` guard shortcut, and `([404],[404],[404], 0)` bounds guard (`n < 1 || n > 20`).
  - $O(n)$ closed-form state lookup (`stateAtStep`) enables instant scrubbing up to `n = 20` (`1,048,575` recursive calls).
- **Three Modes**
  1. **Inspect** — Step, play, fast-forward, or scrub while watching the exact Haskell lines, `(tA, tB, tC, k)` tuple, and `minThree` comparison update live.
  2. **Play** — Click rods or press `A`/`B`/`C` (`1`/`2`/`3`) to move disks manually, with Undo (`Z`), Haskell Hint (`H`), `On Haskell Path` tracking, and arbitrary-state Auto-Solve back to the Haskell target rod (`tB` for odd `n`, `tC` for even `n`).
  3. **Atelier** — Explores the 3D Sierpiński–Hanoi state-space graph ($H_3^n$) with luminous move ribbons (`evenOp` gold, `oddOp` terracotta, `manual` sage), tabletop ripples, **Board + Fractal** / **Pure Sculpture** view modes, and **Sunlit Studio** / **Evening Atelier** lighting.
- **Zero 3D Runtime Dependencies**
  - Pure WebGL2 + GLSL ES 3.00: custom lathe-turned ceramic/wood disks, brushed brass pegs, 2048×2048 PCF soft shadows, procedural walnut grain, travertine tabletop ripples, and instanced state nodes.

## Commands

```bash
npm install
npm run dev       # Start Vite dev server on http://localhost:5173
npm run verify    # Run GHC vs TypeScript mathematical parity suite
npm run build     # Type-check with tsc and build production bundle
```
