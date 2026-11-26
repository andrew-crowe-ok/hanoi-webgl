export interface MeshData {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array | Uint32Array;
}

interface LathePoint {
  r: number;
  y: number;
  nr: number;
  ny: number;
}

function buildLatheFromProfilePoints(
  points: readonly LathePoint[],
  segments: number,
): MeshData {
  const ringCount = points.length;
  const cols = segments + 1;
  const vertCount = ringCount * cols;

  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);

  for (let j = 0; j < ringCount; j++) {
    const p = points[j];
    const vCoord = j / Math.max(1, ringCount - 1);
    for (let i = 0; i <= segments; i++) {
      const uCoord = i / segments;
      const theta = uCoord * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const idx = j * cols + i;
      positions[idx * 3] = p.r * cosT;
      positions[idx * 3 + 1] = p.y;
      positions[idx * 3 + 2] = p.r * sinT;

      const nLen = Math.hypot(p.nr, p.ny) || 1;
      const nr = p.nr / nLen;
      const ny = p.ny / nLen;
      normals[idx * 3] = nr * cosT;
      normals[idx * 3 + 1] = ny;
      normals[idx * 3 + 2] = nr * sinT;

      uvs[idx * 2] = uCoord;
      uvs[idx * 2 + 1] = vCoord;
    }
  }

  const triCount = (ringCount - 1) * segments * 2;
  const indexCount = triCount * 3;
  const indices = vertCount > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount);

  let k = 0;
  for (let j = 0; j < ringCount - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * cols + i;
      const b = j * cols + i + 1;
      const c = (j + 1) * cols + i;
      const d = (j + 1) * cols + i + 1;
      indices[k++] = a;
      indices[k++] = c;
      indices[k++] = b;
      indices[k++] = c;
      indices[k++] = d;
      indices[k++] = b;
    }
  }

  return { positions, normals, uvs, indices };
}

function appendBevelArc(
  pts: LathePoint[],
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  steps: number,
): void {
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const ang = startAngle + (endAngle - startAngle) * t;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    pts.push({
      r: cx + radius * cosA,
      y: cy + radius * sinA,
      nr: cosA,
      ny: sinA,
    });
  }
}

/**
 * Builds a turned ceramic/wooden hollow Tower of Hanoi disk with rounded corners
 * and fixed inner bore so every disk slides snugly over the brass peg.
 */
export function buildDiskMesh(
  innerRadius: number,
  outerRadius: number,
  height: number,
  bevel: number,
  segments = 64,
): MeshData {
  const b = Math.min(bevel, height * 0.42, (outerRadius - innerRadius) * 0.35);
  const pts: LathePoint[] = [];

  // Bottom flat ring (r: inner + b -> outer - b, normal down)
  pts.push({ r: innerRadius + b, y: 0, nr: 0, ny: -1 });
  pts.push({ r: outerRadius - b, y: 0, nr: 0, ny: -1 });

  // Outer-bottom bevel (-pi/2 -> 0)
  appendBevelArc(pts, outerRadius - b, b, b, -Math.PI / 2, 0, 4);

  // Outer wall (0 -> h)
  pts.push({ r: outerRadius, y: b, nr: 1, ny: 0 });
  pts.push({ r: outerRadius, y: height - b, nr: 1, ny: 0 });

  // Outer-top bevel (0 -> pi/2)
  appendBevelArc(pts, outerRadius - b, height - b, b, 0, Math.PI / 2, 4);

  // Top flat ring
  pts.push({ r: outerRadius - b, y: height, nr: 0, ny: 1 });
  pts.push({ r: innerRadius + b, y: height, nr: 0, ny: 1 });

  // Inner-top bevel (pi/2 -> pi)
  appendBevelArc(pts, innerRadius + b, height - b, b, Math.PI / 2, Math.PI, 4);

  // Inner bore wall (downward from h - b to b)
  pts.push({ r: innerRadius, y: height - b, nr: -1, ny: 0 });
  pts.push({ r: innerRadius, y: b, nr: -1, ny: 0 });

  // Inner-bottom bevel (pi -> 3pi/2)
  appendBevelArc(pts, innerRadius + b, b, b, Math.PI, 1.5 * Math.PI, 4);

  return buildLatheFromProfilePoints(pts, segments);
}

/**
 * Builds a lathe-turned brushed brass peg with a flared base collar and acorn finial.
 */
