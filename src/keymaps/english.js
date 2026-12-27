// US QWERTY physical layout geometry, finger color classes, and English key helpers.

export const FINGER_LEGEND = [
  { id: 'l-pinky', label: 'Left Pinky', short: 'L5' },
  { id: 'l-ring', label: 'Left Ring', short: 'L4' },
  { id: 'l-middle', label: 'Left Middle', short: 'L3' },
  { id: 'l-index', label: 'Left Index', short: 'L2' },
  { id: 'thumb', label: 'Thumb', short: 'T' },
  { id: 'r-index', label: 'Right Index', short: 'R2' },
  { id: 'r-middle', label: 'Right Middle', short: 'R3' },
  { id: 'r-ring', label: 'Right Ring', short: 'R4' },
  { id: 'r-pinky', label: 'Right Pinky', short: 'R5' }
];

// Standard 5-row US QWERTY keyboard geometry.
// `normal` / `shift` store the US QWERTY character emitted when pressing that key.
export const QWERTY_ROWS = [
  [
    { code: 'Backquote', normal: '`', shift: '~', finger: 'l-pinky', hand: 'L', width: 1 },
    { code: 'Digit1', normal: '1', shift: '!', finger: 'l-pinky', hand: 'L', width: 1 },
    { code: 'Digit2', normal: '2', shift: '@', finger: 'l-ring', hand: 'L', width: 1 },
    { code: 'Digit3', normal: '3', shift: '#', finger: 'l-middle', hand: 'L', width: 1 },
    { code: 'Digit4', normal: '4', shift: '$', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'Digit5', normal: '5', shift: '%', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'Digit6', normal: '6', shift: '^', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'Digit7', normal: '7', shift: '&', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'Digit8', normal: '8', shift: '*', finger: 'r-middle', hand: 'R', width: 1 },
    { code: 'Digit9', normal: '9', shift: '(', finger: 'r-ring', hand: 'R', width: 1 },
    { code: 'Digit0', normal: '0', shift: ')', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'Minus', normal: '-', shift: '_', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'Equal', normal: '=', shift: '+', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'Backspace', label: 'Backspace', special: 'Backspace', finger: 'r-pinky', hand: 'R', width: 2 }
  ],
  [
    { code: 'Tab', label: 'Tab', special: 'Tab', finger: 'l-pinky', hand: 'L', width: 1.5 },
    { code: 'KeyQ', normal: 'q', shift: 'Q', finger: 'l-pinky', hand: 'L', width: 1 },
    { code: 'KeyW', normal: 'w', shift: 'W', finger: 'l-ring', hand: 'L', width: 1 },
    { code: 'KeyE', normal: 'e', shift: 'E', finger: 'l-middle', hand: 'L', width: 1 },
    { code: 'KeyR', normal: 'r', shift: 'R', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'KeyT', normal: 't', shift: 'T', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'KeyY', normal: 'y', shift: 'Y', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'KeyU', normal: 'u', shift: 'U', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'KeyI', normal: 'i', shift: 'I', finger: 'r-middle', hand: 'R', width: 1 },
    { code: 'KeyO', normal: 'o', shift: 'O', finger: 'r-ring', hand: 'R', width: 1 },
    { code: 'KeyP', normal: 'p', shift: 'P', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'BracketLeft', normal: '[', shift: '{', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'BracketRight', normal: ']', shift: '}', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'Backslash', normal: '\\', shift: '|', finger: 'r-pinky', hand: 'R', width: 1.5 }
  ],
  [
    { code: 'CapsLock', label: 'Caps', special: 'CapsLock', finger: 'l-pinky', hand: 'L', width: 1.75 },
    { code: 'KeyA', normal: 'a', shift: 'A', finger: 'l-pinky', hand: 'L', width: 1 },
    { code: 'KeyS', normal: 's', shift: 'S', finger: 'l-ring', hand: 'L', width: 1 },
    { code: 'KeyD', normal: 'd', shift: 'D', finger: 'l-middle', hand: 'L', width: 1 },
    { code: 'KeyF', normal: 'f', shift: 'F', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'KeyG', normal: 'g', shift: 'G', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'KeyH', normal: 'h', shift: 'H', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'KeyJ', normal: 'j', shift: 'J', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'KeyK', normal: 'k', shift: 'K', finger: 'r-middle', hand: 'R', width: 1 },
    { code: 'KeyL', normal: 'l', shift: 'L', finger: 'r-ring', hand: 'R', width: 1 },
    { code: 'Semicolon', normal: ';', shift: ':', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'Quote', normal: '\'', shift: '"', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'Enter', label: 'Enter', special: 'Enter', finger: 'r-pinky', hand: 'R', width: 2.25 }
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', special: 'ShiftLeft', finger: 'l-pinky', hand: 'L', width: 2.25 },
    { code: 'KeyZ', normal: 'z', shift: 'Z', finger: 'l-pinky', hand: 'L', width: 1 },
    { code: 'KeyX', normal: 'x', shift: 'X', finger: 'l-ring', hand: 'L', width: 1 },
    { code: 'KeyC', normal: 'c', shift: 'C', finger: 'l-middle', hand: 'L', width: 1 },
    { code: 'KeyV', normal: 'v', shift: 'V', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'KeyB', normal: 'b', shift: 'B', finger: 'l-index', hand: 'L', width: 1 },
    { code: 'KeyN', normal: 'n', shift: 'N', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'KeyM', normal: 'm', shift: 'M', finger: 'r-index', hand: 'R', width: 1 },
    { code: 'Comma', normal: ',', shift: '<', finger: 'r-middle', hand: 'R', width: 1 },
    { code: 'Period', normal: '.', shift: '>', finger: 'r-ring', hand: 'R', width: 1 },
    { code: 'Slash', normal: '/', shift: '?', finger: 'r-pinky', hand: 'R', width: 1 },
    { code: 'ShiftRight', label: 'Shift', special: 'ShiftRight', finger: 'r-pinky', hand: 'R', width: 2.75 }
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', special: 'Ctrl', finger: 'l-pinky', hand: 'L', width: 1.5 },
    { code: 'AltLeft', label: 'Alt', special: 'AltLeft', finger: 'thumb', hand: 'L', width: 1.5 },
    { code: 'Space', label: 'Space', normal: ' ', shift: ' ', special: 'Space', finger: 'thumb', hand: 'T', width: 6.5 },
    { code: 'AltRight', label: 'Alt', special: 'AltRight', finger: 'thumb', hand: 'R', width: 1.5 },
    { code: 'ControlRight', label: 'Ctrl', special: 'Ctrl', finger: 'r-pinky', hand: 'R', width: 1.5 }
  ]
];

