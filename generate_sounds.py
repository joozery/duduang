import wave
import math
import struct
import os

def generate_beep(frequency=440.0, duration=1.0, sample_rate=44100, volume=0.5):
    n_samples = int(sample_rate * duration)
    data = bytearray()
    for i in range(n_samples):
        t = float(i) / sample_rate
        val = int(32767.0 * volume * math.sin(2.0 * math.pi * frequency * t))
        data.extend(struct.pack('<h', val))
    return data

def generate_silence(duration=1.0, sample_rate=44100):
    n_samples = int(sample_rate * duration)
    return bytearray(n_samples * 2) # 2 bytes per sample

def save_wav(filename, data, sample_rate=44100):
    with wave.open(filename, 'w') as obj:
        obj.setnchannels(1) # mono
        obj.setsampwidth(2) # 16-bit
        obj.setframerate(sample_rate)
        obj.writeframes(data)
    print(f"Generated {filename}")

# Create output directory
os.makedirs('/srv/duduang/public/sounds', exist_ok=True)

# 1. Ringtone (Incoming Call)
# Classic Phone Ring: High pitch modulation or simple pattern
# Pattern: Beep (2s) - Pause (1s) - Beep (2s) ...
# Freq: ~600Hz
ring_data = bytearray()
beep = generate_beep(frequency=650.0, duration=1.5)
pause = generate_silence(duration=1.0)
# Make it long enough (e.g., 6 seconds loop)
ring_data.extend(beep)
ring_data.extend(pause)
ring_data.extend(beep)
ring_data.extend(pause)

save_wav('/srv/duduang/public/sounds/ringtone.wav', ring_data)

# 2. Calling Sound (Waiting / Dial Tone)
# Standard Dial Tone (Thailand/US): 400Hz + 450Hz (Continuous) -> Wait, "Calling" is usually "Tuuu... Tuuu..."
# Thailand Calling Tone: Beep (1s) - Pause (4s)
# Freq: 400Hz
call_data = bytearray()
call_beep = generate_beep(frequency=400.0, duration=1.0)
call_pause = generate_silence(duration=3.0)

call_data.extend(call_beep)
call_data.extend(call_pause)
# Repeat a few times for the file duration
call_data.extend(call_beep)
call_data.extend(call_pause)

save_wav('/srv/duduang/public/sounds/calling.wav', call_data)