export function buildBrassPegMesh(pegRadius: number, height: number, segments = 40): MeshData {
  const collarR = pegRadius * 1.95;
  const collarH = 0.065;
  const shaftTop = Math.max(collarH + 0.25, height - pegRadius * 1.2);
  const pts: LathePoint[] = [];

  // Base cap (closed at center)
  pts.push({ r: 0, y: 0, nr: 0, ny: -1 });
  pts.push({ r: collarR - 0.015, y: 0, nr: 0, ny: -1 });

  // Flared collar rim
  appendBevelArc(pts, collarR - 0.015, 0.018, 0.018, -Math.PI / 2, Math.PI * 0.2, 3);
  pts.push({ r: pegRadius * 1.18, y: collarH, nr: 0.45, ny: 0.89 });
  pts.push({ r: pegRadius, y: collarH + 0.03, nr: 1, ny: 0 });

  // Main peg shaft
  pts.push({ r: pegRadius, y: shaftTop, nr: 1, ny: 0 });

  // Subtle neck ring + domed finial
  const finialCenterY = shaftTop;
  const finialH = height - shaftTop;
  const steps = 8;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const ang = t * (Math.PI / 2);
    const r = Math.max(0, pegRadius * Math.cos(ang));
    const y = finialCenterY + finialH * Math.sin(ang);
    const nr = Math.cos(ang) * finialH;
    const ny = Math.sin(ang) * pegRadius;
    pts.push({ r, y, nr, ny });
  }

  return buildLatheFromProfilePoints(pts, segments);
}

/**
 * Builds the [0] sentinel brass plinth ring seated around each rod base.
 */
export function buildSentinelPlinthMesh(
  innerR: number,
  outerR: number,
  height: number,
  segments = 48,
): MeshData {
  const b = Math.min(0.014, height * 0.45);
  const pts: LathePoint[] = [
    { r: innerR, y: 0, nr: 0, ny: -1 },
    { r: outerR, y: 0, nr: 0, ny: -1 },
    { r: outerR, y: 0, nr: 1, ny: 0 },
    { r: outerR - b, y: height, nr: 0.7, ny: 0.7 },
    { r: outerR - b, y: height, nr: 0, ny: 1 },
    { r: innerR + b, y: height, nr: 0, ny: 1 },
    { r: innerR, y: 0, nr: -1, ny: 0 },
  ];
  return buildLatheFromProfilePoints(pts, segments);
}

/**
 * Builds a chamfered rounded-rectangle block (used for both the walnut board
 * and the terracotta 404 monoliths).
 */
export function buildRoundedBoxMesh(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevel: number,
  cornerSegs = 8,
): MeshData {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const r = Math.min(cornerRadius, hw * 0.85, hd * 0.85);
  const b = Math.min(bevel, r * 0.6, height * 0.35);

  // Perimeter samples in XZ: CCW looking from +Y (angle 0 at +X -> +Z)
  const perimeter: Array<{ x: number; z: number; nx: number; nz: number }> = [];
  const corners: Array<{ cx: number; cz: number; startA: number }> = [
    { cx: hw - r, cz: hd - r, startA: 0 },
    { cx: -(hw - r), cz: hd - r, startA: Math.PI * 0.5 },
    { cx: -(hw - r), cz: -(hd - r), startA: Math.PI },
    { cx: hw - r, cz: -(hd - r), startA: Math.PI * 1.5 },
  ];

  for (const corner of corners) {
    for (let s = 0; s <= cornerSegs; s++) {
      const a = corner.startA + (Math.PI * 0.5 * s) / cornerSegs;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      perimeter.push({
        x: corner.cx + (r - b) * nx,
        z: corner.cz + (r - b) * nz,
        nx,
        nz,
      });
    }
  }
  // Close perimeter loop cleanly
  perimeter.push({ ...perimeter[0] });

  // Vertical profile rings (inset scale relative to perimeter normal + y + normal blend)
  const rings: Array<{ offset: number; y: number; nh: number; ny: number }> = [
    { offset: -(hw + hd), y: 0, nh: 0, ny: -1 }, // collapsed center-bottom point (computed per vertex)
    { offset: 0, y: 0, nh: 0, ny: -1 },
    { offset: b * 0.707, y: b * 0.293, nh: 0.707, ny: -0.707 },
    { offset: b, y: b, nh: 1, ny: 0 },
    { offset: b, y: height - b, nh: 1, ny: 0 },
    { offset: b * 0.707, y: height - b * 0.293, nh: 0.707, ny: 0.707 },
    { offset: 0, y: height, nh: 0, ny: 1 },
    { offset: -(hw + hd), y: height, nh: 0, ny: 1 }, // center-top cap
  ];

  const cols = perimeter.length;
  const rowCount = rings.length;
  const vertCount = cols * rowCount;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);

  for (let row = 0; row < rowCount; row++) {
    const ring = rings[row];
    const isCapCenter = row === 0 || row === rowCount - 1;
    for (let col = 0; col < cols; col++) {
      const p = perimeter[col];
      const idx = row * cols + col;
      const px = isCapCenter ? 0 : p.x + ring.offset * p.nx;
      const pz = isCapCenter ? 0 : p.z + ring.offset * p.nz;

      positions[idx * 3] = px;
      positions[idx * 3 + 1] = ring.y;
      positions[idx * 3 + 2] = pz;

      normals[idx * 3] = ring.nh * p.nx;
      normals[idx * 3 + 1] = ring.ny;
      normals[idx * 3 + 2] = ring.nh * p.nz;

      uvs[idx * 2] = col / (cols - 1);
      uvs[idx * 2 + 1] = row / (rowCount - 1);
    }
  }

  const triCount = (rowCount - 1) * (cols - 1) * 2;
  const indices = new Uint16Array(triCount * 3);
  let k = 0;
  for (let row = 0; row < rowCount - 1; row++) {
    for (let col = 0; col < cols - 1; col++) {
      const a = row * cols + col;
      const bIdx = row * cols + col + 1;
      const c = (row + 1) * cols + col;
      const d = (row + 1) * cols + col + 1;
      indices[k++] = a;
      indices[k++] = c;
      indices[k++] = bIdx;
      indices[k++] = c;
      indices[k++] = d;
      indices[k++] = bIdx;
    }
  }

  return { positions, normals, uvs, indices };
}

