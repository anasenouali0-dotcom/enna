# Night Sky Visualization - Three.js + React + Next.js

A production-ready, interactive night sky visualization optimized for 1080p projector displays with unlimited FPS rendering.

## Features

### Core Capabilities
- **High-Performance Rendering**: Unlimited FPS with WebGL and Three.js
- **8,000+ Stars**: Procedurally generated starfield with realistic depth variation
- **Realistic Moon**: Shader-based moon with glow effects and surface detail
- **Smooth Animations**: GPU-optimized twinkling effects and camera drift
- **Full-Screen Support**: Built-in fullscreen toggle for projector display
- **Responsive Design**: Maintains aspect ratio across different screen sizes
- **Interactive Controls**: Optional UI for adjusting animation parameters

### Technical Specifications
- **Target Resolution**: 1920×1080 (1080p)
- **Framework**: React 19 + Next.js 16
- **3D Engine**: Three.js (WebGL)
- **Language**: TypeScript
- **Performance**: 60+ FPS consistent (unlimited rendering)
- **Browser Support**: Modern browsers (Chrome, Firefox, Edge)

## Architecture

### Component Structure
```
app/components/night-sky/
├── NightSkyVisualization.tsx    # Main React component wrapper
├── Controls.tsx                  # Optional interactive controls
├── index.ts                      # Public exports
└── utils/
    ├── NightSkyScene.ts         # Scene manager and orchestrator
    ├── StarField.ts             # Star generation and rendering
    └── Moon.ts                  # Moon creation and effects
```

### Key Classes

#### `NightSkyScene`
Manages the entire Three.js scene, including renderer, camera, and animation loop.
- Handles scene initialization and lifecycle
- Manages animation frame requests
- Implements camera drift for immersive experience
- Handles window resize events

#### `StarField`
Generates and manages the procedural starfield.
- Uses `BufferGeometry` for optimal performance
- Implements custom shaders for twinkling effects
- Realistic star distribution using spherical coordinates
- Varying star sizes and colors (blue, white, yellow/orange)

#### `Moon`
Creates a realistic moon with shader-based rendering.
- Custom vertex and fragment shaders
- Glow effect using Fresnel equations
- Point light simulation
- Procedural crater details

## Usage

### Basic Implementation

```tsx
import { NightSkyVisualization } from './components/night-sky';

export default function Home() {
  return (
    <div className="w-screen h-screen overflow-hidden">
      <NightSkyVisualization
        width={1920}
        height={1080}
        enableCameraDrift={true}
        driftSpeed={0.05}
      />
    </div>
  );
}
```

### With Interactive Controls

```tsx
import { useState } from 'react';
import { NightSkyVisualization } from './components/night-sky';
import { Controls } from './components/night-sky/Controls';

export default function WithControls() {
  const [driftSpeed, setDriftSpeed] = useState(0.05);
  const [cameraDrift, setCameraDrift] = useState(true);

  return (
    <div className="w-screen h-screen overflow-hidden relative">
      <NightSkyVisualization
        width={1920}
        height={1080}
        enableCameraDrift={cameraDrift}
        driftSpeed={driftSpeed}
      />
      <Controls
        onDriftSpeedChange={setDriftSpeed}
        onCameraDriftToggle={setCameraDrift}
      />
    </div>
  );
}
```

## Component Props

### NightSkyVisualization

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `width` | `number` | `1920` | Target rendering width in pixels |
| `height` | `number` | `1080` | Target rendering height in pixels |
| `enableCameraDrift` | `boolean` | `true` | Enable smooth camera movement |
| `driftSpeed` | `number` | `0.05` | Speed of camera drift animation |
| `className` | `string` | `''` | Additional CSS classes |

