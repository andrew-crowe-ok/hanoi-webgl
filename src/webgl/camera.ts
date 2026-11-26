import { clamp, mat4Invert, mat4LookAt, mat4Multiply, mat4Perspective, type Mat4, type Vec3 } from './math';

export interface CameraPreset {
  yaw: number;
  pitch: number;
  distance: number;
  target: Vec3;
}

export const CAMERA_PRESETS = {
  inspect: {
    yaw: 0.24,
    pitch: 0.46,
    distance: 10.6,
    target: [0, 1.15, 0] as Vec3,
  },
  play: {
    yaw: 0.06,
    pitch: 0.58,
    distance: 10.2,
    target: [0, 0.95, 0.1] as Vec3,
  },
  atelierBoard: {
    yaw: 0.42,
    pitch: 0.52,
    distance: 12.6,
    target: [0, 2.05, -0.45] as Vec3,
  },
  atelierSculpture: {
    yaw: 0.58,
    pitch: 0.48,
    distance: 8.8,
    target: [0, 1.85, 0] as Vec3,
  },
} as const;

export class OrbitCamera {
  yaw: number;
  pitch: number;
  distance: number;
  target: Vec3;

  private targetYaw: number;
  private targetPitch: number;
  private targetDistance: number;
  private targetGoal: Vec3;

  readonly viewMatrix: Mat4 = new Float32Array(16);
  readonly projMatrix: Mat4 = new Float32Array(16);
  readonly viewProjMatrix: Mat4 = new Float32Array(16);
  readonly invViewProjMatrix: Mat4 = new Float32Array(16);
  readonly eye: Vec3 = [0, 5, 10];

  autoOrbit = false;

  constructor(initial: CameraPreset = CAMERA_PRESETS.inspect) {
    this.yaw = this.targetYaw = initial.yaw;
    this.pitch = this.targetPitch = initial.pitch;
    this.distance = this.targetDistance = initial.distance;
    this.target = [...initial.target];
    this.targetGoal = [...initial.target];
  }

  setPreset(preset: CameraPreset): void {
    this.targetYaw = preset.yaw;
    this.targetPitch = preset.pitch;
    this.targetDistance = preset.distance;
    this.targetGoal = [...preset.target];
  }

  orbit(deltaYaw: number, deltaPitch: number): void {
    this.targetYaw += deltaYaw;
    this.targetPitch = clamp(this.targetPitch + deltaPitch, 0.12, 1.44);
  }

  pan(dx: number, dy: number): void {
    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    const rightX = cosY;
    const rightZ = -sinY;
    const scale = this.distance * 0.0012;
    this.targetGoal[0] -= rightX * dx * scale;
    this.targetGoal[2] -= rightZ * dx * scale;
    this.targetGoal[1] = clamp(this.targetGoal[1] + dy * scale, 0.15, 5.5);
  }

  zoom(delta: number): void {
    this.targetDistance = clamp(this.targetDistance * (1 + delta * 0.0012), 4.2, 24.0);
  }

  update(dt: number, aspect: number): void {
    if (this.autoOrbit) {
      this.targetYaw += dt * 0.22;
    }

    const k = 1 - Math.exp(-dt * 9.0);
    this.yaw += (this.targetYaw - this.yaw) * k;
    this.pitch += (this.targetPitch - this.pitch) * k;
    this.distance += (this.targetDistance - this.distance) * k;
    this.target[0] += (this.targetGoal[0] - this.target[0]) * k;
    this.target[1] += (this.targetGoal[1] - this.target[1]) * k;
    this.target[2] += (this.targetGoal[2] - this.target[2]) * k;

    const cosP = Math.cos(this.pitch);
    this.eye[0] = this.target[0] + this.distance * cosP * Math.sin(this.yaw);
    this.eye[1] = this.target[1] + this.distance * Math.sin(this.pitch);
    this.eye[2] = this.target[2] + this.distance * cosP * Math.cos(this.yaw);

    mat4LookAt(this.eye, this.target, [0, 1, 0], this.viewMatrix);
    mat4Perspective((42 * Math.PI) / 180, Math.max(aspect, 0.1), 0.15, 80.0, this.projMatrix);
    mat4Multiply(this.projMatrix, this.viewMatrix, this.viewProjMatrix);
    mat4Invert(this.viewProjMatrix, this.invViewProjMatrix);
  }
}
