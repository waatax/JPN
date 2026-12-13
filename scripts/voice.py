import json, pathlib, re
import pyopenjtalk as j, soundfile as sf
for c in json.loads(pathlib.Path('src/data.json').read_text(encoding='utf8'))['cards']:
 if c['id'].startswith('T'):continue  # 單字閃卡由 scripts/words.py 產生
 p=pathlib.Path('public/audio',c['id']+'.mp3')
 if p.exists():continue
 s=re.split('[〔（／]',c['ja'])[0].replace('〜','')
 if c['id'].startswith('W'):s={'は':'わ','へ':'え','を':'お','何':'なに'}.get(s,s)
 if not s:continue
 wave,hz=j.tts(s)
 sf.write(p,wave[::2].astype('int16'),hz//2,bitrate_mode='CONSTANT')
# 影片示範音（台詞、替換、單字、加碼句）：音檔、發音（片假名實際讀法）與秒數，供分鏡時間軸使用
# tone：對話第二個角色降幾個半音，讓純聽的觀眾分得出是兩個人
rf=pathlib.Path('scripts/videos/readings.json')
rd=json.loads(rf.read_text(encoding='utf8')) if rf.exists() else {}
for e in json.loads(pathlib.Path('src/videos.json').read_text(encoding='utf8'))['episodes']:
 for l in e['lines']:
  p=pathlib.Path('public/audio',l['id']+'.mp3')
  old=rd.get(l['id'],{})
  if old.get('say')==l['say'] and old.get('v',0)==l['tone'] and p.exists():continue
  wave,hz=j.tts(l['say'],half_tone=float(l['tone']))
  sf.write(p,wave[::2].astype('int16'),hz//2,bitrate_mode='CONSTANT')
  rd[l['id']]={'say':l['say'],'r':j.g2p(l['say'],kana=True),'d':round(len(wave)/hz,2),'v':l['tone']}
rf.write_text(json.dumps(dict(sorted(rd.items())),ensure_ascii=False,indent=0),encoding='utf8')
