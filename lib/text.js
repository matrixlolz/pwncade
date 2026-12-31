// Small helpers for turning text into other forms and back. They work the same in Node.js and in the browser.

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** 'hé' -> Uint8Array [104, 195, 169] */
export const toBytes = text => encoder.encode(text);

/** Uint8Array [104, 105] -> 'hi' */
export const fromBytes = bytes => decoder.decode(Uint8Array.from(bytes));

/** Uint8Array [255, 0] -> 'ff00' */
export const toHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

/** 'ff00' -> Uint8Array [255, 0]. Anything that isn't pairs of hex digits gives an empty array. */
export const fromHex = hex =>
  /^([0-9a-f]{2})*$/i.test(hex) ? Uint8Array.from(hex.match(/../g) ?? [], pair => parseInt(pair, 16)) : new Uint8Array();

/** 'hi' -> 'aGk=' */
export const toBase64 = text => btoa(String.fromCharCode(...toBytes(text)));

/** 'aGk=' -> 'hi'. Text that isn't base64 gives ''. */
export function fromBase64(base64) {
  try {
    return fromBytes(Uint8Array.from(atob(base64), char => char.charCodeAt(0)));
  } catch {
    return '';
  }
}
