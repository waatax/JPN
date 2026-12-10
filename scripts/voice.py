import json, pathlib, re
import pyopenjtalk as j, soundfile as sf
for c in json.loads(pathlib.Path('src/data.json').read_text(encoding='utf8'))['cards']:
 p=pathlib.Path('public/audio',c['id']+'.mp3')
 if p.exists():continue
 s=re.split('[〔（／]',c['ja'])[0].replace('〜','')
 if c['id'].startswith('W'):s={'は':'わ','へ':'え','を':'お','何':'なに'}.get(s,s)
 if not s:continue
 wave,hz=j.tts(s)
 sf.write(p,wave[::2].astype('int16'),hz//2,bitrate_mode='CONSTANT')

