export function scrollToHash(e, hash) {
  if (e) e.preventDefault();

  const targetId = hash.replace('#', '');
  const target = targetId === 'top' ? document.body : document.getElementById(targetId);
  if (!target) return;

  const headerOffset = targetId === 'top' ? 0 : 72;
  const startY = window.scrollY;
  const targetY =
    targetId === 'top'
      ? 0
      : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);

  const distance = targetY - startY;
  const duration = Math.min(700, Math.max(380, Math.abs(distance) * 0.45));
  let startTime = null;

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function step(timestamp) {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', hash);
    }
  }

  requestAnimationFrame(step);
}
