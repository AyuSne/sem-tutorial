import { focusImage } from '@/physics/aberration/focus-image';
import type { ProbeOpticalSpec } from '@/physics/aberration/psf';

self.onmessage = ({ data }: { data: { id: number; spec: ProbeOpticalSpec } }) => {
  self.postMessage({ id: data.id, result: focusImage(data.spec) });
};
