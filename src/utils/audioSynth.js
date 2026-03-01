// Utility to generate sounds using Web Audio API (No files required)

let audioCtx = null;
let activeOscillators = []; // Track active sounds to stop them

const getAudioContext = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
};

// Play a digital ringtone pattern (Trim-trim... Trim-trim...)
export const playRingtone = () => {
    try {
        const ctx = getAudioContext();

        // Setup master gain (volume)
        const masterGain = ctx.createGain();
        masterGain.connect(ctx.destination);
        masterGain.gain.value = 0.3; // Volume 30%

        const oscillators = [];

        // Create a rhythmic pattern loop
        const startTime = ctx.currentTime;
        const loopLength = 2.5; // Seconds per loop

        // We will schedule 10 loops (25 seconds max ring time)
        for (let i = 0; i < 10; i++) {
            const loopStart = startTime + (i * loopLength);

            // Beep 1
            createBeep(ctx, masterGain, loopStart, 880, 'sine');
            // Beep 2
            createBeep(ctx, masterGain, loopStart + 0.1, 880, 'sine');

            // Beep 3 (Double Tone)
            createBeep(ctx, masterGain, loopStart + 0.4, 880, 'sine');
            createBeep(ctx, masterGain, loopStart + 0.5, 880, 'sine');
        }

        const stop = () => {
            masterGain.disconnect();
            activeOscillators = activeOscillators.filter(o => !oscillators.includes(o));
        };

        return { stop };

    } catch (e) {
        console.error("Audio Synth Error:", e);
        return { stop: () => { } };
    }
};

// Play a calling sound (Tuuuuu..... Tuuuuu.....)
export const playCallingSound = () => {
    try {
        const ctx = getAudioContext();

        const masterGain = ctx.createGain();
        masterGain.connect(ctx.destination);
        masterGain.gain.value = 0.2;

        const startTime = ctx.currentTime;
        const loopLength = 2.0;

        // Schedule 15 loops
        for (let i = 0; i < 15; i++) {
            const loopStart = startTime + (i * loopLength);
            // Long beep (1 second duration)
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, loopStart); // 440Hz (Standard dial tone)

            const envelope = ctx.createGain();
            envelope.connect(masterGain);

            osc.connect(envelope);
            osc.start(loopStart);
            osc.stop(loopStart + 1.0); // Play for 1 sec, silence for 1 sec

            // Fade in/out to avoid clicking
            envelope.gain.setValueAtTime(0, loopStart);
            envelope.gain.linearRampToValueAtTime(1, loopStart + 0.1);
            envelope.gain.setValueAtTime(1, loopStart + 0.9);
            envelope.gain.linearRampToValueAtTime(0, loopStart + 1.0);
        }

        const stop = () => {
            masterGain.disconnect();
        };

        return { stop };

    } catch (e) {
        console.error("Audio Synth Error:", e);
        return { stop: () => { } };
    }
};

// Helper: Create a single short beep
function createBeep(ctx, output, startTime, freq, type) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    const env = ctx.createGain();
    env.connect(output);

    // Short envelope (0.08s)
    osc.connect(env);
    osc.start(startTime);
    osc.stop(startTime + 0.08);

    env.gain.setValueAtTime(0, startTime);
    env.gain.linearRampToValueAtTime(1, startTime + 0.01);
    env.gain.setValueAtTime(1, startTime + 0.07);
    env.gain.linearRampToValueAtTime(0, startTime + 0.08);
}
