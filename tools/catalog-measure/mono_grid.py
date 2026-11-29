"""Partituras em fonte MONOESPAÇADA (ex.: Courier): ajusta a grade de caracteres de cada linha
e devolve o índice do caractere sob cada acorde (laranja/avermelhado).

Uso: python3 mono_grid.py IMAGEM.png '["texto linha 1", ...]' Y_MIN_LETRA out.json CW_MIN CW_MAX
(imagem já na vertical; CW = largura de uma célula em px, ex. 22 26). Ver docs/catalog-registration.md."""
import sys, json, numpy as np
from PIL import Image
CWMIN=float(sys.argv[5]);CWMAX=float(sys.argv[6]);path=sys.argv[1]; texts=json.loads(sys.argv[2]); ymin=int(sys.argv[3])
im=np.array(Image.open(path).convert("RGB")).astype(int)
r,g,b=im[...,0],im[...,1],im[...,2]
orange=((r-b)>40)&((r-g)>30)&(r<215)&(g<140)
dark=(r<105)&(g<105)&(b<105)&((r-b)<28)
def rows(mask,minpix=6):
    s=mask.sum(1); bands=[];start=None
    for y,v in enumerate(s):
        if v>=minpix and start is None: start=y
        if v<minpix and start is not None:
            if y-start>8: bands.append((start,y))
            start=None
    return bands
def clusters(mask,band,gap):
    cols=mask[band[0]:band[1]].sum(0)>0
    xs=np.where(cols)[0]; out=[];st=pv=None
    for x in xs:
        if st is None: st=pv=x
        elif x-pv>gap: out.append((st,pv)); st=pv=x
        else: pv=x
    if st is not None: out.append((st,pv))
    return out
def fit(col,text,xl,xr):
    best=None; n=len(text)
    cs=np.cumsum(np.concatenate([[0],col]))
    def seg(a,b_):
        a=int(round(a)); b_=int(round(b_)); a=max(a,0); b_=min(b_,len(col)); 
        return cs[b_]-cs[a] if b_>a else 0
    for cw in np.arange(CWMIN,CWMAX,0.04):
        for x0 in np.arange(xl-0.45*cw,xl+0.15*cw,0.6):
            sc=0
            for k,chh in enumerate(text):
                a=x0+k*cw+0.12*cw; b_=x0+(k+1)*cw-0.12*cw
                v=seg(a,b_)
                sc+= v if chh!=" " else -3*v
            if best is None or sc>best[0]: best=(sc,x0,cw)
    return best
ob=rows(orange); db=[d for d in rows(dark) if d[0]>ymin]
out=[]
for (cb,lb),text in zip(zip(ob,db),texts):
    col=dark[lb[0]:lb[1]].sum(0).astype(float)
    xs=np.where(col>0)[0]
    sc,x0,cw=fit(col,text,xs.min(),xs.max())
    print(f"\n{text!r} fit x0={x0:.1f} cw={cw:.2f}")
    for a,b_ in clusters(orange,cb,14):
        idx=(a-x0)/cw; k=int(np.floor(idx+0.5))
        w=(b_-a+1)/cw
        print(f"  {text[k] if 0<=k<len(text) else '∅'!r} idx={idx:.2f} w={w:.1f}  ...{text[max(k-5,0):k]}[{text[k:k+1]}]{text[k+1:k+6]}")
    out.append(dict(text=text,x0=x0,cw=cw,chords=[[int(a),int(b_)] for a,b_ in clusters(orange,cb,14)],cb=list(map(int,cb)),lb=list(map(int,lb))))
json.dump(out,open(sys.argv[4],"w"))
