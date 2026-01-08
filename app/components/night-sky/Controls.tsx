'use client';

import { useState } from 'react';

export interface ControlsProps {
  onDriftSpeedChange?: (speed: number) => void;
  onCameraDriftToggle?: (enabled: boolean) => void;
  initialDriftSpeed?: number;
  initialCameraDrift?: boolean;
}

export function Controls({
  onDriftSpeedChange,
  onCameraDriftToggle,
  initialDriftSpeed = 0.05,
  initialCameraDrift = true,
}: ControlsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [driftSpeed, setDriftSpeed] = useState(initialDriftSpeed);
  const [cameraDrift, setCameraDrift] = useState(initialCameraDrift);

  const handleDriftSpeedChange = (value: number) => {
    setDriftSpeed(value);
    onDriftSpeedChange?.(value);
  };

  const handleCameraDriftToggle = () => {
    const newValue = !cameraDrift;
    setCameraDrift(newValue);
    onCameraDriftToggle?.(newValue);
  };

  return (
    <div className="absolute bottom-4 left-4 z-10">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white rounded-lg transition-colors duration-200 border border-white/20 text-sm font-medium"
        aria-label="Toggle controls"
      >
        {isOpen ? 'Hide Controls' : 'Show Controls'}
      </button>

      {isOpen && (
        <div className="mt-2 p-4 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 min-w-[250px]">
          <h3 className="text-white font-medium mb-3">Scene Controls</h3>

          <div className="space-y-4">
            <div>
              <label className="flex items-center justify-between text-white text-sm mb-2">
                <span>Camera Drift</span>
                <button
                  onClick={handleCameraDriftToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    cameraDrift ? 'bg-blue-500' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      cameraDrift ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            </div>

            <div>
              <label className="text-white text-sm mb-2 block">
                Drift Speed: {driftSpeed.toFixed(2)}
              </label>
              <input
                type="range"
                min="0"
                max="0.2"
                step="0.01"
                value={driftSpeed}
                onChange={(e) => handleDriftSpeedChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500"
                disabled={!cameraDrift}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
