import { modelVersion, type Input } from '../physics/electron-transport/model.ts';
import type { Accumulator } from '../physics/electron-transport/statistics.ts';

export const protocolVersion = 1;
export type Job = {
  instanceId: string;
  revision: number;
  input: Input;
  target: number;
  volume?: boolean;
  protocolVersion: number;
  modelVersion: string;
};
export type Result = Job &
  ({ phase: 'preview' | 'complete'; stats: Accumulator } | { phase: 'error'; message: string });
export function accept(job: Job, result: Result, count: number) {
  return (
    result.protocolVersion === protocolVersion &&
    result.modelVersion === modelVersion &&
    job.instanceId === result.instanceId &&
    job.revision === result.revision &&
    (result.phase === 'error' || result.stats.count > count)
  );
}
