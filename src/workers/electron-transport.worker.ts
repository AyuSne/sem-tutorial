import { volumeData } from '../physics/electron-transport/volume.ts';
import { simulation } from '../physics/electron-transport/transport.ts';
import { modelVersion } from '../physics/electron-transport/model.ts';
import { protocolVersion, type Job, type Result } from './transport-protocol.ts';

let current: Job | null = null;
self.onmessage = ({ data: job }: MessageEvent<Job | null>) => {
  current = job;
  if (!job) return;
  const send = (result: Result) => self.postMessage(result);
  const fail = () => send({ ...job, phase: 'error', message: '计算未完成，请恢复原例。' });
  try {
    if (job.modelVersion !== modelVersion || job.protocolVersion !== protocolVersion) return fail();
    const sim = simulation(job.input);
    if (job.volume) sim.stats.volume = volumeData();
    function next() {
      if (job !== current) return;
      try {
        const stats = sim.run(Math.min(job!.target, sim.stats.count + 128));
        if (stats.failed || stats.layers[0].overflow > 0) return fail();
        const done = stats.count === job!.target;
        if (done || stats.count === 256 || stats.count === 4096)
          send({ ...job!, phase: done ? 'complete' : 'preview', stats });
        if (!done) setTimeout(next, 0);
      } catch {
        fail();
      }
    }
    next();
  } catch {
    fail();
  }
};
