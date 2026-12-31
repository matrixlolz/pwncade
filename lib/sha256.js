// SHA-256 and HMAC in plain JavaScript, so that cabinets can use the real thing without any package.
// In your own projects, use the crypto library of your language instead.
import { toBytes, toHex } from './text.js';

// The constants are the first 32 bits of the fractional parts of the roots of the first primes
const primes = [];
for (let n = 2; primes.length < 64; n++) if (primes.every(prime => n % prime)) primes.push(n);
const fraction = root => ((root % 1) * 2 ** 32) >>> 0;
const START = primes.slice(0, 8).map(prime => fraction(Math.sqrt(prime)));
const K = primes.map(prime => fraction(Math.cbrt(prime)));

const rotate = (x, n) => (x >>> n) | (x << (32 - n));

function mixBlock(state, block) {
  const w = [];
  for (let i = 0; i < 16; i++) {
    w[i] = (block[i * 4] << 24) | (block[i * 4 + 1] << 16) | (block[i * 4 + 2] << 8) | block[i * 4 + 3];
  }
  for (let i = 16; i < 64; i++) {
    const s0 = rotate(w[i - 15], 7) ^ rotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
    const s1 = rotate(w[i - 2], 17) ^ rotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
  }
  let [a, b, c, d, e, f, g, h] = state;
  for (let i = 0; i < 64; i++) {
    const t1 = (h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
    const t2 = ((rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
    [h, g, f, e, d, c, b, a] = [g, f, e, (d + t1) | 0, c, b, a, (t1 + t2) | 0];
  }
  return [a, b, c, d, e, f, g, h].map((value, i) => (value + state[i]) | 0);
}

/**
 * The bytes SHA-256 adds to the end of a message before it hashes it:
 * one byte 0x80, then zeros, then the length of the message in bits.
 */
export function padding(length) {
  const zeros = (119 - (length % 64)) % 64;
  const bytes = new Uint8Array(1 + zeros + 8);
  bytes[0] = 0x80;
  new DataView(bytes.buffer).setBigUint64(1 + zeros, BigInt(length) * 8n);
  return bytes;
}

/** Text goes in as UTF-8. Anything else has to be bytes already. */
const bytesOf = data => (typeof data === 'string' ? toBytes(data) : Uint8Array.from(data));

/**
 * SHA-256 as bytes. `from` continues an earlier hash instead of starting a new one:
 * its `state` is the hash so far, and its `length` is how many bytes went into it.
 */
export function sha256Bytes(data, from = { state: START, length: 0 }) {
  const message = bytesOf(data);
  const all = Uint8Array.from([...message, ...padding(from.length + message.length)]);
  let state = from.state;
  for (let i = 0; i < all.length; i += 64) state = mixBlock(state, all.subarray(i, i + 64));
  const out = new DataView(new ArrayBuffer(32));
  state.forEach((value, i) => out.setInt32(i * 4, value));
  return new Uint8Array(out.buffer);
}

/** SHA-256 as a hex string */
export const sha256 = data => toHex(sha256Bytes(data));

/** HMAC with SHA-256, as a hex string: the right way to sign data with a secret key */
export function hmacSha256(key, data) {
  let bytes = bytesOf(key);
  if (bytes.length > 64) bytes = sha256Bytes(bytes);
  const padded = Array.from({ length: 64 }, (_, i) => bytes[i] ?? 0);
  const inner = sha256Bytes([...padded.map(byte => byte ^ 0x36), ...bytesOf(data)]);
  return sha256([...padded.map(byte => byte ^ 0x5c), ...inner]);
}
