import {
  canMoveDisk,
  type HanoiMove,
  type HanoiState,
  type MoveOpKind,
  type RodIndex,
} from '../algorithm/hanoiHaskell';
import {
  buildHanoiGraphGeometry,
  stateToSierpinskiPos,
  type SierpinskiLayout,
} from '../algorithm/sierpinski';
import { CAMERA_PRESETS, OrbitCamera } from './camera';
import {
  buildBrassPegMesh,
  buildDiskMesh,
  buildRingMesh,
  buildRoundedBoxMesh,
  buildSentinelPlinthMesh,
  buildSphereMesh,
  buildTabletopMesh,
  type MeshData,
} from './geometry';
import {
  clamp,
  easeInOutCubic,
  easeOutCubic,
  mat4Compose,
  mat4LookAt,
  mat4Multiply,
  mat4NormalMat3,
  mat4Ortho,
  rayCylinderIntersect,
  unprojectRay,
  type Mat4,
  type Vec3,
} from './math';
import {
  CRAFT_FS,
  CRAFT_VS,
  INSTANCED_FS,
  INSTANCED_VS,
  LINE_FS,
  LINE_VS,
  RIBBON_FS,
  RIBBON_VS,
  RING_FS,
  RING_VS,
  SHADOW_FS,
  SHADOW_VS,
} from './shaders';

export type AppMode = 'inspect' | 'play' | 'atelier';
export type StudioTheme = 'sunlit' | 'evening';

export interface RendererViewOptions {
  mode: AppMode;
  theme: StudioTheme;
  showFractal: boolean;
  pureSculpture: boolean;
  trailLimit: number;
  selectedRod: RodIndex | null;
  hoveredRod: RodIndex | null;
  hintMove: { disk: number; from: RodIndex; to: RodIndex } | null;
}

interface GpuMesh {
  vao: WebGLVertexArrayObject;
  vboPos: WebGLBuffer;
  vboNorm: WebGLBuffer;
  vboUv: WebGLBuffer;
  ebo: WebGLBuffer;
  indexCount: number;
  indexType: number;
}

interface FlightAnimation {
  disk: number;
  from: RodIndex;
  to: RodIndex;
  fromSlot: number;
  toSlot: number;
  startTime: number;
  duration: number;
  opKind: MoveOpKind;
  onLand?: () => void;
}

interface TrailSegment {
  fromRods: [number[], number[], number[]];
  toRods: [number[], number[], number[]];
  n: number;
  opKind: MoveOpKind;
}

export interface DebugSnapshot {
  webglOk: boolean;
  mode: AppMode;
  theme: StudioTheme;
  n: number;
  k: number;
  totalMoves: number;
  isError404: boolean;
  isSolved: boolean;
  showFractal: boolean;
  pureSculpture: boolean;
  trailCount: number;
  fps: number;
}

const ROD_SPACING = 2.85;
const ROD_XS: readonly [number, number, number] = [-ROD_SPACING, 0, ROD_SPACING];
const BASE_WIDTH = 8.9;
const BASE_HEIGHT = 0.34;
const BASE_DEPTH = 3.2;
const PEG_RADIUS = 0.115;
const DISK_INNER_RADIUS = 0.148;
const SHADOW_SIZE = 2048;

function srgbToLinear(hex: string): Vec3 {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return [r ** 2.2, g ** 2.2, b ** 2.2];
}

const PALETTE_SWATCHES: readonly Vec3[] = [
  srgbToLinear('#c85a38'), // terracotta
  srgbToLinear('#d97f4c'), // persimmon clay
  srgbToLinear('#c6a477'), // sandstone
  srgbToLinear('#7c9574'), // sage ceramic
  srgbToLinear('#4b797d'), // kiln slate-teal
  srgbToLinear('#6a4a3a'), // roasted umber
];
const DISK1_COLOR: Vec3 = srgbToLinear('#e2a23b'); // burnished honey-gold for cyclic disk 1

function opKindToColor(opKind: MoveOpKind): [number, number, number] {
  if (opKind === 'oddOp') return [0.91, 0.42, 0.25]; // terracotta
  if (opKind === 'manual') return [0.38, 0.72, 0.56]; // sage
  if (opKind === 'init') return [0.98, 0.85, 0.54]; // ivory-gold
  return [0.95, 0.71, 0.25]; // evenOp warm gold
}

function opKindToParityFloat(opKind: MoveOpKind): number {
  if (opKind === 'oddOp') return 1.0;
  if (opKind === 'manual') return 2.0;
  return 0.0;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader handle.');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed:\n${info}`);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create WebGL program.');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) ?? 'Unknown link error';
    gl.deleteProgram(prog);
    throw new Error(`Program link failed:\n${info}`);
  }
  return prog;
}

function createGpuMesh(gl: WebGL2RenderingContext, data: MeshData): GpuMesh {
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);

  const vboPos = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, vboPos);
  gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  const vboNorm = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, vboNorm);
  gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

  const vboUv = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, vboUv);
  gl.bufferData(gl.ARRAY_BUFFER, data.uvs, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);

  const ebo = gl.createBuffer()!;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);

  gl.bindVertexArray(null);

  return {
    vao,
    vboPos,
    vboNorm,
    vboUv,
    ebo,
    indexCount: data.indices.length,
    indexType: data.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
  };
}

function disposeGpuMesh(gl: WebGL2RenderingContext, mesh: GpuMesh): void {
  gl.deleteVertexArray(mesh.vao);
  gl.deleteBuffer(mesh.vboPos);
  gl.deleteBuffer(mesh.vboNorm);
  gl.deleteBuffer(mesh.vboUv);
  gl.deleteBuffer(mesh.ebo);
}

