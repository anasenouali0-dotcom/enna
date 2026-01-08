import * as THREE from 'three';

export interface StarFieldConfig {
  starCount: number;
  minSize: number;
  maxSize: number;
  minBrightness: number;
  maxBrightness: number;
  spread: number;
}

export class StarField {
  private geometry: THREE.BufferGeometry;
  private material: THREE.ShaderMaterial;
  public points: THREE.Points;
  private config: StarFieldConfig;
  private twinkleOffsets: Float32Array;

  constructor(config: Partial<StarFieldConfig> = {}) {
    this.config = {
      starCount: 8000,
      minSize: 0.5,
      maxSize: 2.5,
      minBrightness: 0.3,
      maxBrightness: 1.0,
      spread: 300,
      ...config,
    };

    this.geometry = new THREE.BufferGeometry();
    this.twinkleOffsets = new Float32Array(this.config.starCount);
    this.material = this.createMaterial();
    this.points = new THREE.Points(this.geometry, this.material);
    
    this.generateStars();
  }

  private generateStars(): void {
    const positions = new Float32Array(this.config.starCount * 3);
    const sizes = new Float32Array(this.config.starCount);
    const colors = new Float32Array(this.config.starCount * 3);

    for (let i = 0; i < this.config.starCount; i++) {
      const i3 = i * 3;
      
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = this.config.spread * (0.5 + Math.random() * 0.5);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      const distanceFactor = radius / this.config.spread;
      const sizeFactor = 1 - (distanceFactor * 0.7);
      sizes[i] = this.config.minSize + 
                 (this.config.maxSize - this.config.minSize) * 
                 Math.random() * sizeFactor;

      const brightness = this.config.minBrightness + 
                        (this.config.maxBrightness - this.config.minBrightness) * 
                        (0.3 + Math.random() * 0.7) * sizeFactor;

      const temperature = Math.random();
      if (temperature > 0.8) {
        colors[i3] = brightness;
        colors[i3 + 1] = brightness * 0.9;
        colors[i3 + 2] = brightness * 1.0;
      } else if (temperature > 0.6) {
        colors[i3] = brightness;
        colors[i3 + 1] = brightness;
        colors[i3 + 2] = brightness;
      } else if (temperature > 0.3) {
        colors[i3] = brightness * 1.0;
        colors[i3 + 1] = brightness * 0.95;
        colors[i3 + 2] = brightness * 0.85;
      } else {
        colors[i3] = brightness * 1.0;
        colors[i3 + 1] = brightness * 0.8;
        colors[i3 + 2] = brightness * 0.7;
      }

      this.twinkleOffsets[i] = Math.random() * Math.PI * 2;
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('twinkleOffset', new THREE.BufferAttribute(this.twinkleOffsets, 1));
  }

  private createMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        attribute float twinkleOffset;
        
        uniform float time;
        
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          vColor = color;
          
          float twinkle = sin(time * 2.0 + twinkleOffset) * 0.5 + 0.5;
          twinkle = 0.6 + twinkle * 0.4;
          vAlpha = twinkle;
          
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          
          float alpha = (1.0 - dist * 2.0) * vAlpha;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  public update(deltaTime: number): void {
    this.material.uniforms.time.value += deltaTime;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
