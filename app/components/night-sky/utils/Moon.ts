import * as THREE from 'three';

export interface MoonConfig {
  size: number;
  position: THREE.Vector3;
  glowIntensity: number;
  glowSize: number;
}

export class Moon {
  public group: THREE.Group;
  private moonMesh: THREE.Mesh;
  private glowMesh: THREE.Mesh;
  private config: MoonConfig;
  private moonLight: THREE.PointLight;

  constructor(config: Partial<MoonConfig> = {}) {
    this.config = {
      size: 8,
      position: new THREE.Vector3(80, 60, -100),
      glowIntensity: 0.4,
      glowSize: 1.3,
      ...config,
    };

    this.group = new THREE.Group();
    this.moonMesh = this.createMoonMesh();
    this.glowMesh = this.createGlowMesh();
    this.moonLight = this.createMoonLight();

    this.group.add(this.moonMesh);
    this.group.add(this.glowMesh);
    this.group.add(this.moonLight);
    this.group.position.copy(this.config.position);
  }

  private createMoonMesh(): THREE.Mesh {
    const geometry = new THREE.SphereGeometry(this.config.size, 64, 64);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        lightPosition: { value: new THREE.Vector3(200, 100, 100) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 lightPosition;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 lightDir = normalize(lightPosition - vPosition);
          
          float diff = max(dot(normal, lightDir), 0.0);
          float ambient = 0.15;
          float intensity = ambient + diff * 0.85;
          
          vec3 moonColor = vec3(0.95, 0.95, 0.9);
          
          float craterNoise = fract(sin(dot(vNormal.xy, vec2(12.9898, 78.233))) * 43758.5453);
          craterNoise = smoothstep(0.85, 1.0, craterNoise) * 0.2;
          
          vec3 finalColor = moonColor * intensity * (1.0 - craterNoise);
          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });

    return new THREE.Mesh(geometry, material);
  }

  private createGlowMesh(): THREE.Mesh {
    const geometry = new THREE.SphereGeometry(
      this.config.size * this.config.glowSize,
      32,
      32
    );
    
    const material = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0xffffdd) },
        intensity: { value: this.config.glowIntensity },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          vec3 viewDirection = normalize(cameraPosition - vPosition);
          float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), 3.0);
          
          float alpha = fresnel * intensity;
          gl_FragColor = vec4(glowColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });

    return new THREE.Mesh(geometry, material);
  }

  private createMoonLight(): THREE.PointLight {
    const light = new THREE.PointLight(0xffffee, 0.3, 300);
    light.position.set(0, 0, 0);
    return light;
  }

  public update(deltaTime: number): void {
    this.glowMesh.rotation.y += deltaTime * 0.1;
  }

  public dispose(): void {
    this.moonMesh.geometry.dispose();
    (this.moonMesh.material as THREE.Material).dispose();
    this.glowMesh.geometry.dispose();
    (this.glowMesh.material as THREE.Material).dispose();
  }
}
