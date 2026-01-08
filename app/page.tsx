'use client';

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
