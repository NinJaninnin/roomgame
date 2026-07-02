import os
import base64

img_dir = "d:/roomgame/img"
out_file = "d:/roomgame/js/assets.js"

# mapping keys to match what's in game.js exactly
key_mapping = {
    'background_00.png': 'bg',
    'room_00.png': 'room',
    'uibox_00.png': 'uibox',
    'object_00.png': 'obj_00',
    'object_01.png': 'obj_01',
    'object_02.png': 'obj_02',
    'object_03.png': 'obj_03',
    'object_04.png': 'obj_04',
    'object_05.png': 'obj_05',
    'object_06.png': 'obj_06',
    'object_07.png': 'obj_07',
    'object_08_dog.png': 'obj_08',
    'object_09_cat.png': 'obj_09'
}

with open(out_file, "w", encoding='utf-8') as out:
    out.write("const gameAssets = {\n")
    for file in os.listdir(img_dir):
        if file in key_mapping:
            key = key_mapping[file]
            path = os.path.join(img_dir, file)
            with open(path, "rb") as f:
                encoded = base64.b64encode(f.read()).decode('utf-8')
                out.write(f"  '{key}': 'data:image/png;base64,{encoded}',\n")
    out.write("};\n")

print(f"Generated {out_file} successfully!")
