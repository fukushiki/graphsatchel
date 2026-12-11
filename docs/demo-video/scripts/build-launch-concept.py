"""Refresh UI shots only, retaining the English v2 narration, timing and music.
The second export adds visual emphasis; both copy the exact same AAC stream.
"""
from pathlib import Path
import json, math, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';JA=os.environ.get('CONCEPT_LANG')=='ja';LANG='ja' if JA else 'en';VERSION='v1' if JA else 'v3';A=O/('concept-panels-ja' if JA else 'concept-panels');A.mkdir(exist_ok=True)
LEGACY=B/'out/archive/previous-2026-12-10'
if not LEGACY.exists():LEGACY=B/'out'
FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();SOURCE=LEGACY/('graphsatchel-full-ja-v19.mp4' if JA else 'graphsatchel-full-en-v2.mp4');M=json.loads(((B/'src/v18-generated.json') if JA else (LEGACY/'en-v2-timing.json')).read_text());S={s['id']:s for s in M['scenes']}
F=Path('/System/Library/Fonts/Supplemental');ink='#18334e';muted='#60758c';green='#16866b';blue='#1558d6'
JP_FONT=next(Path('/System/Library/Fonts').glob('*W6.ttc'));JP_REGULAR=next(Path('/System/Library/Fonts').glob('*W3.ttc'))
TRANSLATE={'ACTUAL APP':'実アプリの画面','Morgan prepares the work':'Morganが作業範囲を確認','Alex carries the knowledge for one assigned job.':'Alexが持ち出すのは、担当する1件の作業に必要な知識。','Read it locally with Relate':'端末内のRelateで参照','15 resources. 16 relationships. Reopened from the device.':'15設備リソース・16の関係。端末に保存したグラフを開き直して参照。','Rack R12 / 12–13U':'ラックR12の12〜13U','Follow the saved location relationships to the installed server.':'保存した場所の関係をたどり、サーバーの搭載位置を確認。','Whole facility ontology':'施設全体の設備オントロジー','Alex’s assigned scope':'Alexの作業に許可された範囲','Job + permissions':'作業指示と権限','50 resources · 90 relationships':'全体：50設備リソース・90の関係','15 resources · 16 relationships':'持ち出す範囲：15設備リソース・16の関係','ACTUAL DEMO SCHEMATIC':'実アプリの配線デモ（模式図）','SERVER PORT':'サーバーのポート','CABLE':'ケーブル','OTHER END':'接続先','Server S-12 · NIC 1':'サーバーS-12・NIC 1','Cable C-8':'ケーブルC-8','Patch panel P-3 · Port 7':'接続パネルP-3・Port 7','Equipment model (diagram)':'設備モデルの関係（図）','Actual local graph (enlarged)':'実際のローカルグラフ（拡大）','Server S-12':'サーバーS-12','Patch panel P-3':'接続パネルP-3','Same numbers. Same equipment relationships.':'番号と色で、同じ設備の関係を対応づける。','ONE JOB. THE RIGHT KNOWLEDGE.':'1件の作業に、必要な設備の知識を。','NO NETWORK. KEEP WORKING.':'通信なしでも、点検を続ける。','THE WHOLE FACILITY?':'施設全体から、どこを持ち出す？','TAKE ONLY THIS JOB.':'作業と権限に合う部分だけ。','YOUR GRAPH. ON YOUR DEVICE.':'設備の関係を、端末内へ。','FIND THE RACK.':'ラックと搭載位置を確認。','FOLLOW THE CONNECTION.':'接続の関係をたどる。','SAME RELATIONSHIPS. LOCAL ENGINE.':'同じ設備の関係を、ローカルで。'}
def trans(text):return TRANSLATE.get(text,TRANSLATE.get(text.replace('\n',' '),text)) if JA else text
def font(n,b=False):return ImageFont.truetype(str((JP_FONT if b else JP_REGULAR) if JA else F/('Arial Bold.ttf' if b else 'Arial.ttf')),n)
def draw_label(draw,xy,text,**kwargs):draw.text(xy,trans(text),**kwargs)
def lines(d,text,xy,size,width,color=ink,bold=False):
 x,y=xy;f=font(size,bold);text=trans(text);cjk=any('\u3000'<=ch<='\u9fff' for ch in text)
 for paragraph in text.split('\n'):
  row=''
  for w in (list(paragraph) if cjk else paragraph.split()):
   trial=(row+w) if cjk else (row+' '+w).strip()
   if d.textlength(trial,font=f)>width and row:draw_label(d,(x,y),row,font=f,fill=color);y+=round(size*1.35);row=w
   else:row=trial
  if row:draw_label(d,(x,y),row,font=f,fill=color);y+=round(size*1.35)
 return y