export class HanoiWebGLRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  readonly camera: OrbitCamera;

  private shadowProgram: WebGLProgram;
  private craftProgram: WebGLProgram;
  private lineProgram: WebGLProgram;
  private ribbonProgram: WebGLProgram;
  private instancedProgram: WebGLProgram;
  private ringProgram: WebGLProgram;

  private shadowLocs: {
    uLightViewProj: WebGLUniformLocation | null;
    uModel: WebGLUniformLocation | null;
  };
  private craftLocs: Record<string, WebGLUniformLocation | null>;
  private lineLocs: Record<string, WebGLUniformLocation | null>;
  private ribbonLocs: Record<string, WebGLUniformLocation | null>;
  private instLocs: Record<string, WebGLUniformLocation | null>;
  private ringLocs: Record<string, WebGLUniformLocation | null>;

  private shadowFbo: WebGLFramebuffer;
  private shadowTex: WebGLTexture;
  private readonly lightViewProj: Mat4 = new Float32Array(16);

  private tabletopMesh: GpuMesh;
  private woodenBaseMesh: GpuMesh;
  private plinthMesh: GpuMesh;
  private errorBlockMesh: GpuMesh;
  private ringMesh: GpuMesh;
  private pegMesh: GpuMesh | null = null;
  private diskMeshes: GpuMesh[] = [];
  private diskColors: Vec3[] = [];

  // Sierpinski lattice + instanced nodes + dynamic ribbon buffer
  private graphLineVao: WebGLVertexArrayObject;
  private graphLineVbo: WebGLBuffer;
  private graphEdgeVertCount = 0;

  private instSphereMesh: GpuMesh;
  private instPosBuffer: WebGLBuffer;
  private instColBuffer: WebGLBuffer;
  private instCount = 0;
  private graphDepth = 4;

  private ribbonVao: WebGLVertexArrayObject;
  private ribbonVbo: WebGLBuffer;
  private ribbonCapacityFloats = 0;

  private currentN = 0;
  private diskHeight = 0.28;
  private pegHeight = 2.4;

  private ripples = new Float32Array(16); // 4 * vec4(x, z, startTime, parityType)
  private rippleCursor = 0;

  private activeFlight: FlightAnimation | null = null;
  private trailSegments: TrailSegment[] = [];
  private currentState: HanoiState;
  private viewOptions: RendererViewOptions = {
    mode: 'inspect',
    theme: 'sunlit',
    showFractal: false,
    pureSculpture: false,
    trailLimit: 480,
    selectedRod: null,
    hoveredRod: null,
    hintMove: null,
  };

  private themeMix = 0.0;
  private sculptureMix = 0.0;
  private boardLiftMix = 0.0;
  private timeSec = 0;
  private lastLayoutKey = '';
  private width = 1;
  private height = 1;
  private fpsAvg = 60;

  private readonly tmpModel: Mat4 = new Float32Array(16);
  private readonly tmpNormMat = new Float32Array(9);

  constructor(canvas: HTMLCanvasElement, initialState: HanoiState) {
    this.canvas = canvas;
    this.currentState = initialState;

    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      throw new Error('WebGL2 is not supported in this browser.');
    }
    this.gl = gl;
    this.camera = new OrbitCamera(CAMERA_PRESETS.inspect);

    this.shadowProgram = createProgram(gl, SHADOW_VS, SHADOW_FS);
    this.craftProgram = createProgram(gl, CRAFT_VS, CRAFT_FS);
    this.lineProgram = createProgram(gl, LINE_VS, LINE_FS);
    this.ribbonProgram = createProgram(gl, RIBBON_VS, RIBBON_FS);
    this.instancedProgram = createProgram(gl, INSTANCED_VS, INSTANCED_FS);
    this.ringProgram = createProgram(gl, RING_VS, RING_FS);

    this.shadowLocs = {
      uLightViewProj: gl.getUniformLocation(this.shadowProgram, 'uLightViewProj'),
      uModel: gl.getUniformLocation(this.shadowProgram, 'uModel'),
    };
    this.craftLocs = {
      uViewProj: gl.getUniformLocation(this.craftProgram, 'uViewProj'),
      uModel: gl.getUniformLocation(this.craftProgram, 'uModel'),
      uNormalMat: gl.getUniformLocation(this.craftProgram, 'uNormalMat'),
      uLightViewProj: gl.getUniformLocation(this.craftProgram, 'uLightViewProj'),
      uCameraPos: gl.getUniformLocation(this.craftProgram, 'uCameraPos'),
      uBaseColor: gl.getUniformLocation(this.craftProgram, 'uBaseColor'),
      uRoughness: gl.getUniformLocation(this.craftProgram, 'uRoughness'),
      uMetallic: gl.getUniformLocation(this.craftProgram, 'uMetallic'),
      uMaterialType: gl.getUniformLocation(this.craftProgram, 'uMaterialType'),
      uHighlightColor: gl.getUniformLocation(this.craftProgram, 'uHighlightColor'),
      uHighlightStrength: gl.getUniformLocation(this.craftProgram, 'uHighlightStrength'),
      uThemeMix: gl.getUniformLocation(this.craftProgram, 'uThemeMix'),
      uTime: gl.getUniformLocation(this.craftProgram, 'uTime'),
      uAlpha: gl.getUniformLocation(this.craftProgram, 'uAlpha'),
      uShadowMap: gl.getUniformLocation(this.craftProgram, 'uShadowMap'),
      uRipples: gl.getUniformLocation(this.craftProgram, 'uRipples[0]'),
    };
    this.lineLocs = {
      uViewProj: gl.getUniformLocation(this.lineProgram, 'uViewProj'),
      uModel: gl.getUniformLocation(this.lineProgram, 'uModel'),
      uColor: gl.getUniformLocation(this.lineProgram, 'uColor'),
      uOpacity: gl.getUniformLocation(this.lineProgram, 'uOpacity'),
      uCameraPos: gl.getUniformLocation(this.lineProgram, 'uCameraPos'),
    };
    this.ribbonLocs = {
      uViewProj: gl.getUniformLocation(this.ribbonProgram, 'uViewProj'),
    };
    this.instLocs = {
      uViewProj: gl.getUniformLocation(this.instancedProgram, 'uViewProj'),
      uModel: gl.getUniformLocation(this.instancedProgram, 'uModel'),
    };
    this.ringLocs = {
      uViewProj: gl.getUniformLocation(this.ringProgram, 'uViewProj'),
      uModel: gl.getUniformLocation(this.ringProgram, 'uModel'),
      uColor: gl.getUniformLocation(this.ringProgram, 'uColor'),
      uAlpha: gl.getUniformLocation(this.ringProgram, 'uAlpha'),
      uTime: gl.getUniformLocation(this.ringProgram, 'uTime'),
    };

    // Shadow depth texture + FBO
    this.shadowTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT24,
      SHADOW_SIZE,
      SHADOW_SIZE,
      0,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.shadowFbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.TEXTURE_2D,
      this.shadowTex,
      0,
    );
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // Light view-projection (directional studio key sun)
    const lightView = mat4LookAt([6.8, 10.6, 6.0], [0, 0.9, 0], [0, 1, 0]);
    const lightProj = mat4Ortho(-7.5, 7.5, -6.5, 6.5, 1.0, 26.0);
    mat4Multiply(lightProj, lightView, this.lightViewProj);

    // Static scene meshes
    this.tabletopMesh = createGpuMesh(gl, buildTabletopMesh(46));
    this.woodenBaseMesh = createGpuMesh(
      gl,
      buildRoundedBoxMesh(BASE_WIDTH, BASE_HEIGHT, BASE_DEPTH, 0.42, 0.065, 10),
    );
    this.plinthMesh = createGpuMesh(gl, buildSentinelPlinthMesh(0.24, 0.46, 0.036, 48));
    this.errorBlockMesh = createGpuMesh(gl, buildRoundedBoxMesh(0.88, 0.88, 0.88, 0.14, 0.075, 8));
    this.ringMesh = createGpuMesh(gl, buildRingMesh(0.49, 0.68, 56));

    // Sierpinski lattice VAO/VBO
    this.graphLineVao = gl.createVertexArray()!;
    this.graphLineVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.graphLineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.graphLineVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // Instanced sphere mesh for Sierpinski state nodes
    this.instSphereMesh = createGpuMesh(gl, buildSphereMesh(1, 10, 14));
    this.instPosBuffer = gl.createBuffer()!;
    this.instColBuffer = gl.createBuffer()!;
    gl.bindVertexArray(this.instSphereMesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instPosBuffer);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(3, 1);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instColBuffer);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(4, 1);
    gl.bindVertexArray(null);

    // Dynamic triangle-strip ribbon VAO/VBO (pos3 + rgba4 + edge1 = 8 floats/vert)
    this.ribbonVao = gl.createVertexArray()!;
    this.ribbonVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.ribbonVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 28);
    gl.bindVertexArray(null);

    this.ripples.fill(-10);
    this.rebuildForDiskCount(initialState.isError404 ? 5 : initialState.n);
    this.rebuildSierpinskiGeometry();
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
    const h = Math.max(1, Math.floor((rect.height || window.innerHeight) * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.width = w;
    this.height = h;
  }

  private getSierpinskiLayout(): SierpinskiLayout {
    const t = this.sculptureMix;
    return {
      scale: 6.1 + t * 0.9,
      yBase: 2.85 * (1 - t) + 0.42 * t,
      liftStrength: 2.25 * (1 - t) + 3.15 * t,
      centerZ: -1.65 * (1 - t),
    };
  }

  private rebuildForDiskCount(n: number): void {
    const clampedN = clamp(Number.isInteger(n) ? n : 5, 1, 20);
    if (clampedN === this.currentN && this.pegMesh && this.diskMeshes.length === clampedN) {
      return;
    }
    this.currentN = clampedN;

    const gl = this.gl;
    if (this.pegMesh) disposeGpuMesh(gl, this.pegMesh);
    for (const m of this.diskMeshes) disposeGpuMesh(gl, m);
    this.diskMeshes = [];
    this.diskColors = [];

    // Adaptive height so n = 1..20 all fit crisply below the finial
    this.diskHeight = Math.min(0.32, Math.max(0.118, 2.55 / Math.max(clampedN, 4)));
    this.pegHeight = Math.max(1.65, clampedN * this.diskHeight + 0.62);
    this.pegMesh = createGpuMesh(gl, buildBrassPegMesh(PEG_RADIUS, this.pegHeight, 40));

    for (let d = 1; d <= clampedN; d++) {
      const frac = clampedN === 1 ? 0.28 : (d - 1) / (clampedN - 1);
      const outerR = 0.37 + frac * 0.88; // 0.37 .. 1.25 (< 1.425 half rod spacing)
      const bevel = Math.min(0.055, this.diskHeight * 0.38);
      this.diskMeshes.push(
        createGpuMesh(gl, buildDiskMesh(DISK_INNER_RADIUS, outerR, this.diskHeight, bevel, 64)),
      );
      this.diskColors.push(this.computeDiskColor(d, clampedN));
    }

    this.rebuildSierpinskiGeometry();
  }

  private computeDiskColor(d: number, n: number): Vec3 {
    if (d === 1) return DISK1_COLOR;
    if (n <= 2) return PALETTE_SWATCHES[0];
    const t = (d - 2) / Math.max(1, n - 2);
    const scaled = t * (PALETTE_SWATCHES.length - 1);
    const idx = Math.min(PALETTE_SWATCHES.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    const c0 = PALETTE_SWATCHES[idx];
    const c1 = PALETTE_SWATCHES[idx + 1];
    return [
      c0[0] + (c1[0] - c0[0]) * localT,
      c0[1] + (c1[1] - c0[1]) * localT,
      c0[2] + (c1[2] - c0[2]) * localT,
    ];
  }

  private rebuildSierpinskiGeometry(): void {
    const layout = this.getSierpinskiLayout();
    const nKey = this.currentState.isError404 ? 4 : this.currentN;
    const key = `${nKey}|${layout.scale.toFixed(2)}|${layout.yBase.toFixed(2)}|${layout.centerZ.toFixed(2)}`;
    if (key === this.lastLayoutKey) return;
    this.lastLayoutKey = key;

    const geom = buildHanoiGraphGeometry(nKey, layout);
    this.graphEdgeVertCount = geom.linePositions.length / 3;
    this.graphDepth = geom.graphDepth;

    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.graphLineVbo);
    gl.bufferData(gl.ARRAY_BUFFER, geom.linePositions, gl.DYNAMIC_DRAW);

    // Build instanced vertex beads (+1 extra slot for active current-state beacon)
    const totalInst = geom.nodeCount + 1;
    this.instCount = totalInst;
    const posScale = new Float32Array(totalInst * 4);
    const colors = new Float32Array(totalInst * 4);
    const beadScale = geom.graphDepth <= 4 ? 0.042 : geom.graphDepth === 5 ? 0.028 : 0.019;

    for (let i = 0; i < geom.nodeCount; i++) {
      posScale[i * 4] = geom.nodePositions[i * 3];
      posScale[i * 4 + 1] = geom.nodePositions[i * 3 + 1];
      posScale[i * 4 + 2] = geom.nodePositions[i * 3 + 2];
      posScale[i * 4 + 3] = beadScale;

      colors[i * 4] = 0.78;
      colors[i * 4 + 1] = 0.62;
      colors[i * 4 + 2] = 0.40;
      colors[i * 4 + 3] = 0.62;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instPosBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, posScale, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instColBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, colors, gl.DYNAMIC_DRAW);
  }

  private updateActiveStateBeacon(): void {
    if (this.instCount <= 0) return;
    const layout = this.getSierpinskiLayout();
    const pos = stateToSierpinskiPos(
      this.currentState.rods,
      this.currentState.n,
      layout,
      this.currentState.isError404,
    );
    const pulse = 1.0 + 0.16 * Math.sin(this.timeSec * 4.5);
    const beaconRadius = (this.graphDepth <= 4 ? 0.115 : 0.095) * pulse;
    const lastIdx = this.instCount - 1;

    const posSlice = new Float32Array([pos[0], pos[1], pos[2], beaconRadius]);
    const colSlice = this.currentState.isError404
      ? new Float32Array([0.92, 0.28, 0.18, 1.0])
      : new Float32Array([0.98, 0.76, 0.28, 1.0]);

    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instPosBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, lastIdx * 16, posSlice);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instColBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, lastIdx * 16, colSlice);
  }

  setState(state: HanoiState, snapImmediate = true): void {
    const prevN = this.currentState.n;
    const prevError = this.currentState.isError404;
    this.currentState = state;
    if (!state.isError404 && state.n !== prevN) {
      this.rebuildForDiskCount(state.n);
      this.trailSegments = [];
    } else if (state.isError404 && !prevError) {
      this.rebuildSierpinskiGeometry();
    }
    if (snapImmediate) {
      this.activeFlight = null;
    }
  }

  setViewOptions(opts: Partial<RendererViewOptions>): void {
    this.viewOptions = { ...this.viewOptions, ...opts };
    if (this.trailSegments.length > this.viewOptions.trailLimit) {
      this.trailSegments = this.trailSegments.slice(-this.viewOptions.trailLimit);
    }
  }

  triggerRipple(rod: RodIndex, opKind: MoveOpKind): void {
    const idx = this.rippleCursor * 4;
    this.ripples[idx] = ROD_XS[rod];
    this.ripples[idx + 1] = 0;
    this.ripples[idx + 2] = this.timeSec;
    this.ripples[idx + 3] = opKindToParityFloat(opKind);
    this.rippleCursor = (this.rippleCursor + 1) % 4;
  }

  recordTrailTransition(
    prevState: HanoiState,
    nextState: HanoiState,
    opKind: MoveOpKind,
  ): void {
    if (prevState.isError404 || nextState.isError404 || prevState.n !== nextState.n) return;
    this.trailSegments.push({
      fromRods: [
        [...prevState.rods[0]],
        [...prevState.rods[1]],
        [...prevState.rods[2]],
      ],
      toRods: [
        [...nextState.rods[0]],
        [...nextState.rods[1]],
        [...nextState.rods[2]],
      ],
      n: nextState.n,
      opKind,
    });
    if (this.trailSegments.length > this.viewOptions.trailLimit) {
      this.trailSegments.shift();
    }
  }

  clearTrails(): void {
    this.trailSegments = [];
  }

  animateMove(
    move: HanoiMove,
    nextState: HanoiState,
    durationSec: number,
    onLand?: () => void,
  ): void {
    this.currentState = nextState;
    if (!nextState.isError404) {
      this.rebuildForDiskCount(nextState.n);
    }
    // rods[from] already had the disk shifted off; +1 gives previous top slot index
    const fromSlot = Math.max(0, nextState.rods[move.from].length - 1);
    const toSlot = Math.max(0, nextState.rods[move.to].length - 2);
    this.activeFlight = {
      disk: move.disk,
      from: move.from,
      to: move.to,
      fromSlot,
      toSlot,
      startTime: this.timeSec,
      duration: Math.max(0.06, durationSec),
      opKind: move.opKind,
      onLand,
    };
  }

  isAnimatingMove(): boolean {
    return this.activeFlight !== null;
  }

  finishActiveFlight(): void {
    if (!this.activeFlight) return;
    const f = this.activeFlight;
    this.activeFlight = null;
    this.triggerRipple(f.to, f.opKind);
    f.onLand?.();
  }

  pickRod(clientX: number, clientY: number): RodIndex | null {
    const rect = this.canvas.getBoundingClientRect();
    const ndcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;
    const { origin, dir } = unprojectRay(ndcX, ndcY, this.camera.invViewProjMatrix);

    let bestRod: RodIndex | null = null;
    let bestDist = Infinity;
    const pickRadius = 1.24;
    const yMin = 0.0;
    const yMax = BASE_HEIGHT + this.pegHeight + 0.55;

    for (let r = 0; r < 3; r++) {
      const t = rayCylinderIntersect(origin, dir, ROD_XS[r], 0, yMin, yMax, pickRadius);
      if (t !== null && t < bestDist) {
        bestDist = t;
        bestRod = r as RodIndex;
      }
    }
    return bestRod;
  }

  getDebugSnapshot(): DebugSnapshot {
    return {
      webglOk: true,
      mode: this.viewOptions.mode,
      theme: this.viewOptions.theme,
      n: this.currentState.n,
      k: this.currentState.k,
      totalMoves: this.currentState.totalMoves,
      isError404: this.currentState.isError404,
      isSolved: this.currentState.isSolved,
      showFractal: this.viewOptions.showFractal,
      pureSculpture: this.viewOptions.pureSculpture,
      trailCount: this.trailSegments.length,
      fps: Math.round(this.fpsAvg),
    };
  }

  private getDiskFlightTransform(
    flight: FlightAnimation,
    tNorm: number,
  ): { x: number; y: number; z: number; rotZ: number } {
    const fromX = ROD_XS[flight.from];
    const toX = ROD_XS[flight.to];
    const fromY = BASE_HEIGHT + flight.fromSlot * this.diskHeight;
    const toY = BASE_HEIGHT + flight.toSlot * this.diskHeight;
    const clearY = BASE_HEIGHT + this.pegHeight + 0.36;

    if (tNorm < 0.24) {
      const u = easeOutCubic(tNorm / 0.24);
      return { x: fromX, y: fromY + (clearY - fromY) * u, z: 0, rotZ: 0 };
    }
    if (tNorm < 0.76) {
      const u = easeInOutCubic((tNorm - 0.24) / 0.52);
      const x = fromX + (toX - fromX) * u;
      const arch = Math.sin(u * Math.PI) * 0.62;
      const dirSign = Math.sign(toX - fromX);
      const rotZ = -dirSign * Math.sin(u * Math.PI) * 0.08;
      return { x, y: clearY + arch, z: 0, rotZ };
    }
    const u = easeOutCubic((tNorm - 0.76) / 0.24);
    return { x: toX, y: clearY + (toY - clearY) * u, z: 0, rotZ: 0 };
  }

  render(dt: number): void {
    this.timeSec += dt;
    if (dt > 0.0001) {
      this.fpsAvg = this.fpsAvg * 0.92 + (1 / dt) * 0.08;
    }

    const targetTheme = this.viewOptions.theme === 'evening' ? 1.0 : 0.0;
    const targetSculpture =
      this.viewOptions.mode === 'atelier' && this.viewOptions.pureSculpture ? 1.0 : 0.0;
    const blend = 1 - Math.exp(-dt * 7.5);
    this.themeMix += (targetTheme - this.themeMix) * blend;
    this.sculptureMix += (targetSculpture - this.sculptureMix) * blend;
    this.boardLiftMix = this.sculptureMix;

    if (Math.abs(targetSculpture - this.sculptureMix) > 0.002) {
      this.rebuildSierpinskiGeometry();
    }

    if (this.activeFlight) {
      const elapsed = this.timeSec - this.activeFlight.startTime;
      if (elapsed >= this.activeFlight.duration) {
        this.finishActiveFlight();
      }
    }

    this.resize();
    this.camera.update(dt, this.width / Math.max(1, this.height));

    const gl = this.gl;
    const boardAlpha = clamp(1 - this.boardLiftMix * 1.25, 0, 1);

    // 1) Shadow Pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    gl.clearDepth(1.0);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    if (boardAlpha > 0.03) {
      gl.useProgram(this.shadowProgram);
      gl.uniformMatrix4fv(this.shadowLocs.uLightViewProj, false, this.lightViewProj);
      this.drawBoardAndDisks((model) => {
        gl.uniformMatrix4fv(this.shadowLocs.uModel, false, model);
      }, true);
    }

    // 2) Main Scene Pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    const bgR = 0.945 * (1 - this.themeMix) + 0.075 * this.themeMix;
    const bgG = 0.914 * (1 - this.themeMix) + 0.068 * this.themeMix;
    const bgB = 0.862 * (1 - this.themeMix) + 0.064 * this.themeMix;
    gl.clearColor(bgR, bgG, bgB, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.craftProgram);
    gl.uniformMatrix4fv(this.craftLocs.uViewProj, false, this.camera.viewProjMatrix);
    gl.uniformMatrix4fv(this.craftLocs.uLightViewProj, false, this.lightViewProj);
    gl.uniform3fv(this.craftLocs.uCameraPos, this.camera.eye);
    gl.uniform1f(this.craftLocs.uThemeMix, this.themeMix);
    gl.uniform1f(this.craftLocs.uTime, this.timeSec);
    gl.uniform4fv(this.craftLocs.uRipples, this.ripples);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.uniform1i(this.craftLocs.uShadowMap, 0);

    // Draw tabletop always
    mat4Compose(0, 0, 0, 0, 0, 0, 1, 1, 1, this.tmpModel);
    this.uploadCraftTransform(this.tmpModel);
    gl.uniform3f(this.craftLocs.uBaseColor, 0.9, 0.86, 0.78);
    gl.uniform1f(this.craftLocs.uRoughness, 0.88);
    gl.uniform1f(this.craftLocs.uMetallic, 0.0);
    gl.uniform1i(this.craftLocs.uMaterialType, 0);
    gl.uniform3f(this.craftLocs.uHighlightColor, 1.0, 0.8, 0.4);
    gl.uniform1f(this.craftLocs.uHighlightStrength, 0.0);
    gl.uniform1f(this.craftLocs.uAlpha, 1.0);
    this.drawMesh(this.tabletopMesh);

    if (boardAlpha > 0.03) {
      if (boardAlpha < 0.99) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
      this.drawBoardAndDisks(
        (model, matInfo) => {
          this.uploadCraftTransform(model);
          if (matInfo) {
            gl.uniform3fv(this.craftLocs.uBaseColor, matInfo.color);
            gl.uniform1f(this.craftLocs.uRoughness, matInfo.roughness);
            gl.uniform1f(this.craftLocs.uMetallic, matInfo.metallic);
            gl.uniform1i(this.craftLocs.uMaterialType, matInfo.materialType);
            gl.uniform3fv(this.craftLocs.uHighlightColor, matInfo.highlightColor);
            gl.uniform1f(this.craftLocs.uHighlightStrength, matInfo.highlightStrength);
            gl.uniform1f(this.craftLocs.uAlpha, boardAlpha);
          }
        },
        false,
      );
      gl.disable(gl.BLEND);

      // Play Mode / Hint rings + Hint ribbon
      if (this.viewOptions.mode === 'play' && boardAlpha > 0.6) {
        this.drawPlayRings();
      }
    }

    // 3) Sierpinski-Hanoi Constellation + Luminous Move Ribbons
    const showFractal =
      this.viewOptions.showFractal || this.viewOptions.mode === 'atelier';
    if (showFractal) {
      this.drawSierpinskiConstellation();
    } else if (this.activeFlight) {
      // Draw subtle flight ribbon in Inspect/Play even when fractal overlay is off
      this.drawActiveFlightRibbonOnly();
    }
  }

  private uploadCraftTransform(model: Mat4): void {
    const gl = this.gl;
    mat4NormalMat3(model, this.tmpNormMat);
    gl.uniformMatrix4fv(this.craftLocs.uModel, false, model);
    gl.uniformMatrix3fv(this.craftLocs.uNormalMat, false, this.tmpNormMat);
  }

  private drawMesh(mesh: GpuMesh): void {
    const gl = this.gl;
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.indexCount, mesh.indexType, 0);
  }

  private drawBoardAndDisks(
    bindMaterial: (
      model: Mat4,
      matInfo?: {
        color: Vec3;
        roughness: number;
        metallic: number;
        materialType: number;
        highlightColor: Vec3;
        highlightStrength: number;
      },
    ) => void,
    shadowOnly: boolean,
  ): void {
    const sinkOffset = -this.boardLiftMix * 0.45;
    const brassColor: Vec3 = [0.85, 0.67, 0.34];
    const walnutColor: Vec3 = [0.32, 0.19, 0.11];

    // Walnut board
    mat4Compose(0, sinkOffset, 0, 0, 0, 0, 1, 1, 1, this.tmpModel);
    bindMaterial(
      this.tmpModel,
      shadowOnly
        ? undefined
        : {
            color: walnutColor,
            roughness: 0.48,
            metallic: 0.0,
            materialType: 1,
            highlightColor: [1, 0.8, 0.4],
            highlightStrength: 0,
          },
    );
    this.drawMesh(this.woodenBaseMesh);

    // 3 Brass Pegs + [0] Sentinel Plinths
    for (let r = 0; r < 3; r++) {
      const rx = ROD_XS[r];
      const isHovered = this.viewOptions.mode === 'play' && this.viewOptions.hoveredRod === r;
      const isSelected = this.viewOptions.mode === 'play' && this.viewOptions.selectedRod === r;
      const isHintTarget =
        this.viewOptions.hintMove !== null &&
        (this.viewOptions.hintMove.from === r || this.viewOptions.hintMove.to === r);

      let hiStrength = 0;
      let hiColor: Vec3 = [0.98, 0.78, 0.35];
      if (isSelected) {
        hiStrength = 0.55;
      } else if (isHintTarget) {
        hiStrength = 0.48;
        hiColor = [0.42, 0.84, 0.58];
      } else if (isHovered) {
        hiStrength = 0.25;
      }

      // Sentinel plinth ring [0]
      mat4Compose(rx, BASE_HEIGHT + sinkOffset, 0, 0, 0, 0, 1, 1, 1, this.tmpModel);
      bindMaterial(
        this.tmpModel,
        shadowOnly
          ? undefined
          : {
              color: brassColor,
              roughness: 0.28,
              metallic: 0.9,
              materialType: 2,
              highlightColor: hiColor,
              highlightStrength: hiStrength,
            },
      );
      this.drawMesh(this.plinthMesh);

      if (this.pegMesh) {
        mat4Compose(rx, BASE_HEIGHT + sinkOffset, 0, 0, 0, 0, 1, 1, 1, this.tmpModel);
        bindMaterial(
          this.tmpModel,
          shadowOnly
            ? undefined
            : {
                color: brassColor,
                roughness: 0.24,
                metallic: 0.92,
                materialType: 2,
                highlightColor: hiColor,
                highlightStrength: hiStrength,
              },
        );
        this.drawMesh(this.pegMesh);
      }
    }

    // 404 Error Monoliths
    if (this.currentState.isError404) {
      const pulse = Math.sin(this.timeSec * 2.6) * 0.04;
      for (let r = 0; r < 3; r++) {
        mat4Compose(
          ROD_XS[r],
          BASE_HEIGHT + 0.04 + pulse + sinkOffset,
          0,
          0,
          r * 0.25,
          0,
          1,
          1,
          1,
          this.tmpModel,
        );
        bindMaterial(
          this.tmpModel,
          shadowOnly
            ? undefined
            : {
                color: [0.76, 0.26, 0.16],
                roughness: 0.52,
                metallic: 0.05,
                materialType: 4,
                highlightColor: [1.0, 0.45, 0.25],
                highlightStrength: 0.28,
              },
        );
        this.drawMesh(this.errorBlockMesh);
      }
      return;
    }

    // Stacked Disks on rods (excluding sentinel 0)
    for (let r = 0; r < 3; r++) {
      const rod = this.currentState.rods[r];
      const diskCountOnRod = Math.max(0, rod.length - 1);
      for (let i = 0; i < diskCountOnRod; i++) {
        const disk = rod[i];
        if (disk < 1 || disk > this.diskMeshes.length) continue;
        if (this.activeFlight && this.activeFlight.disk === disk) continue;

        const slotFromBottom = diskCountOnRod - 1 - i;
        let x = ROD_XS[r];
        let y = BASE_HEIGHT + slotFromBottom * this.diskHeight + sinkOffset;
        let z = 0;
        let hiStrength = 0;
        let hiColor: Vec3 = [1.0, 0.82, 0.38];

        const isTopOnRod = i === 0;
        if (this.viewOptions.mode === 'play' && isTopOnRod) {
          if (this.viewOptions.selectedRod === r) {
            y = Math.max(y + 0.48, BASE_HEIGHT + this.pegHeight + 0.16) + 0.05 * Math.sin(this.timeSec * 4.0);
            hiStrength = 0.55;
          } else if (this.viewOptions.hoveredRod === r && this.viewOptions.selectedRod === null) {
            y += 0.08;
            hiStrength = 0.24;
          }
        }
        if (
          this.viewOptions.hintMove &&
          this.viewOptions.hintMove.disk === disk &&
          this.viewOptions.hintMove.from === r
        ) {
          hiStrength = Math.max(hiStrength, 0.45);
          hiColor = [0.45, 0.88, 0.58];
        }

        mat4Compose(x, y, z, 0, 0, 0, 1, 1, 1, this.tmpModel);
        bindMaterial(
          this.tmpModel,
          shadowOnly
            ? undefined
            : {
                color: this.diskColors[disk - 1],
                roughness: disk === 1 ? 0.34 : 0.46,
                metallic: disk === 1 ? 0.14 : 0.03,
                materialType: 3,
                highlightColor: hiColor,
                highlightStrength: hiStrength,
              },
        );
        this.drawMesh(this.diskMeshes[disk - 1]);
      }
    }

    // Active flying disk
    if (this.activeFlight) {
      const disk = this.activeFlight.disk;
      if (disk >= 1 && disk <= this.diskMeshes.length) {
        const tNorm = clamp(
          (this.timeSec - this.activeFlight.startTime) / this.activeFlight.duration,
          0,
          1,
        );
        const tr = this.getDiskFlightTransform(this.activeFlight, tNorm);
        mat4Compose(tr.x, tr.y + sinkOffset, tr.z, 0, 0, tr.rotZ, 1, 1, 1, this.tmpModel);
        const hi = this.activeFlight.opKind === 'oddOp' ? [0.95, 0.48, 0.3] : [0.98, 0.8, 0.35];
        bindMaterial(
          this.tmpModel,
          shadowOnly
            ? undefined
            : {
                color: this.diskColors[disk - 1],
                roughness: disk === 1 ? 0.32 : 0.44,
                metallic: disk === 1 ? 0.16 : 0.03,
                materialType: 3,
                highlightColor: hi as Vec3,
                highlightStrength: 0.22,
              },
        );
        this.drawMesh(this.diskMeshes[disk - 1]);
      }
    }
  }

  private drawPlayRings(): void {
    const gl = this.gl;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.ringProgram);
    gl.uniformMatrix4fv(this.ringLocs.uViewProj, false, this.camera.viewProjMatrix);
    gl.uniform1f(this.ringLocs.uTime, this.timeSec);

    const sel = this.viewOptions.selectedRod;
    const hov = this.viewOptions.hoveredRod;
    const hint = this.viewOptions.hintMove;

    for (let r = 0; r < 3; r++) {
      const rod = r as RodIndex;
      let show = false;
      let col: Vec3 = [0.92, 0.72, 0.32];
      let alpha = 0.6;

      if (sel !== null) {
        if (sel === rod) {
          show = true;
          col = [0.96, 0.76, 0.28];
          alpha = 0.85;
        } else {
          const check = canMoveDisk(this.currentState.rods, sel, rod);
          if (check.ok) {
            show = true;
            col = hov === rod ? [0.48, 0.86, 0.58] : [0.88, 0.73, 0.38];
            alpha = hov === rod ? 0.9 : 0.48;
          } else if (hov === rod) {
            show = true;
            col = [0.88, 0.32, 0.22];
            alpha = 0.82;
          }
        }
      } else if (hint && (hint.from === rod || hint.to === rod)) {
        show = true;
        col = [0.42, 0.84, 0.56];
        alpha = 0.78;
      } else if (hov === rod && this.currentState.rods[rod][0] !== 0) {
        show = true;
        col = [0.92, 0.74, 0.38];
        alpha = 0.52;
      }

      if (show) {
        mat4Compose(ROD_XS[r], BASE_HEIGHT + 0.008, 0, 0, 0, 0, 1, 1, 1, this.tmpModel);
        gl.uniformMatrix4fv(this.ringLocs.uModel, false, this.tmpModel);
        gl.uniform3fv(this.ringLocs.uColor, col);
        gl.uniform1f(this.ringLocs.uAlpha, alpha);
        this.drawMesh(this.ringMesh);
      }
    }

    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  private drawSierpinskiConstellation(): void {
    const gl = this.gl;
    const layout = this.getSierpinskiLayout();
    const isAtelier = this.viewOptions.mode === 'atelier';

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);

    // 1) Graph lattice edges
    gl.useProgram(this.lineProgram);
    mat4Compose(0, 0, 0, 0, 0, 0, 1, 1, 1, this.tmpModel);
    gl.uniformMatrix4fv(this.lineLocs.uViewProj, false, this.camera.viewProjMatrix);
    gl.uniformMatrix4fv(this.lineLocs.uModel, false, this.tmpModel);
    gl.uniform3fv(this.lineLocs.uCameraPos, this.camera.eye);

    const lineCol: Vec3 =
      this.themeMix > 0.5 ? [0.86, 0.68, 0.38] : [0.52, 0.38, 0.22];
    gl.uniform3fv(this.lineLocs.uColor, lineCol);
    gl.uniform1f(
      this.lineLocs.uOpacity,
      isAtelier ? (this.themeMix > 0.5 ? 0.42 : 0.36) : 0.26,
    );
    gl.bindVertexArray(this.graphLineVao);
    gl.drawArrays(gl.LINES, 0, this.graphEdgeVertCount);
    gl.bindVertexArray(null);

    // 2) Instanced state beads + active beacon
    this.updateActiveStateBeacon();
    gl.depthMask(true);
    gl.useProgram(this.instancedProgram);
    gl.uniformMatrix4fv(this.instLocs.uViewProj, false, this.camera.viewProjMatrix);
    gl.uniformMatrix4fv(this.instLocs.uModel, false, this.tmpModel);
    gl.bindVertexArray(this.instSphereMesh.vao);
    gl.drawElementsInstanced(
      gl.TRIANGLES,
      this.instSphereMesh.indexCount,
      this.instSphereMesh.indexType,
      0,
      this.instCount,
    );
    gl.bindVertexArray(null);

    // 3) Luminous Ribbon Trails in Sierpinski space + active board arc
    gl.depthMask(false);
    this.drawTrailsAndFlightRibbons(layout, true);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  private drawActiveFlightRibbonOnly(): void {
    const gl = this.gl;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    this.drawTrailsAndFlightRibbons(this.getSierpinskiLayout(), false);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  private drawTrailsAndFlightRibbons(layout: SierpinskiLayout, includeSierpinskiTrails: boolean): void {
    const verts: number[] = [];
    const camPos = this.camera.eye;

    const pushRibbonStrip = (
      points: readonly Vec3[],
      color: [number, number, number],
      baseAlpha: number,
      halfWidth: number,
    ): void => {
      if (points.length < 2) return;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(points.length - 1, i + 1)];
        const tx = next[0] - prev[0];
        const ty = next[1] - prev[1];
        const tz = next[2] - prev[2];
        const vx = camPos[0] - p[0];
        const vy = camPos[1] - p[1];
        const vz = camPos[2] - p[2];

        // Cross tangent x viewDir for camera-facing ribbon width
        let sx = ty * vz - tz * vy;
        let sy = tz * vx - tx * vz;
        let sz = tx * vy - ty * vx;
        const sLen = Math.hypot(sx, sy, sz);
        if (sLen > 1e-5) {
          sx /= sLen;
          sy /= sLen;
          sz /= sLen;
        } else {
          sx = 0;
          sy = 1;
          sz = 0;
        }

        const t = i / (points.length - 1);
        const taper = Math.sin(t * Math.PI);
        const w = halfWidth * (0.35 + 0.65 * taper);
        const alpha = baseAlpha * (0.25 + 0.75 * taper);

        // Left vertex (-1)
        verts.push(p[0] - sx * w, p[1] - sy * w, p[2] - sz * w, color[0], color[1], color[2], alpha, -1);
        // Right vertex (+1)
        verts.push(p[0] + sx * w, p[1] + sy * w, p[2] + sz * w, color[0], color[1], color[2], alpha, 1);
      }
      // Degenerate stitch if more ribbons follow
      const last = points[points.length - 1];
      verts.push(last[0], last[1], last[2], color[0], color[1], color[2], 0, 1);
      verts.push(last[0], last[1], last[2], color[0], color[1], color[2], 0, -1);
    };

    if (includeSierpinskiTrails && this.trailSegments.length > 0) {
      const total = this.trailSegments.length;
      const startIdx = Math.max(0, total - 180); // keep most recent segments crisp & smooth
      for (let i = startIdx; i < total; i++) {
        const seg = this.trailSegments[i];
        const ageNorm = (i - startIdx + 1) / (total - startIdx);
        const p0 = stateToSierpinskiPos(seg.fromRods, seg.n, layout);
        const p1 = stateToSierpinskiPos(seg.toRods, seg.n, layout);
        const mid: Vec3 = [
          (p0[0] + p1[0]) * 0.5,
          (p0[1] + p1[1]) * 0.5 + 0.14,
          (p0[2] + p1[2]) * 0.5,
        ];
        const pts: Vec3[] = [
          p0,
          [
            p0[0] * 0.5 + mid[0] * 0.5,
            p0[1] * 0.5 + mid[1] * 0.5,
            p0[2] * 0.5 + mid[2] * 0.5,
          ],
          mid,
          [
            mid[0] * 0.5 + p1[0] * 0.5,
            mid[1] * 0.5 + p1[1] * 0.5,
            mid[2] * 0.5 + p1[2] * 0.5,
          ],
          p1,
        ];
        pushRibbonStrip(
          pts,
          opKindToColor(seg.opKind),
          0.22 + 0.72 * ageNorm,
          this.sculptureMix > 0.5 ? 0.055 : 0.042,
        );
      }
    }

    // Physical disk flight arc ribbon
    if (this.activeFlight && this.boardLiftMix < 0.75) {
      const samples: Vec3[] = [];
      const curT = clamp(
        (this.timeSec - this.activeFlight.startTime) / this.activeFlight.duration,
        0,
        1,
      );
      const steps = 16;
      const sink = -this.boardLiftMix * 0.45;
      for (let s = 0; s <= steps; s++) {
        const u = (s / steps) * curT;
        const tr = this.getDiskFlightTransform(this.activeFlight, u);
        samples.push([tr.x, tr.y + this.diskHeight * 0.5 + sink, tr.z]);
      }
      pushRibbonStrip(samples, opKindToColor(this.activeFlight.opKind), 0.75, 0.085);
    }

    // Play Mode Hint Arc Ribbon
    if (this.viewOptions.hintMove && this.boardLiftMix < 0.75) {
      const hm = this.viewOptions.hintMove;
      const fromX = ROD_XS[hm.from];
      const toX = ROD_XS[hm.to];
      const apexY = BASE_HEIGHT + this.pegHeight + 0.85;
      const samples: Vec3[] = [];
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const x = fromX + (toX - fromX) * u;
        const y = BASE_HEIGHT + this.pegHeight * 0.65 + Math.sin(u * Math.PI) * (apexY - BASE_HEIGHT);
        samples.push([x, y, 0]);
      }
      pushRibbonStrip(samples, [0.42, 0.86, 0.58], 0.82, 0.065);
    }

    if (verts.length < 16) return;

    const gl = this.gl;
    const data = new Float32Array(verts);
    gl.useProgram(this.ribbonProgram);
    gl.uniformMatrix4fv(this.ribbonLocs.uViewProj, false, this.camera.viewProjMatrix);
    gl.disable(gl.CULL_FACE);

    gl.bindVertexArray(this.ribbonVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonVbo);
    if (data.length > this.ribbonCapacityFloats) {
      this.ribbonCapacityFloats = data.length * 2;
      gl.bufferData(gl.ARRAY_BUFFER, this.ribbonCapacityFloats * 4, gl.DYNAMIC_DRAW);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, data.length / 8);
    gl.bindVertexArray(null);
    gl.enable(gl.CULL_FACE);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteProgram(this.shadowProgram);
    gl.deleteProgram(this.craftProgram);
    gl.deleteProgram(this.lineProgram);
    gl.deleteProgram(this.ribbonProgram);
    gl.deleteProgram(this.instancedProgram);
    gl.deleteProgram(this.ringProgram);
    gl.deleteFramebuffer(this.shadowFbo);
    gl.deleteTexture(this.shadowTex);
    disposeGpuMesh(gl, this.tabletopMesh);
    disposeGpuMesh(gl, this.woodenBaseMesh);
    disposeGpuMesh(gl, this.plinthMesh);
    disposeGpuMesh(gl, this.errorBlockMesh);
    disposeGpuMesh(gl, this.ringMesh);
    disposeGpuMesh(gl, this.instSphereMesh);
    if (this.pegMesh) disposeGpuMesh(gl, this.pegMesh);
    for (const m of this.diskMeshes) disposeGpuMesh(gl, m);
    gl.deleteVertexArray(this.graphLineVao);
    gl.deleteBuffer(this.graphLineVbo);
    gl.deleteVertexArray(this.ribbonVao);
    gl.deleteBuffer(this.ribbonVbo);
    gl.deleteBuffer(this.instPosBuffer);
    gl.deleteBuffer(this.instColBuffer);
  }
}
