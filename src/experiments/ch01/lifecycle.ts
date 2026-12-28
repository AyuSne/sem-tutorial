import { listen } from '../ch05/shared';
export function ready(lab: HTMLElement, action: (key: string) => void, stop = () => {}) {
  lab.classList.add('ready');
  const release = listen(lab, action);
  const observer = new IntersectionObserver((entries) => {
    if (!entries.at(-1)?.isIntersecting) stop();
  });
  observer.observe(lab);
  function hide() {
    if (document.hidden) stop();
  }
  document.addEventListener('visibilitychange', hide);
  return () => {
    stop();
    observer.disconnect();
    release();
    document.removeEventListener('visibilitychange', hide);
  };
}
