import base64

with open('d:/roomgame/bgm/Warm Paws.mp3', 'rb') as f:
    encoded = base64.b64encode(f.read()).decode('utf-8')

with open('d:/roomgame/js/assets.js', 'a', encoding='utf-8') as f:
    f.write(f"\ngameAssets['bgm'] = 'data:audio/mp3;base64,{encoded}';\n")

print("Added bgm to assets.js")
