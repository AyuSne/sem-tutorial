import { response } from '../physics/imaging/response';
import { acquire } from '../physics/imaging/scan';
import { diagnose } from '../physics/imaging/metrology';
import { bseImage } from '../physics/segmented-bse';
import { bseGrid } from '../physics/imaging/sampling';
const tasks = { bseImage, bseGrid, response, acquire, diagnose };
self.onmessage = ({ data: { revision, task, input } }) => {
  try {
    const compute = tasks[task as keyof typeof tasks];
    self.postMessage({ revision, result: compute(input) });
  } catch {
    self.postMessage({ revision, error: true });
  }
};