export function buildTabletopMesh(size = 44): MeshData {
  const h = size * 0.5;
  const positions = new Float32Array([
    -h, 0, -h,
    -h, 0, h,
    h, 0, h,
    h, 0, -h,
  ]);
  const normals = new Float32Array([
    0, 1, 0,
    0, 1, 0,
    0, 1, 0,
    0, 1, 0,
  ]);
  const uvs = new Float32Array([
    0, 0,
    0, 1,
    1, 1,
    1, 0,
  ]);
  const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);
  return { positions, normals, uvs, indices };
}

export function buildSphereMesh(radius = 1, latSegs = 12, lonSegs = 18): MeshData {
  const cols = lonSegs + 1;
  const rows = latSegs + 1;
  const vertCount = cols * rows;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);

  for (let lat = 0; lat <= latSegs; lat++) {
    const v = lat / latSegs;
    const phi = v * Math.PI;
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    for (let lon = 0; lon <= lonSegs; lon++) {
      const u = lon / lonSegs;
      const theta = u * Math.PI * 2;
      const nx = sinP * Math.cos(theta);
      const ny = cosP;
      const nz = sinP * Math.sin(theta);
      const idx = lat * cols + lon;
      positions[idx * 3] = radius * nx;
      positions[idx * 3 + 1] = radius * ny;
      positions[idx * 3 + 2] = radius * nz;
      normals[idx * 3] = nx;
      normals[idx * 3 + 1] = ny;
      normals[idx * 3 + 2] = nz;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  const indices = new Uint16Array(latSegs * lonSegs * 6);
  let k = 0;
  for (let lat = 0; lat < latSegs; lat++) {
    for (let lon = 0; lon < lonSegs; lon++) {
      const a = lat * cols + lon;
      const b = a + 1;
      const c = (lat + 1) * cols + lon;
      const d = c + 1;
      indices[k++] = a;
      indices[k++] = b;
      indices[k++] = c;
      indices[k++] = b;
      indices[k++] = d;
      indices[k++] = c;
    }
  }
  return { positions, normals, uvs, indices };
}

export function buildRingMesh(innerR: number, outerR: number, segments = 48): MeshData {
  const cols = segments + 1;
  const positions = new Float32Array(cols * 2 * 3);
  const normals = new Float32Array(cols * 2 * 3);
  const uvs = new Float32Array(cols * 2 * 2);

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const theta = u * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const i0 = i;
    const i1 = cols + i;
    positions[i0 * 3] = innerR * cosT;
    positions[i0 * 3 + 1] = 0;
    positions[i0 * 3 + 2] = innerR * sinT;

    positions[i1 * 3] = outerR * cosT;
    positions[i1 * 3 + 1] = 0;
    positions[i1 * 3 + 2] = outerR * sinT;

    normals[i0 * 3 + 1] = 1;
    normals[i1 * 3 + 1] = 1;

    uvs[i0 * 2] = u;
    uvs[i0 * 2 + 1] = 0;
    uvs[i1 * 2] = u;
    uvs[i1 * 2 + 1] = 1;
  }

  const indices = new Uint16Array(segments * 6);
  let k = 0;
  for (let i = 0; i < segments; i++) {
    const a = i;
    const b = i + 1;
    const c = cols + i;
    const d = cols + i + 1;
    indices[k++] = a;
    indices[k++] = c;
    indices[k++] = b;
    indices[k++] = c;
    indices[k++] = d;
    indices[k++] = b;
  }
  return { positions, normals, uvs, indices };
}
