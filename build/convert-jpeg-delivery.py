"""Keep JPEG originals; produce WebP delivery copies and a reference map."""
from pathlib import Path
from PIL import Image,ImageOps
import json
root=Path(__file__).resolve().parents[1];entries={}
for p in (root/'images').rglob('*'):
 if p.suffix.lower() not in ('.jpg','.jpeg'):continue
 with Image.open(p) as source:
  image=ImageOps.exif_transpose(source).convert('RGB');image.thumbnail((1600,1600),Image.Resampling.LANCZOS)
  out=p.with_name(p.stem+'-delivery.webp');image.save(out,'WEBP',quality=86,method=6)
  entries[str(p.relative_to(root))]={'src':str(out.relative_to(root)),'width':image.width,'height':image.height,'originalBytes':p.stat().st_size,'bytes':out.stat().st_size}
(root/'build/jpeg-delivery.json').write_text(json.dumps(entries,indent=2)+'\n')
print({'photos':len(entries),'before':sum(e['originalBytes']for e in entries.values()),'after':sum(e['bytes']for e in entries.values())})
