import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import {
  CameraDeviceInfo,
  getPreferredCameraId,
  listVideoCameras,
  setPreferredCameraId
} from '../../utils/cameraDevices';

interface CameraSelectorProps {
  onSelectCamera?: (deviceId: string) => void;
  compact?: boolean;
}

export const CameraSelector: React.FC<CameraSelectorProps> = ({ onSelectCamera, compact = false }) => {
  const [cameras, setCameras] = useState<CameraDeviceInfo[]>([]);
  const [selectedId, setSelectedId] = useState<string>(() => getPreferredCameraId());

  const refreshDevices = async () => {
    const list = await listVideoCameras();
    setCameras(list);
  };

  useEffect(() => {
    refreshDevices();
    const onCameraChanged = (e: any) => {
      setSelectedId(e?.detail ?? getPreferredCameraId());
      refreshDevices();
    };
    window.addEventListener('omnivision:camera-changed', onCameraChanged);
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', refreshDevices);
    }
    return () => {
      window.removeEventListener('omnivision:camera-changed', onCameraChanged);
      if (navigator.mediaDevices && navigator.mediaDevices.removeEventListener) {
        navigator.mediaDevices.removeEventListener('devicechange', refreshDevices);
      }
    };
  }, []);

  if (cameras.length <= 1 && compact) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Camera className="w-3.5 h-3.5 text-[#c084fc] shrink-0" />
      <select
        value={selectedId}
        onFocus={refreshDevices}
        onChange={(e) => {
          const val = e.target.value;
          setSelectedId(val);
          setPreferredCameraId(val);
          onSelectCamera?.(val);
        }}
        title="Switch Webcam Source"
        className="bg-black/60 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#7b39fc] max-w-[200px] truncate"
      >
        <option value="">Default Webcam</option>
        {cameras.map((cam) => (
          <option key={cam.deviceId} value={cam.deviceId}>
            {cam.label}
          </option>
        ))}
      </select>
    </div>
  );
};
