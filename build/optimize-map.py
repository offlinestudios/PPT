"""Build lighter map assets; retain original source files and geographic coverage."""
import json,math,pathlib,gzip
ROOT=pathlib.Path(__file__).resolve().parents[1]
def dist(p,a,b):
 sx,sy=80500,111320
 x,y=(p[0]-a[0])*sx,(p[1]-a[1])*sy
 dx,dy=(b[0]-a[0])*sx,(b[1]-a[1])*sy
 t=max(0,min(1,(x*dx+y*dy)/(dx*dx+dy*dy))) if dx or dy else 0
 return math.hypot(x-t*dx,y-t*dy)
def simplify(points,tolerance=.5):
 if len(points)<3:return points
 distances=[dist(p,points[0],points[-1]) for p in points[1:-1]]
 m=max(distances,default=0)
 if m<=tolerance:return [points[0],points[-1]]
 i=distances.index(m)+1
 return simplify(points[:i+1],tolerance)[:-1]+simplify(points[i:],tolerance)
def ring(points):
 # Split the closed ring at its farthest vertex before simplifying either arc.
 i=max(range(1,len(points)-1),key=lambda i:math.dist(points[0],points[i]))
 result=simplify(points[:i+1])[:-1]+simplify(points[i:])
 return result if len(result)>=4 else points
report=[]
for source,target in [('toronto-studios-3d.geojson','toronto-studios-fast.geojson'),('toronto-3d.geojson','toronto-desktop-fast.geojson')]:
 data=json.loads((ROOT/'data'/source).read_text());features=[]
 for f in data['features']:
  p=f['properties'];g=f['geometry'];coords=g['coordinates']
  if g['type']=='Polygon':coords=[ring(r) for r in coords]
  elif g['type']=='LineString':coords=simplify(coords)
  props={'kind':p['kind']}
  if 'height' in p:props['height']=p['height']
  features.append({'type':'Feature','properties':props,'geometry':{'type':g['type'],'coordinates':coords}})
 output=json.dumps({'type':'FeatureCollection','features':features},separators=(',',':'))
 (ROOT/'data'/target).write_text(output)
 (ROOT/'data'/(target+'.gz')).write_bytes(gzip.compress(output.encode(),compresslevel=9,mtime=0))
 report.append({'source':source,'output':target,'features':len(features),'beforeBytes':(ROOT/'data'/source).stat().st_size,'afterBytes':len(output),'maximumSimplificationMetres':.5})
print(json.dumps(report,indent=2))
(ROOT/'data/map-optimization.json').write_text(json.dumps(report,indent=2))
