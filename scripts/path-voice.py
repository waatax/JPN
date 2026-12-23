# 學習路徑音檔。先執行 node scripts/path-audio.mjs。
# 標注讀音與引擎讀法不同時，逐詞改念假名，仍不符就列出來。
import json, pathlib, re
import pyopenjtalk as j, soundfile as sf
H = lambda s: ''.join(chr(ord(c) - 96) if 'ァ' <= c <= 'ヶ' else c for c in s)
ROW = {}
for v, cs in {'あ': 'あかさたなはまやらわがざだばぱゃぁ', 'い': 'いきしちにひみりぎじぢびぴぃ', 'う': 'うくすつぬふむゆるぐずづぶぷゅぅ', 'え': 'えけせてねへめれげぜでべぺぇ', 'お': 'おこそとのほもよろをごぞどぼぽょぉ'}.items():
    for c in cs: ROW[c] = v
def flat(s):
    s = re.sub(r'[^ぁ-んー]', '', H(s)).replace('は', 'わ').replace('へ', 'え').replace('を', 'お').replace('づ', 'ず').replace('ぢ', 'じ')
    out, v = '', None
    for c in s:
        if c == 'ー' or (v and (c == v or (v == 'え' and c == 'い') or (v == 'お' and c == 'う'))): c = 'ー'
        else: v = ROW.get(c)
        out += c
    return out.replace('ー', '')
def say(parts, kana): return ''.join(b if b and i in kana else a for i, (a, b) in enumerate(parts))
def dist(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a):
        p, d[0] = d[0], i + 1
        for k, y in enumerate(b): p, d[k + 1] = d[k + 1], min(d[k + 1] + 1, d[k] + 1, p + (x != y))
    return d[-1]
rf = pathlib.Path('scripts/path-ja.json')
rec = json.loads(rf.read_text(encoding='utf8')) if rf.exists() else {}
bad = 0
for x in json.loads(pathlib.Path('scripts/.cache/path-lines.json').read_text(encoding='utf8')):
    parts, use = x['parts'], set()
    if any(b for _, b in parts):
        goal = flat(''.join(b or a for a, b in parts))
        gap = lambda u: dist(flat(j.g2p(say(parts, u), kana=True)), goal)
        now = gap(use)
        while now:
            best = min((gap(use | {i}), i) for i, (_, b) in enumerate(parts) if b and i not in use) if any(b and i not in use for i, (_, b) in enumerate(parts)) else (now, 0)
            if best[0] >= now: break
            now = best[0]; use.add(best[1])
        if use: print(x['id'], '改念假名：', [parts[i] for i in sorted(use)])
        if now: bad += 1; print('!!', x['id'], say(parts, use), j.g2p(say(parts, use), kana=True))
    text = say(parts, use)
    p = pathlib.Path('public/audio', x['id'] + '.mp3')
    if rec.get(x['id']) == text and p.exists(): continue
    wave, hz = j.tts(text)
    sf.write(p, wave[::2].astype('int16'), hz // 2, bitrate_mode='CONSTANT')
    rec[x['id']] = text
rf.write_text(json.dumps(dict(sorted(rec.items())), ensure_ascii=False, indent=0), encoding='utf8')
print('不符', bad)
