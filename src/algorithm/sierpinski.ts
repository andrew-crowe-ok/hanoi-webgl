import { diskPositionsFromRods, type RodIndex } from './hanoiHaskell';

export interface SierpinskiLayout {
  scale: number;
  yBase: number;
  liftStrength: number;
  centerZ: number;
}

export interface HanoiGraphGeometry {
  linePositions: Float32Array;
  nodePositions: Float32Array;
  nodeCount: number;
  edgeCount: number;
  graphDepth: number;
}

const SQRT3 = Math.sqrt(3);

// Equilateral corners in XZ plane:
// v0 (tA) at back-left, v1 (tB) at apex-front/top, v2 (tC) at back-right
// Chosen so left-to-right roughly corresponds to tA -> tB/apex -> tC visually.
const UNIT_CORNERS: readonly [number, number][] = [
  [-0.5, 0.28867513],
  [0.0, -0.57735027],
  [0.5, 0.28867513],
];

export function getSierpinskiCorner(rod: RodIndex, layout: SierpinskiLayout): [number, number, number] {
  const c = UNIT_CORNERS[rod];
  return [c[0] * layout.scale, layout.yBase, c[1] * layout.scale + layout.centerZ];
}

export function positionsToSierpinskiPoint(
  positions: readonly RodIndex[],
  layout: SierpinskiLayout,
): [number, number, number] {
  const n = positions.length;
  if (n === 0) {
    return [0, layout.yBase, layout.centerZ];
  }

  let sx = 0;
  let sz = 0;
  let weightSum = 0;
  let dispersion = 0;
  const largestRod = positions[n - 1];

  for (let i = 0; i < n; i++) {
    const rod = positions[i];
    const w = 2 ** i; // disk d = i + 1 has weight 2^(d - 1)
    const c = UNIT_CORNERS[rod];
    sx += w * c[0];
    sz += w * c[1];
    weightSum += w;
    if (rod !== largestRod) {
      dispersion += w;
    }
  }

  const x = (sx / weightSum) * layout.scale;
  const z = (sz / weightSum) * layout.scale + layout.centerZ;

  // Lift increases gently near the center of the triangle (balanced transitions)
  // while keeping pure corner states [tA], [tB], [tC] cleanly grounded at yBase.
  const normDispersion = dispersion / weightSum;
  const radialFromCenter = Math.hypot(sx / weightSum, sz / weightSum);
  const pyramidDome = Math.max(0, 1 - radialFromCenter * SQRT3);
  const y = layout.yBase + layout.liftStrength * (0.62 * normDispersion + 0.38 * pyramidDome);
  return [x, y, z];
}

export function stateToSierpinskiPos(
  rods: readonly [number[], number[], number[]],
  n: number,
  layout: SierpinskiLayout,
  isError404 = false,
): [number, number, number] {
  if (isError404 || n < 1 || n > 20) {
    return [0, layout.yBase + layout.liftStrength * 0.45, layout.centerZ];
  }
  const positions = diskPositionsFromRods(rods, n);
  return positionsToSierpinskiPoint(positions, layout);
}

/**
 * Generates the exact Hanoi graph H_3^d (for d = min(n, 6)) in 3D coordinates.
 * Vertices: 3^d states; Edges: (3 * (3^d - 1)) / 2 legal single-disk moves.
 */
export function buildHanoiGraphGeometry(n: number, layout: SierpinskiLayout): HanoiGraphGeometry {
  const graphDepth = Math.max(1, Math.min(6, Number.isInteger(n) && n >= 1 ? n : 4));
  const nodeCount = 3 ** graphDepth;
  const edgeCount = (3 * (nodeCount - 1)) / 2;

  const nodePositions = new Float32Array(nodeCount * 3);
  const linePositions = new Float32Array(edgeCount * 6);

  const digits = new Array<RodIndex>(graphDepth).fill(0);
  for (let idx = 0; idx < nodeCount; idx++) {
    let rem = idx;
    for (let d = 0; d < graphDepth; d++) {
      digits[d] = (rem % 3) as RodIndex;
      rem = Math.floor(rem / 3);
    }
    const [x, y, z] = positionsToSierpinskiPoint(digits, layout);
    nodePositions[idx * 3] = x;
    nodePositions[idx * 3 + 1] = y;
    nodePositions[idx * 3 + 2] = z;
  }

  let lineCursor = 0;
  const pow3 = new Array<number>(graphDepth + 1).fill(1);
  for (let i = 1; i <= graphDepth; i++) {
    pow3[i] = pow3[i - 1] * 3;
  }

  for (let idx = 0; idx < nodeCount; idx++) {
    // Decode disks 1..graphDepth; a disk d is free to move to rod r != digits[d-1]
    // iff no smaller disk 1..d-1 sits on digits[d-1] or on r.
    let rem = idx;
    const occupied: [boolean, boolean, boolean] = [false, false, false];
    for (let d = 0; d < graphDepth; d++) {
      const rod = (rem % 3) as RodIndex;
      rem = Math.floor(rem / 3);
      if (!occupied[rod]) {
        for (let target = 0; target < 3; target++) {
          if (target !== rod && !occupied[target] && target > rod) {
            const neighborIdx = idx + (target - rod) * pow3[d];
            linePositions[lineCursor++] = nodePositions[idx * 3];
            linePositions[lineCursor++] = nodePositions[idx * 3 + 1];
            linePositions[lineCursor++] = nodePositions[idx * 3 + 2];
            linePositions[lineCursor++] = nodePositions[neighborIdx * 3];
            linePositions[lineCursor++] = nodePositions[neighborIdx * 3 + 1];
            linePositions[lineCursor++] = nodePositions[neighborIdx * 3 + 2];
          }
        }
      }
      occupied[rod] = true;
    }
  }

  return {
    linePositions: linePositions.subarray(0, lineCursor),
    nodePositions,
    nodeCount,
    edgeCount: lineCursor / 6,
    graphDepth,
  };
}
