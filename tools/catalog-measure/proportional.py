"""Partituras em fonte PROPORCIONAL (ex.: Arial): alinha letras por palavra e devolve o índice do
caractere sob o centro da primeira letra de cada acorde; gera montagem com caixas para conferência.

Uso: python3 proportional.py cfg.json out.json [montagem.png]
cfg.json: {"image": ..., "thr": 105, "xl": 0, "xr": 99999, "cgap": 7, "rows": [{"chord": [y0,y1], "lyric": [y0,y1],
"text": "...", "chords": ["Dm", ...], "bold": false}]}. Ver docs/catalog-registration.md."""
import sys, json, numpy as np
from PIL import Image, ImageFont, ImageDraw
cfg=json.load(open(sys.argv[1])); out_json=sys.argv[2]; montage=sys.argv[3] if len(sys.argv)>3 else None
src=Image.open(cfg["image"]).convert("RGB")
if cfg.get("rotate"): src=src.rotate(cfg["rotate"],expand=True)
g=np.array(src.convert("L")).astype(int)
thr=cfg.get("thr",105); XL,XR=cfg.get("xl",0),cfg.get("xr",99999)
ink=g<thr; ink[:,:XL]=False; ink[:,XR:]=False
FONT="/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf"
def runs(cols,gap):
    xs=np.where(cols>0)[0]; o=[];st=pv=None
    for x in xs:
        if st is None: st=pv=x
        elif x-pv>gap: o.append((st,pv)); st=pv=x
        else: pv=x
    if st is not None: o.append((st,pv))
    return o
def group(gl,wg):
    words=[];cur=[gl[0]]
    for r_ in gl[1:]:
        if r_[0]-cur[-1][1]-1>=wg: words.append(cur); cur=[r_]
        else: cur.append(r_)
    words.append(cur); return words
def charboxes(text,lb,bold,wordgap):
    gl=runs(ink[lb[0]:lb[1]].sum(0),1)
    tw=[(m.start(),m.group()) for m in __import__("re").finditer(r"\S+",text)]
    best=None
    for wg in range(3,16):
        ws=group(gl,wg)
        if len(ws)==len(tw):
            cost=sum(abs(len(w)-len(t[1])) for w,t in zip(ws,tw))
            if best is None or cost<best[0]: best=(cost,wg,ws)
    words=best[2] if best else group(gl,wordgap)
    f=ImageFont.truetype(FONT%("Bold" if bold else "Regular"),200)
    boxes={}; note=""
    if len(words)!=len(tw):
        note=f"WORD COUNT MISMATCH {len(words)} vs {len(tw)}"
        return None,note,gl
    for wr,(start,w) in zip(words,tw):
        if len(wr)==len(w):
            for i,(a0,b0) in enumerate(wr): boxes[start+i]=(a0,b0)
        else:
            note+=f" [merge in {w!r}: {len(wr)} runs/{len(w)} chars]"
            L,R=wr[0][0],wr[-1][1]
            cum=[0.0]
            for c in w: cum.append(cum[-1]+f.getlength(c))
            for i in range(len(w)):
                boxes[start+i]=(L+(R-L+1)*cum[i]/cum[-1], L+(R-L+1)*cum[i+1]/cum[-1])
    return boxes,note,gl
res=[]; tiles=[]
for row in cfg["rows"]:
    cb,lb,text,names=row["chord"],row["lyric"],row["text"],row["chords"]
    boxes,note,gl=charboxes(text,lb,row.get("bold",False),cfg.get("wordgap",4))
    cc=runs(ink[cb[0]:cb[1]].sum(0),cfg.get("cgap",7))
    line=[]
    print(f"\n{text!r} chords {len(cc)}/{len(names)} {note}")
    if boxes is None: res.append(dict(text=text,chords=None)); continue
    for (a0,b0),n in zip(cc,names):
        sub=runs(ink[cb[0]:cb[1],a0:b0+1].sum(0),1)
        fa,fb=(a0+sub[0][0],a0+sub[0][1]) if sub else (a0,a0+10)
        cx=(fa+fb)/2
        last=max(boxes); k=None
        for i,(x0,x1) in sorted(boxes.items()):
            if x0-1<=cx<=x1+1: k=i;break
        tag=""
        if k is None:
            # in a gap: nearest char box by distance
            if cx>boxes[last][1]+1: k=len(text); tag="after-end"
            else:
                k=min(boxes,key=lambda i:min(abs(cx-boxes[i][0]),abs(cx-boxes[i][1]))); tag="gap->nearest"
        line.append([n,k]); 
        print(f"  {n:5s} -> idx={k} {text[max(k-5,0):k]}[{text[k:k+1]}]{text[k+1:k+6]} {tag}")
    res.append(dict(text=text,chords=line))
    if montage:
        x0m=min([c[0] for c in cc]+[b[0] for b in boxes.values()])-10; x1m=max([c[1] for c in cc]+[b[1] for b in boxes.values()])+10
        S=cfg.get("scale",1.4); crop=src.crop((int(x0m),cb[0]-8,int(x1m),lb[1]+10)); crop=crop.resize((int(crop.width*S),int(crop.height*S)))
        d=ImageDraw.Draw(crop)
        for (n,k),(a0,b0) in zip(line,cc):
            if k in boxes:
                bx0,bx1=boxes[k]; Y0=(lb[0]-(cb[0]-8))*S-2
                d.rectangle([(bx0-x0m)*S-1,Y0,(bx1-x0m)*S+1,crop.height-3],outline=(0,170,0),width=2)
            d.line([((a0-x0m)*S,0),((a0-x0m)*S,(lb[0]-(cb[0]-8))*S)],fill=(255,0,200),width=1)
        tiles.append(crop)
json.dump(res,open(out_json,"w"),ensure_ascii=False)
if montage and tiles:
    W=max(t.width for t in tiles); H=sum(t.height+8 for t in tiles)
    o=Image.new("RGB",(W,H),(255,255,255)); y=0
    for t in tiles: o.paste(t,(0,y)); y+=t.height+8
    o.save(montage); print("montage",o.size)
