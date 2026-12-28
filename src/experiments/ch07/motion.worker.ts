import { movement } from '../../physics/environment/conditions';
self.onmessage = ({ data }: { data: Parameters<typeof movement> }) => {
  self.postMessage(movement(...data));
};
