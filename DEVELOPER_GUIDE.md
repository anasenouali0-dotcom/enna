# Developer Guide - Night Sky Visualization

## Quick Start

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
# Open http://localhost:3000
```

### Production Build
```bash
npm run build
npm start
```

## Project Structure

```
app/
├── components/night-sky/
│   ├── NightSkyVisualization.tsx    # Main component
│   ├── Controls.tsx                  # UI controls
│   ├── index.ts                      # Exports
│   ├── types.ts                      # TypeScript types
│   └── utils/
│       ├── NightSkyScene.ts         # Scene manager
│       ├── StarField.ts             # Star system
│       └── Moon.ts                  # Moon rendering
├── page.tsx                         # Main route
└── with-controls/
    └── page.tsx                     # Controls demo
```

## Routes

- `/` - Night sky with fullscreen toggle
- `/with-controls` - Night sky with interactive controls

## Component API

### NightSkyVisualization

```tsx
<NightSkyVisualization
  width={1920}              // Rendering width
  height={1080}             // Rendering height
  enableCameraDrift={true}  // Enable camera movement
  driftSpeed={0.05}         // Camera drift speed
  className="..."           // Additional CSS classes
/>
```

### Controls

```tsx
<Controls
  onDriftSpeedChange={(speed) => setSpeed(speed)}
  onCameraDriftToggle={(enabled) => setEnabled(enabled)}
  initialDriftSpeed={0.05}
  initialCameraDrift={true}
/>
```

## Customization Guide

### Adjusting Star Count

Edit `app/components/night-sky/utils/NightSkyScene.ts`:

```typescript
this.starField = new StarField({
  starCount: 10000,  // Increase for more stars
  spread: 300,       // Increase for wider distribution
});
```

### Changing Moon Position

Edit `app/components/night-sky/utils/NightSkyScene.ts`:

```typescript
this.moon = new Moon({
  position: new THREE.Vector3(100, 80, -120),  // x, y, z
});
```

### Modifying Background Colors

Edit `app/components/night-sky/utils/NightSkyScene.ts`:

```typescript
const topColor = new THREE.Color(0x000510);     // Top color
const bottomColor = new THREE.Color(0x0a0a20);  // Bottom color
```

### Adjusting Star Sizes

Edit `app/components/night-sky/utils/StarField.ts`:

```typescript
this.config = {
  starCount: 8000,
  minSize: 0.5,      // Minimum star size
  maxSize: 2.5,      // Maximum star size
  minBrightness: 0.3,
  maxBrightness: 1.0,
  spread: 300,
  ...config,
};
```

### Changing Twinkling Speed

Edit `app/components/night-sky/utils/StarField.ts` shader:

```glsl
float twinkle = sin(time * 2.0 + twinkleOffset) * 0.5 + 0.5;
//                       ^^^
// Increase this multiplier for faster twinkling
```

### Modifying Camera Drift Pattern

Edit `app/components/night-sky/utils/NightSkyScene.ts`:

```typescript
const driftX = Math.sin(this.cameraDriftAngle) * 2;        // Amplitude
const driftY = Math.cos(this.cameraDriftAngle * 0.7) * 1.5; // Frequency
```

## Adding New Features

### Example: Adding a Shooting Star

1. Create `ShootingStar.ts` in `utils/`:

```typescript
import * as THREE from 'three';

export class ShootingStar {
  private mesh: THREE.Mesh;
  private velocity: THREE.Vector3;
  
  constructor() {
    const geometry = new THREE.SphereGeometry(0.3, 8, 8);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.velocity = new THREE.Vector3(-50, -30, 0);
  }
  
  public update(deltaTime: number): boolean {
    this.mesh.position.add(
      this.velocity.clone().multiplyScalar(deltaTime)
    );
    // Return false when off-screen
    return this.mesh.position.length() < 1000;
  }
  
  public getMesh(): THREE.Mesh {
    return this.mesh;
  }
  
  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
```

2. Add to `NightSkyScene.ts`:

```typescript
import { ShootingStar } from './ShootingStar';

export class NightSkyScene {
  private shootingStars: ShootingStar[] = [];
  
  private update(deltaTime: number): void {
    // Existing update code...
    
    // Update shooting stars
    this.shootingStars = this.shootingStars.filter(star => {
      const isAlive = star.update(deltaTime);
      if (!isAlive) {
        this.scene.remove(star.getMesh());
        star.dispose();
      }
      return isAlive;
    });
    
    // Randomly spawn new shooting stars
    if (Math.random() < 0.01) {
      const star = new ShootingStar();
      this.shootingStars.push(star);
      this.scene.add(star.getMesh());
    }
  }
}
```

### Example: Adding Atmospheric Glow

Add to `NightSkyScene.ts`:

```typescript
private createAtmosphericGlow(): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(500, 32, 32);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(0x1a1a3e) },
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.7 - dot(vNormal, vec3(0, 0, 1.0)), 2.0);
        gl_FragColor = vec4(glowColor, intensity * 0.3);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
  });
  return new THREE.Mesh(geometry, material);
}
```

## Performance Tuning

### High-End Hardware
```typescript
// Increase star count
starCount: 15000

// Increase quality
renderer.setPixelRatio(window.devicePixelRatio);
```

### Low-End Hardware
```typescript
// Decrease star count
starCount: 5000

// Lower quality
renderer.setPixelRatio(1);

// Disable camera drift
enableCameraDrift: false
```

## Debugging

### Enable Stats
```bash
npm install three/examples/jsm/libs/stats.module
```

```typescript
import Stats from 'three/examples/jsm/libs/stats.module';

const stats = new Stats();
document.body.appendChild(stats.dom);

// In animation loop
stats.update();
```

### Console Logging
```typescript
// In NightSkyScene update()
console.log('FPS:', 1 / deltaTime);
console.log('Star count:', this.starField.points.geometry.attributes.position.count);
```

### Chrome DevTools
1. Open DevTools (F12)
2. Go to Performance tab
3. Click Record
4. Interact with visualization
5. Stop recording
6. Analyze frame rates and GPU usage

## Common Issues

### Stars Not Visible
- Check camera position: `camera.position.set(0, 0, 0)`
- Verify star sizes: Increase `maxSize` in StarField config
- Check background color: Should be dark

### Low FPS
- Reduce `starCount`
- Disable `enableCameraDrift`
- Lower `renderer.setPixelRatio(1)`

### Memory Leaks
- Ensure `dispose()` is called in useEffect cleanup
- Check console for "context lost" errors
- Verify all Three.js resources are disposed

## Testing

### Manual Testing Checklist
- [ ] Page loads without errors
- [ ] Stars render and twinkle
- [ ] Moon renders with glow
- [ ] Fullscreen toggle works
- [ ] Window resize maintains aspect ratio
- [ ] Component unmounts without errors
- [ ] No memory leaks after multiple mounts/unmounts

### Browser Testing
- Chrome 120+
- Firefox 121+
- Edge 120+
- Safari 17+

## Build & Deploy

### Production Build
```bash
npm run build
```

### Deploy to Vercel
```bash
vercel deploy
```

### Docker Deployment
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/) (Alternative approach)
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [GLSL Shaders](https://thebookofshaders.com/)

## Support

For issues or questions:
1. Check console for errors
2. Review NIGHT_SKY_README.md
3. Check TypeScript types
4. Profile performance in DevTools
