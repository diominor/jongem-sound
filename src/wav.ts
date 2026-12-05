/** Mono 16-bit PCM WAV, for listening outside a browser or for an engine that wants a file. */
export function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }
  return bytes;
}

export interface SoundStats {
  seconds: number;
  /** Loudest sample, 0 to 1. At 1 the sound clips. */
  peak: number;
  /** Average level, 0 to 1. Near 0 means it is close to silent. */
  rms: number;
}

/** Numbers to check a sound by when nobody is there to listen. */
export function soundStats(samples: Float32Array, sampleRate: number): SoundStats {
  let peak = 0;
  let sum = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample));
    sum += sample * sample;
  }
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return {
    seconds: round(samples.length / sampleRate),
    peak: round(peak),
    rms: round(Math.sqrt(sum / Math.max(1, samples.length))),
  };
}