def shot(id,box=None):
 im=Image.open(O/'captures'/id/'after.png').convert('RGB');return im.crop(box) if box else im
def paste_fit(base,im,box):
 x,y,w,h=box;scale=min(w/im.width,h/im.height);r=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS);base.paste(r,(x+(w-r.width)//2,y+(h-r.height)//2))
def panel(id,capture,title,copy,box=None):
 im=Image.new('RGB',(1196,466),'#f4f8ff');d=ImageDraw.Draw(im);d.rounded_rectangle((15,17,803,449),radius=10,fill='white',outline='#d0dce7',width=2);paste_fit(im,shot(capture,box),(22,24,774,418));draw_label(d,(832,65),'ACTUAL APP',font=font(16,True),fill=green);y=lines(d,title,(832,105),30,330,bold=True);lines(d,copy,(832,y+25),22,326,color=muted);im.save(A/(id+'.png'))
panel('assignment','m-overview','Morgan prepares\nthe work','Alex carries the knowledge\nfor one assigned job.',(274,100,1408,840))
panel('local','a-graph','Read it locally\nwith Relate','15 resources.\n16 relationships.\nReopened from the device.')
panel('locate','a-position','Rack R12 / 12–13U','Follow the saved location\nrelationships to the\ninstalled server.',(302,362,883,714))
# Replace the old tablet transfer insert with two actual views of the same model.
im=Image.new('RGB',(1196,466),'#f4f8ff');d=ImageDraw.Draw(im)
draw_label(d,(25,18),'Whole facility ontology',font=font(25,True),fill=ink)
draw_label(d,(685,18),'Alex’s assigned scope',font=font(25,True),fill=ink)
d.rounded_rectangle((20,64,497,405),radius=12,fill='#102133',outline='#637d94',width=2)
whole=Image.open(O/'captures/m-facility.png').convert('RGB').crop((230,108,1200,890));paste_fit(im,whole,(27,71,463,327))
d.rounded_rectangle((675,61,1175,408),radius=18,fill='#172c40');d.rounded_rectangle((685,71,1165,398),radius=8,fill='white')
paste_fit(im,shot('a-graph',(728,215,1440,830)),(691,77,468,315))
lines(d,'Job + permissions',(516,177),20,140,color=green,bold=True);draw_label(d,(545,238),'→',font=font(55,True),fill=green)
draw_label(d,(35,423),'50 resources · 90 relationships',font=font(18),fill=muted)
draw_label(d,(693,423),'15 resources · 16 relationships',font=font(18,True),fill=blue)
im.save(A/'slice.png')
for i in range(3):
 im=Image.new('RGB',(1196,466),'#f4f8ff');d=ImageDraw.Draw(im);paste_fit(im,shot('a-cable-a-join',(300,140,1064,500)),(18,45,755,375));draw_label(d,(30,20),'ACTUAL DEMO SCHEMATIC',font=font(15,True),fill=muted)
 for j,(label,val) in enumerate([('SERVER PORT','Server S-12 · NIC 1'),('CABLE','Cable C-8'),('OTHER END','Patch panel P-3 · Port 7')]):
  y=38+j*131;color=green if i==j else '#7d95a9';d.rounded_rectangle((800,y,1176,y+102),radius=10,fill='#e2f3ed' if i==j else 'white',outline=color,width=2);draw_label(d,(820,y+13),label,font=font(14,True),fill=muted);lines(d,val,(820,y+43),22,335,bold=True)
 im.save(A/f'trace-{i}.png')
im=Image.new('RGB',(1196,466),'#f4f8ff');d=ImageDraw.Draw(im)
draw_label(d,(24,18),'Equipment model (diagram)',font=font(21,True),fill=ink);draw_label(d,(510,18),'Actual local graph (enlarged)',font=font(21,True),fill=ink)
entries=[('Server S-12',blue,1054,345),('Cable C-8','#a77527',1358,311),('Patch panel P-3',green,1220,500)]
for i,(label,color,x,y) in enumerate(entries):
 yy=78+i*116;d.rounded_rectangle((25,yy,460,yy+78),radius=10,fill='white',outline=color,width=2);d.ellipse((42,yy+20,78,yy+56),fill=color);draw_label(d,(54,yy+25),str(i+1),font=font(23,True),fill='white');draw_label(d,(99,yy+25),label,font=font(24,True),fill=color)
 if i<2:draw_label(d,(230,yy+81),'↓',font=font(25,True),fill=muted)
crop=shot('a-graph',(728,215,1440,615));scale=662/712;im.paste(crop.resize((662,round(400*scale)),Image.Resampling.LANCZOS),(510,55))
for i,(label,color,x,y) in enumerate(entries):
 xx=510+(x-728)*scale;yy=55+(y-215)*scale;d.rounded_rectangle((xx-29,yy-28,xx+30,yy+30),radius=8,outline=color,width=4);d.ellipse((xx-42,yy-43,xx-9,yy-10),fill=color,outline='white',width=2);draw_label(d,(xx-31,yy-39),str(i+1),font=font(21,True),fill='white')
draw_label(d,(510,435),'Same numbers. Same equipment relationships.',font=font(18),fill=muted);im.save(A/'meaning.png')
if '--panels-only' in sys.argv:
 print('Prepared concept panels only',flush=True);sys.exit(0)
overlays=[]
for id in ['assignment','slice','local','locate','meaning']:
 s=S[id];start=s['start']/30;end=(s['start']+s['frames'])/30
 if id=='locate':start+=s['cues'][1]['start']/30
 overlays.append((A/(id+'.png'),start,end))
s=S['trace']
for i,c in enumerate(s['cues']):
 start=s['start'] if i==0 else s['start']+c['start']
 end=s['start']+s['cues'][i+1]['start'] if i+1<len(s['cues']) else s['start']+s['frames']
 overlays.append((A/f'trace-{i}.png',start/30,end/30))
args=[FF,'-hide_banner','-loglevel','error','-filter_complex_threads','2','-i',str(SOURCE)]
for png,a,b in overlays:args+=['-loop','1','-i',str(png)]
filters=[];prev='0:v'
for i,(png,a,b) in enumerate(overlays,1):
 out=f'v{i}';filters.append(f'[{prev}][{i}:v]overlay=42:108:enable=\'gte(n,{round(a*30)})*lt(n,{round(b*30)})\'[{out}]');prev=out
calm=O/f'graphsatchel-demo-{LANG}-calm-{VERSION}.mp4';calm_temp=O/f'calm-{LANG}-render.mp4';args+=['-filter_complex',';'.join(filters),'-map',f'[{prev}]','-map','0:a:0','-frames:v',str(M['totalFrames']),'-r','30','-c:v','libx264','-threads','2','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-y',str(calm_temp)]
if '--energetic-only' not in sys.argv:
 subprocess.run(args,check=True);calm_temp.replace(calm.resolve())
 print('Calm concept refreshed',flush=True)
else:assert calm.is_file()
tags={'assignment':'ONE JOB. THE RIGHT KNOWLEDGE.','why-offline':'NO NETWORK. KEEP WORKING.','ontology':'THE WHOLE FACILITY?','slice':'TAKE ONLY THIS JOB.','local':'YOUR GRAPH. ON YOUR DEVICE.','locate':'FIND THE RACK.','trace':'FOLLOW THE CONNECTION.','meaning':'SAME RELATIONSHIPS. LOCAL ENGINE.'}
bursts=[]
for id,text in tags.items():
 im=Image.new('RGBA',(1196,466),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((24,14,1170,95),radius=10,fill='#0e263e',outline='#67e5c5',width=3);draw_label(d,(48,32),text,font=font(34,True),fill='#ffffff');im.save(A/f'burst-{id}.png');s=S[id];bursts.append((A/f'burst-{id}.png',s['start']/30+.12,s['start']/30+1.35))
args=[FF,'-hide_banner','-loglevel','error','-filter_complex_threads','2','-i',str(calm)]
for p,a,b in bursts:args+=['-loop','1','-i',str(p)]
filters=['[0:v]null[z0]'];prev='z0'
for i,(p,a,b) in enumerate(bursts,1):
 out=f'z{i}';filters.append(f'[{prev}][{i}:v]overlay=42:108:enable=\'gte(t,{a:.5f})*lt(t,{b:.5f})\'[{out}]');prev=out
filters.append(f'[{prev}]null[final]')
dest=O/f'graphsatchel-demo-{LANG}-energetic-{VERSION}.mp4';temporary=O/f'energetic-{LANG}-render.mp4';args+=['-filter_complex',';'.join(filters),'-map','[final]','-map','0:a:0','-frames:v',str(M['totalFrames']),'-r','30','-c:v','libx264','-threads','2','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-y',str(temporary)];subprocess.run(args,check=True);temporary.replace(dest.resolve())
for stem in [f'graphsatchel-demo-{LANG}-calm-{VERSION}',f'graphsatchel-demo-{LANG}-energetic-{VERSION}']:
 for ext in ['vtt','srt']:(O/f'{stem}.{ext}').write_bytes((LEGACY/(('graphsatchel-full-ja-v19.' if JA else 'graphsatchel-full-en-v2.')+ext)).read_bytes())
print('Energetic concept: same duration and copied audio',flush=True)
