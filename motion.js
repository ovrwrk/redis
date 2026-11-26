/* Timings from widget sprite 2725:12607: 15ms hold + 10ms dissolve;
   3s at the end of idle/look; hover advances every 100ms. */
((root) => {
  const makeFrames = (series, count, name = series) => Array.from({length:count}, (_, i) => `assets/sequence/widget/${series}/series=${name}, frame=${String(i + 1).padStart(2,'0')}.png`);
  const frames = {idle:makeFrames('idle',16),look:makeFrames('look',24,'2'),hover:makeFrames('hover',9)};
  const timing = {frame:25,pause:3060,hover:100};
  function createPlayer({render, state = () => {}, now = () => performance.now(), request = fn => requestAnimationFrame(fn), cancel = id => cancelAnimationFrame(id)}) {
    let raf = 0, current = 'stopped', epoch = 0, last = -1;
    function paint(index) { if (index !== last) { render(current,index); last = index; } }
    function begin(key) { if (raf) cancel(raf); current = key; epoch = now(); last = -1; state(key); paint(0); raf = request(tick); }
    function tick(time) {
      raf = 0;
      const step = current === 'hover' ? timing.hover : timing.frame;
      const end = (frames[current].length - 1) * step;
      const elapsed = time - epoch;
      paint(Math.min(frames[current].length - 1, Math.floor(elapsed / step)));
      if (current !== 'hover' && elapsed >= end + timing.pause) { begin(current === 'idle' ? 'look' : 'idle'); return; }
      if (current !== 'hover' || elapsed < end) raf = request(tick);
    }
    return {
      start() { begin('idle'); },
      hover() { if (current !== 'hover') begin('hover'); },
      leave() { if (current === 'hover') begin('idle'); },
      stop() { if (raf) cancel(raf); raf = 0; current = 'stopped'; },
      getState() { return current; }
    };
  }
  const api = {frames,timing,createPlayer};
  if (typeof module !== 'undefined') module.exports = api;
  else root.RedisMotion = api;
})(typeof window === 'undefined' ? globalThis : window);
