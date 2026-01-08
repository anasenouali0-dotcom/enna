import * as THREE from 'three';
import { StarField } from './StarField';
import { Moon } from './Moon';

export interface NightSkySceneConfig {
  targetWidth: number;
  targetHeight: number;
  cameraFov: number;
  cameraNear: number;
  cameraFar: number;
  enableCameraDrift: boolean;
  driftSpeed: number;
}

export class NightSkyScene {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  private starField: StarField;
  private moon: Moon;
  private config: NightSkySceneConfig;
  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private cameraDriftAngle: number = 0;

  constructor(
    canvas: HTMLCanvasElement,
    config: Partial<NightSkySceneConfig> = {}
  ) {
    this.config = {
      targetWidth: 1920,
      targetHeight: 1080,
      cameraFov: 75,
      cameraNear: 0.1,
      cameraFar: 1000,
      enableCameraDrift: true,
      driftSpeed: 0.05,
      ...config,
    };

    this.renderer = this.createRenderer(canvas);
    this.scene = this.createScene();
    this.camera = this.createCamera();
    this.starField = new StarField({
      starCount: 8000,
      spread: 300,
    });
    this.moon = new Moon({
      position: new THREE.Vector3(80, 60, -100),
    });

    this.scene.add(this.starField.points);
    this.scene.add(this.moon.group);

    this.setupLighting();
  }

  private createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    
    renderer.setSize(this.config.targetWidth, this.config.targetHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    return renderer;
  }

  private createScene(): THREE.Scene {
    const scene = new THREE.Scene();
    
    const topColor = new THREE.Color(0x000510);
    const bottomColor = new THREE.Color(0x0a0a20);
    
    scene.background = this.createGradientTexture(topColor, bottomColor);
    
    return scene;
  }

  private createGradientTexture(
    topColor: THREE.Color,
    bottomColor: THREE.Color
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 256;
    
    const context = canvas.getContext('2d')!;
    const gradient = context.createLinearGradient(0, 0, 0, 256);
    
    gradient.addColorStop(0, `#${topColor.getHexString()}`);
    gradient.addColorStop(1, `#${bottomColor.getHexString()}`);
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 2, 256);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    
    return texture;
  }

  private createCamera(): THREE.PerspectiveCamera {
    const camera = new THREE.PerspectiveCamera(
      this.config.cameraFov,
      this.config.targetWidth / this.config.targetHeight,
      this.config.cameraNear,
      this.config.cameraFar
    );
    
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, -100);
    
    return camera;
  }

  private setupLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x0a0a20, 0.5);
    this.scene.add(ambientLight);

    const starLight = new THREE.DirectionalLight(0xffffff, 0.1);
    starLight.position.set(0, 100, 100);
    this.scene.add(starLight);
  }

  public start(): void {
    this.lastTime = performance.now();
    this.animate();
  }

  private animate = (): void => {
    this.animationFrameId = requestAnimationFrame(this.animate);

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();
  };

  private update(deltaTime: number): void {
    this.starField.update(deltaTime);
    this.moon.update(deltaTime);

    if (this.config.enableCameraDrift) {
      this.cameraDriftAngle += deltaTime * this.config.driftSpeed;
      
      const driftX = Math.sin(this.cameraDriftAngle) * 2;
      const driftY = Math.cos(this.cameraDriftAngle * 0.7) * 1.5;
      
      this.camera.position.x = driftX;
      this.camera.position.y = driftY;
      this.camera.lookAt(driftX, driftY, -100);
    }
  }

  private render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public handleResize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  public stop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public dispose(): void {
    this.stop();
    this.starField.dispose();
    this.moon.dispose();
    this.renderer.dispose();
    
    if (this.scene.background instanceof THREE.Texture) {
      this.scene.background.dispose();
    }
  }
}
