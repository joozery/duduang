import wave
import math
import struct
import os

# Function to generate a real WAV file
def generate_wav_file(filename, freq=440.0, duration=2.0, pattern='pulse'):
    sample_rate = 44100
    n_samples = int(sample_rate * duration)
    
    with wave.open(filename, 'w') as obj:
        obj.setnchannels(1) # Mono
        obj.setsampwidth(2) # 16-bit
        obj.setframerate(sample_rate)
        
        data = bytearray()
        
        for i in range(n_samples):
            t = float(i) / sample_rate
            
            # Sound Synthesis Logic
            if pattern == 'ringtone':
                # Ringtone pattern: Beep-Beep... pause
                # 0-0.1s beep, 0.1-0.2s silence, 0.2-0.3s beep, 0.3-0.6s silence
                cycle = t % 1.0 # 1 second cycle
                if (cycle < 0.1) or (cycle > 0.2 and cycle < 0.3):
                    val = int(32767.0 * 0.5 * math.sin(2.0 * math.pi * 880.0 * t))
                else:
                    val = 0
            else:
                # Calling pattern: Long beep (Tuuuu......)
                # 1.5s beep, 2.5s silence cycle
                cycle = t % 4.0
                if cycle < 1.5:
                     val = int(32767.0 * 0.5 * math.sin(2.0 * math.pi * 420.0 * t))
                else:
                    val = 0
                    
            data.extend(struct.pack('<h', val))
            
        obj.writeframes(data)
    print(f"Generated {filename}")

# Generate simple ringtone.wav (overwrite broken 0 byte file)
print("Fixing ringtone.wav...")
generate_wav_file('/srv/duduang/public/sounds/ringtone.wav', freq=880.0, duration=5.0, pattern='ringtone')

# Note: calling.wav is already 4MB, likely user has their own file. 
# But if you want to regenerate it, uncomment below:
# generate_wav_file('/srv/duduang/public/sounds/calling.wav', freq=420.0, duration=5.0, pattern='calling')

print("Done.")
