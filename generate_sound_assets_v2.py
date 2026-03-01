import wave
import math
import struct
import base64
import os

def generate_tone(frequency=440.0, duration=0.5, volume=0.5, sample_rate=44100):
    n_samples = int(sample_rate * duration)
    data = bytearray()
    for i in range(n_samples):
        t = float(i) / sample_rate
        val = int(32767.0 * volume * math.sin(2.0 * math.pi * frequency * t))
        data.extend(struct.pack('<h', val))
    return data

def generate_full_wav_base64(frequency, duration_sec):
    pcm_data = generate_tone(frequency, duration_sec)
    
    filename = 'temp_gen.wav'
    with wave.open(filename, 'w') as obj:
        obj.setnchannels(1) # mono
        obj.setsampwidth(2) # 16-bit
        obj.setframerate(44100)
        obj.writeframes(pcm_data)
        
    with open(filename, 'rb') as f:
        wav_bytes = f.read()
    
    os.remove(filename)
    return base64.b64encode(wav_bytes).decode('utf-8')

print("Generating sounds...")

# Ringtone: High repeated beep
# 44100 Hz, 880Hz tone, 2 seconds
ringtone_b64 = generate_full_wav_base64(880.0, 2.0)

# Calling: Lower repeated beep
# 44100 Hz, 440Hz tone, 2 seconds
calling_b64 = generate_full_wav_base64(440.0, 2.0)

js_content = f"""// Auto-generated sound assets
export const RINGTONE_DATA = "data:audio/wav;base64,{ringtone_b64}";
export const CALLING_SOUND_DATA = "data:audio/wav;base64,{calling_b64}";
"""

with open('/srv/duduang/src/utils/soundAssets.js', 'w') as f:
    f.write(js_content)

print("Done.")
