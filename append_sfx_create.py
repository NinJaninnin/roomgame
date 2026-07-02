import base64
import os

filepath = 'd:/roomgame/sfx/sfx_create_0000.wav'
if os.path.exists(filepath):
    with open(filepath, 'rb') as f:
        encoded = base64.b64encode(f.read()).decode('utf-8')

    with open('d:/roomgame/js/assets.js', 'a', encoding='utf-8') as f:
        f.write(f"\ngameAssets['create_sfx'] = 'data:audio/wav;base64,{encoded}';\n")
    print("Added create sound to assets.js")
else:
    print(f"File not found: {filepath}")
