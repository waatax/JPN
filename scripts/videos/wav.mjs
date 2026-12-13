// WAV 工具：讀寫 16-bit PCM、去頭尾靜音、重新取樣（影片混音統一 24 kHz 單聲道）
import fs from "node:fs";

export const RATE = 24000;

export function readWav(file) {
  const b = fs.readFileSync(file);
  let p = 12,
    fmt,
    data;
  while (p + 8 <= b.length) {
    const id = b.toString("ascii", p, p + 4),
      size = b.readUInt32LE(p + 4);
    if (id === "fmt ")
      fmt = {
        ch: b.readUInt16LE(p + 10),
        rate: b.readUInt32LE(p + 12),
        bits: b.readUInt16LE(p + 22),
      };
    if (id === "data")
      data = b.subarray(p + 8, p + 8 + Math.min(size, b.length - p - 8));
    p += 8 + size + (size % 2);
  }
  if (!fmt || !data || fmt.bits !== 16)
    throw new Error("不支援的 WAV：" + file);
  const n = Math.floor(data.length / 2 / fmt.ch),
    out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let c = 0; c < fmt.ch; c++)
      v += data.readInt16LE((i * fmt.ch + c) * 2);
    out[i] = v / fmt.ch / 32768;
  }
  return { rate: fmt.rate, samples: out };
}

export function writeWav(file, samples, rate = RATE) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0, "ascii");
  b.writeUInt32LE(36 + samples.length * 2, 4);
  b.write("WAVEfmt ", 8, "ascii");
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36, "ascii");
  b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++)
    b.writeInt16LE(
      Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))),
      44 + i * 2,
    );
  fs.writeFileSync(file, b);
}

export function resample(samples, from, to = RATE) {
  if (from === to) return samples;
  const n = Math.floor((samples.length * to) / from),
    out = new Float32Array(n),
    k = from / to;
  for (let i = 0; i < n; i++) {
    const x = i * k,
      a = Math.floor(x),
      f = x - a;
    out[i] = (samples[a] || 0) * (1 - f) + (samples[a + 1] || 0) * f;
  }
  return out;
}

// 去頭尾靜音（保留 40 毫秒），並把音量調到一致的 RMS（約 −20 dBFS，峰值不超過 −1 dBFS）
export function tidy(samples, rate = RATE) {
  const th = 0.012,
    keep = Math.round(rate * 0.04);
  let a = 0,
    z = samples.length - 1;
  while (a < z && Math.abs(samples[a]) < th) a++;
  while (z > a && Math.abs(samples[z]) < th) z--;
  const s = samples.slice(
    Math.max(0, a - keep),
    Math.min(samples.length, z + keep),
  );
  let sum = 0,
    peak = 0;
  for (const v of s) {
    sum += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const rms = Math.sqrt(sum / Math.max(1, s.length)),
    g = Math.min(0.1 / Math.max(rms, 1e-4), 0.89 / Math.max(peak, 1e-4));
  for (let i = 0; i < s.length; i++) s[i] *= g;
  return s;
}
