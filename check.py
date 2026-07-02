import struct, os
for f in os.listdir("img"):
    if f.endswith(".png"):
        with open(f"img/{f}", "rb") as file:
            file.read(16)
            width, height = struct.unpack(">LL", file.read(8))
            print(f"{f}: {width}x{height}")
