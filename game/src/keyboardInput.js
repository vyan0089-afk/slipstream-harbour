// Keyboard + on-screen touch buttons, merged into one drive state.
// Keys: arrows/WASD drive, SPACE boost, P pause, M mute, R restart, Enter start.
export function makeKeyboardInput() {
  return {
    keys: new Set(),
    touch: { left: false, right: false, gas: false, brake: false, boost: false },
    pressed: new Set(), // edge-triggered keys, consumed by main.js each frame
  };
}

export function attachKeyboardInput(input, onPause, onMute, onRestart, onConfirm, onBack) {
  const keyName = (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ') return 'space';
    return key;
  };
  window.addEventListener('keydown', (event) => {
    const key = keyName(event);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space'].includes(key)) event.preventDefault();
    if (!event.repeat) {
      input.pressed.add(key);
      if (key === 'p' && onPause) onPause();
      if (key === 'm' && onMute) onMute();
      if (key === 'r' && onRestart) onRestart();
      if (key === 'enter' && onConfirm) onConfirm();
      if (key === 'escape' && onBack) onBack();
    }
    input.keys.add(key);
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(keyName(event));
  });
  window.addEventListener('blur', () => input.keys.clear());
}

/** Current drive input from keys or touch buttons. */
export function readDriveInput(input) {
  const keys = input.keys;
  const touch = input.touch;
  const left = keys.has('arrowleft') || keys.has('a') || touch.left;
  const right = keys.has('arrowright') || keys.has('d') || touch.right;
  const gas = keys.has('arrowup') || keys.has('w') || touch.gas;
  const brake = keys.has('arrowdown') || keys.has('s') || touch.brake;
  const boost = keys.has('space') || touch.boost;
  return {
    throttle: gas ? 1 : 0,
    brake: brake ? 1 : 0,
    steer: (left ? -1 : 0) + (right ? 1 : 0),
    boost,
  };
}

/** Wire a DOM button (by id) to a touch flag, for mouse and touch play. */
export function attachTouchButton(input, buttonId, flag) {
  const button = document.getElementById(buttonId);
  if (!button) return;
  const down = (event) => { event.preventDefault(); input.touch[flag] = true; };
  const up = (event) => { event.preventDefault(); input.touch[flag] = false; };
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointerup', up);
  button.addEventListener('pointerleave', up);
  button.addEventListener('pointercancel', up);
}
