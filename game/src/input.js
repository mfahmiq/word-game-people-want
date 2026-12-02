// Input: keyboard and mouse, one place. Keys type letters straight into the
// tray (only letters the cauldron actually holds), Enter brews, Backspace
// takes the last letter back, Escape pauses. Clicks land on tiles, the tray,
// the brew button, or the on-screen buttons; the renderer owns the hit areas.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_BACK = 'back';
export const ACTION_BREW = 'brew';

export function createInput(canvas, onKey, onClick) {
  const keyHandler = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      onKey(ACTION_CONFIRM, null);
    } else if (key === 'Escape' || key.toLowerCase() === 'p') {
      onKey(ACTION_PAUSE, null);
    } else if (key === 'Backspace') {
      event.preventDefault();
      onKey(ACTION_BACK, null);
    } else if (/^[a-zA-Z]$/.test(key)) {
      onKey('letter', key.toLowerCase());
    }
  };
  const clickHandler = (event) => {
    const rect = canvas.getBoundingClientRect();
    onClick(event.clientX - rect.left, event.clientY - rect.top);
  };
  window.addEventListener('keydown', keyHandler);
  canvas.addEventListener('click', clickHandler);
  return {
    destroy() {
      window.removeEventListener('keydown', keyHandler);
      canvas.removeEventListener('click', clickHandler);
    },
  };
}
