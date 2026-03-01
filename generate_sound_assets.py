import wave
import math
import struct
import base64
import os

def generate_tone(frequency=440.0, duration=0.5, volume=0.5, sample_rate=22050):
    n_samples = int(sample_rate * duration)
    data = bytearray()
    for i in range(n_samples):
        t = float(i) / sample_rate
        val = int(32767.0 * volume * math.sin(2.0 * math.pi * frequency * t))
        data.extend(struct.pack('<h', val))
    return data

def create_wav_base64(frequency, duration_sec):
    # Generate PCM data
    pcm_data = generate_tone(frequency, duration_sec)
    
    # Write to temporary file
    filename = 'temp.wav'
    with wave.open(filename, 'w') as obj:
        obj.setnchannels(1) # mono
        obj.setsampwidth(2) # 16-bit
        obj.setframerate(22050)
        obj.writeframes(pcm_data)
        
    # Read and encode
    with open(filename, 'rb') as f:
        wav_bytes = f.read()
    
    b64 = base64.b64encode(wav_bytes).decode('utf-8')
    os.remove(filename)
    return f"data:audio/wav;base64,{b64}"

# Generate RINGTONE (High pitch repeating) - We'll simulate loop in frontend or just make it longer
# 2 second beep
print("generating ringtone...")
ringtone_b64 = create_wav_base64(880.0, 1.0) 

# Generate CALLING (Lower pitch)
print("generating calling...")
calling_b64 = create_wav_base64(440.0, 1.0)

# Write to JS file
js_content = f"""
export const RINGTONE_DATA = "{ringtone_b64}";
export const CALLING_SOUND_DATA = "{calling_b64}";
"""

with open('/srv/duduang/src/utils/soundAssets.js', 'w') as f:
    f.write(js_content)

print("Created /srv/duduang/src/utils/soundAssets.js")
