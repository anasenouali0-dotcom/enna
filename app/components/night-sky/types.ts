export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface StarConfig {
  position: Vector3;
  size: number;
  brightness: number;
  color: [number, number, number];
  twinkleOffset: number;
}

export interface SceneConfig {
  width: number;
  height: number;
  starCount: number;
  enableEffects: boolean;
}

export interface AnimationState {
  time: number;
  deltaTime: number;
  isAnimating: boolean;
}
