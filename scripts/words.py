# 單字閃卡日語音檔（T 開頭）：漢字的讀法和標注的讀音一致時念漢字（重音較準），否則改念讀音
# 用法：python scripts/words.py（先執行 node scripts/content.mjs 產生 src/words.json）
import json, pathlib, re
import pyopenjtalk as j, soundfile as sf
rf = pathlib.Path('scripts/words-ja.json')
rec = json.loads(rf.read_text(encoding='utf8')) if rf.exists() else {}
kanji = re.compile('[\u4e00-\u9fff]')
# 比較讀音時忽略無聲化（大寫母音）與長音寫法（えい＝ええ、おう＝おお）
def sound(s):
    p = ' ' + j.g2p(s).lower() + ' '
    return p.replace(' e i ', ' e e ').replace(' o u ', ' o o ').strip()
# 單獨一個「は」會被當成助詞念成 wa，這類詞固定念漢字
KEEP = {'は'}
for t in json.loads(pathlib.Path('src/words.json').read_text(encoding='utf8'))['topics']:
    for w in t['words']:
        if not w['id'].startswith('T'):
            continue
        say = w['ja']
        if kanji.search(say) and sound(say) != sound(w['kana']) and w['kana'] not in KEEP:
            say = w['kana']
            print('改念讀音：', w['ja'], j.g2p(w['ja']), '→', w['kana'])
        p = pathlib.Path('public/audio', w['id'] + '.mp3')
        if rec.get(w['id']) == say and p.exists():
            continue
        wave, hz = j.tts(say)
        sf.write(p, wave[::2].astype('int16'), hz // 2, bitrate_mode='CONSTANT')
        rec[w['id']] = say
rf.write_text(json.dumps(dict(sorted(rec.items())), ensure_ascii=False, indent=0), encoding='utf8')