### Controls

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onDriftSpeedChange` | `(speed: number) => void` | - | Callback for drift speed changes |
| `onCameraDriftToggle` | `(enabled: boolean) => void` | - | Callback for camera drift toggle |
| `initialDriftSpeed` | `number` | `0.05` | Initial drift speed value |
| `initialCameraDrift` | `boolean` | `true` | Initial camera drift state |

## Performance Optimization

### Techniques Implemented
1. **Instanced Geometry**: Uses `BufferGeometry` for efficient star rendering
2. **GPU Shaders**: Twinkling and glow effects computed on GPU
3. **Additive Blending**: Optimized transparency for stars and glow
4. **Frustum Culling**: Automatic by Three.js (objects outside view aren't rendered)
5. **High Power Mode**: Renderer configured for maximum performance
6. **Optimized Pixel Ratio**: Capped at 2× to balance quality and performance

### Memory Management
- Proper cleanup in React `useEffect` return function
- Explicit disposal of Three.js geometries and materials
- Cancellation of animation frames on unmount
- Texture and buffer cleanup

## Visual Features

### Star System
- **8,000 Stars**: Procedurally distributed across celestial sphere
- **Depth Variation**: Closer stars are larger and brighter
- **Color Temperature**: Blue (hot), white (medium), yellow/orange (cool)
- **Twinkling Effect**: Sine wave-based oscillation with random offsets
- **Realistic Distribution**: Spherical coordinate system for authentic sky

### Moon
- **Shader-Based Rendering**: Custom GLSL shaders for realistic lighting
- **Surface Detail**: Procedural crater noise
- **Glow Effect**: Fresnel-based halo around the moon
- **Point Light**: Subtle illumination of surrounding space
- **Color**: Warm lunar white (0.95, 0.95, 0.9)

### Background
- **Gradient Sky**: Dark blue to black gradient (0x000510 to 0x0a0a20)
- **Natural Colors**: Matches astronomical night sky palette
- **ACES Tone Mapping**: Film-quality color grading

### Camera & Animation
- **Smooth Drift**: Gentle oscillating movement for immersion
- **Lissajous Curve**: Combined sine/cosine for figure-8 pattern
- **Configurable Speed**: Adjustable via props or controls
- **Optional Static View**: Can disable drift for fixed projection

## Routes

### `/` (Main Route)
Default night sky visualization with full-screen capability.

### `/with-controls`
Enhanced version with interactive controls for adjusting animation parameters.

## Development

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

## Browser Requirements
- WebGL 2.0 support
- ES6+ JavaScript support
- Fullscreen API support (optional, for fullscreen feature)

## Extending the Visualization

### Adding New Celestial Objects
Create a new class similar to `Moon.ts`:

```typescript
import * as THREE from 'three';

export class Planet {
  public mesh: THREE.Mesh;
  
  constructor(config: PlanetConfig) {
    // Implementation
  }
  
  public update(deltaTime: number): void {
    // Animation logic
  }
  
  public dispose(): void {
    // Cleanup
  }
}
```

Then add to `NightSkyScene.ts`:
```typescript
this.planet = new Planet({ /* config */ });
this.scene.add(this.planet.mesh);
```

### Customizing Star Colors
Modify the `generateStars()` method in `StarField.ts`:

```typescript
// Adjust color distribution
if (temperature > 0.9) {
  // Add rare blue-white giants
  colors[i3] = brightness;
  colors[i3 + 1] = brightness * 0.95;
  colors[i3 + 2] = brightness * 1.0;
}
```

### Adding Atmospheric Effects
Create new shader materials with fog or nebula effects:

```typescript
const nebulaShader = new THREE.ShaderMaterial({
  uniforms: { /* ... */ },
  vertexShader: `/* GLSL */`,
  fragmentShader: `/* GLSL */`,
  transparent: true,
  blending: THREE.AdditiveBlending,
});
```

## Troubleshooting

### Low FPS
- Check GPU usage in browser DevTools
- Reduce `starCount` in `StarField` config
- Disable camera drift for static scenes
- Lower pixel ratio in renderer settings

### Stars Not Visible
- Verify background is dark enough
- Check camera position and lookAt target
- Ensure star sizes are appropriate for viewport
- Verify shader compilation (check console)

### Fullscreen Not Working
- User gesture required (must be triggered by button click)
- Check browser permissions
- Verify browser supports Fullscreen API

## Credits
Built with Three.js, React 19, Next.js 16, and TypeScript.
