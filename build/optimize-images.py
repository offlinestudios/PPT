"""Create responsive WebP delivery copies; keep original photos untouched.
Run with Pillow installed, then node build/optimize-delivery.cjs.
"""
from pathlib import Path
from PIL import Image, ImageOps
import json,re
ROOT=Path(__file__).resolve().parents[1]
refs=set()
for p in ROOT.glob('*.html'):
 refs.update(re.findall(r'(?:src|srcset)="(images/[^"?]+\.(?:jpg|jpeg|png))"',p.read_text()))
manifest={}
for ref in sorted(refs):
 p=ROOT/ref
 if not p.exists() or p.stat().st_size<25000:continue
 with Image.open(p) as original:
  im=ImageOps.exif_transpose(original).convert('RGB' if original.mode not in ('RGBA','LA','P') else 'RGBA')
  w,h=im.size
  if w<400:continue
  variants=[]
  for width in sorted(set([min(w,x) for x in [400,640,960,1280,w]])):
   if width>1600:continue
   out=p.with_name(p.stem+f'-{width}w.webp')
   resized=im.resize((width,round(h*width/w)),Image.Resampling.LANCZOS)
   resized.save(out,'WEBP',quality=88,method=6)
   variants.append({'src':str(out.relative_to(ROOT)),'width':width,'bytes':out.stat().st_size})
  if variants and variants[-1]['bytes']<p.stat().st_size:
   manifest[ref]={'width':w,'height':h,'originalBytes':p.stat().st_size,'variants':variants}
(ROOT/'build/image-delivery.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(f'Created responsive copies for {len(manifest)} photos')
