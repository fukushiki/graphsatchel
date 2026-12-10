"""Match Japanese translations to the English narration's measured sentence times."""
from pathlib import Path
import json
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';tr=json.loads((B/'briefs/launch-subtitles-ja.json').read_text())
def stamp(sec):
 ms=round(sec*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}'
for film in json.loads((O/'guides-timing.json').read_text()):
 rows=[]
 for item in film['items']:
  translations=tr[item['clip']];assert len(translations)==len(item['marks']),item['clip']
  for i,mark in enumerate(item['marks']):
   start=item['start']/30+.3+mark['time']/1000
   end=item['start']/30+.3+(item['marks'][i+1]['time']/1000 if i+1<len(item['marks']) else item['speechSeconds'])
   rows.append(f'{stamp(start)} --> {stamp(end)}\n{translations[i]}')
 (O/f'graphsatchel-{film["id"]}-guide-en-v1.ja.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(rows)+'\n')
en=json.loads((B/'src/en-v2-generated.json').read_text());ja={s['id']:s for s in json.loads((B/'src/v18-generated.json').read_text())['scenes']};rows=[]
for scene in en['scenes']:
 for i,cue in enumerate(scene['cues']):
  text=ja[scene['id']]['cues'][i]['text']
  if scene['id']=='meaning' and i==1:text='対応する番号と色で、図のサーバー・ケーブル・接続パネルと、実際のローカル画面を結びます。'
  rows.append(f'{stamp((scene["start"]+cue["start"])/30)} --> {stamp((scene["start"]+cue["start"]+cue["frames"])/30)}\n{text}')
for style in ['calm','energetic']:(O/f'graphsatchel-demo-en-{style}-v3.ja.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(rows)+'\n')
print('Prepared Japanese caption tracks for four exports')

# English accessibility captions for the newly voiced Japanese guides.
english={item['clip']:item for film in json.loads((O/'guides-timing.json').read_text()) for item in film['items']}
if (O/'guides-timing-ja.json').exists():
 for film in json.loads((O/'guides-timing-ja.json').read_text()):
  rows=[]
  for item in film['items']:
   source=english[item['clip']]['marks'];assert len(source)==len(item['marks'])
   for i,cue in enumerate(item['marks']):
    start=item['start']/30+.3+cue['time']/1000;end=item['start']/30+.3+(item['marks'][i+1]['time']/1000 if i+1<len(item['marks']) else item['speechSeconds'])
    rows.append(f'{stamp(start)} --> {stamp(end)}\n{source[i]["value"]}')
  (O/f'graphsatchel-{film["id"]}-guide-ja-v1.en.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(rows)+'\n')
 rows=[]
 for scene in ja.values():
  original=next(x for x in en['scenes'] if x['id']==scene['id'])
  for i,cue in enumerate(scene['cues']):
   text=original['cues'][i]['text']
   if scene['id']=='meaning' and i==1:text='Locations, components, and connections can all be explored through the same equipment model.'
   rows.append(f'{stamp((scene["start"]+cue["start"])/30)} --> {stamp((scene["start"]+cue["start"]+cue["frames"])/30)}\n{text}')
 for style in ['calm','energetic']:(O/f'graphsatchel-demo-ja-{style}-v1.en.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(rows)+'\n')