const CHAR_TO_PHYSICAL = new Map();
for (const row of QWERTY_ROWS) {
  for (const key of row) {
    if (key.normal) {
      CHAR_TO_PHYSICAL.set(key.normal, { code: key.code, shift: false, hand: key.hand, finger: key.finger });
    }
    if (key.shift && key.shift !== key.normal) {
      CHAR_TO_PHYSICAL.set(key.shift, { code: key.code, shift: true, hand: key.hand, finger: key.finger });
    }
  }
}

export function getEnglishKeyTarget(ch) {
  if (!ch) return null;
  if (ch === ' ') {
    return { code: 'Space', shift: false, shiftSide: null, alt: false, label: 'Space', finger: 'thumb' };
  }
  const hit = CHAR_TO_PHYSICAL.get(ch);
  if (!hit) return null;
  return {
    code: hit.code,
    shift: hit.shift,
    shiftSide: hit.shift ? (hit.hand === 'L' ? 'ShiftRight' : 'ShiftLeft') : null,
    alt: false,
    label: ch,
    finger: hit.finger
  };
}

export function getEnglishKeyDisplay(keyDef) {
  if (keyDef.special) return { primary: keyDef.label, secondary: '', qwerty: '' };
  const isLetter = /^[a-z]$/.test(keyDef.normal);
  return {
    primary: isLetter ? keyDef.shift : keyDef.normal,
    secondary: isLetter ? '' : keyDef.shift,
    qwerty: ''
  };
}
