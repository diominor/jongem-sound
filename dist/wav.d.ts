/** Mono 16-bit PCM WAV, for listening outside a browser or for an engine that wants a file. */
export declare function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array;
export interface SoundStats {
    seconds: number;
    /** Loudest sample, 0 to 1. At 1 the sound clips. */
    peak: number;
    /** Average level, 0 to 1. Near 0 means it is close to silent. */
    rms: number;
}
/** Numbers to check a sound by when nobody is there to listen. */
export declare function soundStats(samples: Float32Array, sampleRate: number): SoundStats;
