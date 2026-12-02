export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

const STORAGE_KEY = 'omnivision_preferred_camera_id';
const VIRTUAL_CAMERA_REGEX = /(iriun|obs\s*virtual|manycam|snap\s*camera|xsplit|droidcam|epoccam|virtual)/i;

export function getPreferredCameraId(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setPreferredCameraId(deviceId: string) {
  try {
    if (deviceId) {
      localStorage.setItem(STORAGE_KEY, deviceId);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('omnivision:camera-changed', { detail: deviceId }));
    }
  } catch {
    // ignore
  }
}

export function buildVideoConstraints(preferredId?: string): MediaTrackConstraints {
  const id = preferredId || getPreferredCameraId();
  if (id) {
    return {
      deviceId: { ideal: id },
      width: { ideal: 640 },
      height: { ideal: 480 }
    };
  }
  return {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user'
  };
}

export async function listVideoCameras(): Promise<CameraDeviceInfo[]> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    return [];
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices
      .filter((d) => d.kind === 'videoinput')
      .map((d, idx) => ({
        deviceId: d.deviceId,
        label: d.label || `Camera ${idx + 1}`
      }));
  } catch {
    return [];
  }
}

/**
 * Opens the user-selected camera if set; otherwise automatically skips
 * virtual cameras (Iriun, OBS Virtual Camera, etc.) in favor of the
 * built-in / physical webcam when available.
 */
export async function openPreferredCameraStream(): Promise<MediaStream> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Webcam API unavailable in this browser context.');
  }

  let selectedId = getPreferredCameraId();

  if (!selectedId) {
    const cameras = await listVideoCameras();
    const physicalCam = cameras.find(
      (c) => c.deviceId && c.label && !VIRTUAL_CAMERA_REGEX.test(c.label)
    );
    if (physicalCam) {
      selectedId = physicalCam.deviceId;
      setPreferredCameraId(selectedId);
    }
  }

  try {
    return await navigator.mediaDevices.getUserMedia({
      video: buildVideoConstraints(selectedId),
      audio: false
    });
  } catch (err) {
    // Fallback to any available default camera if specific deviceId fails
    if (selectedId) {
      return await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
    }
    throw err;
  }
}
