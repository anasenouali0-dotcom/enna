'use client';

import { useState } from 'react';
import { NightSkyVisualization } from '../components/night-sky';
import { Controls } from '../components/night-sky/Controls';

export default function WithControlsPage() {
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
        initialDriftSpeed={driftSpeed}
        initialCameraDrift={cameraDrift}
      />
    </div>
  );
}
