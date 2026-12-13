# 影片用日語片段合成（圖表內容、說明裡的日語）：Open JTalk＋HTS Voice Mei，輸出 48 kHz WAV
# 用法：python scripts/videos/ja.py <清單.json>，清單為 [{"say": "…", "out": "路徑.wav"}]
import json, sys
import pyopenjtalk as j, soundfile as sf
for it in json.load(open(sys.argv[1], encoding="utf8")):
    wave, hz = j.tts(it["say"])
    sf.write(it["out"], wave.astype("int16"), hz, subtype="PCM_16")
