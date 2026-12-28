import type { response } from '../../physics/imaging/response';
import type { acquire } from '../../physics/imaging/scan';
import type { diagnose } from '../../physics/imaging/metrology';
import type { bseImage } from '../../physics/segmented-bse';
import type { bseGrid } from '../../physics/imaging/sampling';
type Tasks = { bseImage: typeof bseImage; bseGrid: typeof bseGrid; response: typeof response; acquire: typeof acquire; diagnose: typeof diagnose };
// 每站只保留最新请求。密集计算时直接终止被替代的工作线程。
export function compute<K extends keyof Tasks>(
  lab: HTMLElement,
  task: K,
  accept: (result: ReturnType<Tasks[K]> | undefined) => void,
) {
  let worker: Worker | undefined,
    revision = 0,
    visible = false,
    input: Parameters<Tasks[K]>[0],
    key = '',
    finished = '',
    timer: ReturnType<typeof setTimeout>;
  function cancel() {
    clearTimeout(timer);
    revision++;
    worker?.terminate();
    worker = undefined;
  }
  function fail() {
    cancel();
    lab.classList.remove('ready');
    const message = lab.querySelector('.l5-fallback small')!;
    message.textContent = '当前计算不可用，显示默认条件的静态示例。';
  }
  function run() {
    if (!visible || !input || !key || key === finished) return;
    const id = revision;
    timer = setTimeout(() => {
      try {
        worker = new Worker(new URL('../../workers/imaging.worker.ts', import.meta.url), {
          type: 'module',
        });
        worker.onerror = () => {
          if (id === revision) fail();
        };
        worker.onmessage = ({ data }) => {
          if (data.revision !== revision) return;
          if (data.error) {
            fail();
            return;
          }
          finished = key;
          accept(data.result);
          worker?.terminate();
          worker = undefined;
        };
        worker.postMessage({ revision: id, task, input });
      } catch {
        fail();
      }
    }, 70);
  }
  const io = new IntersectionObserver((entries) => {
    const showing = entries.at(-1)!.isIntersecting;
    if (showing === visible) return;
    visible = showing;
    if (visible) run();
    else cancel();
  });
  io.observe(lab);
  return {
    request(next: Parameters<Tasks[K]>[0]) {
      const newKey = JSON.stringify(next);
      if (newKey === key) return;
      key = newKey;
      input = next;
      finished = '';
      cancel();
      accept(undefined);
      run();
    },
    reset() {
      cancel();
      key = finished = '';
    },
    destroy() {
      io.disconnect();
      cancel();
    },
  };
}
