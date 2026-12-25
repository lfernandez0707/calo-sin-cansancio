import sys,os,numpy as np
from PIL import Image
# recortar-iconos.py salida id=dibujo.png ...   quita el magenta (o respeta la transparencia que traiga) y deja cada icono en 512x512, 60 KB como mucho
L,MARGEN,TOPE=512,10,60*1024
def recorta(f):
    im=Image.open(f)
    if im.mode=='RGBA' and im.getextrema()[3][0]==0: out=np.asarray(im)
    else:
        r,g,b=np.moveaxis(np.asarray(im.convert('RGB')).astype(float),2,0)
        mag=np.clip((np.minimum(r,b)-g)/255,0,1);a=1-np.clip((mag-.10)/.62,0,1)
        d=np.maximum(a,.02);r,g,b=(r-(1-a)*255)/d,g/d,(b-(1-a)*255)/d
        exc=np.clip(np.minimum(r,b)-g,0,None)*(a<.98)                                             # tono magenta mezclado en el borde
        out=np.dstack([np.clip(x,0,255) for x in(r-exc,g,b-exc)]+[a*255]).astype('uint8')
    m=out[...,3]>40;ys,xs=np.where(m.sum(1)>3)[0],np.where(m.sum(0)>3)[0]   # sin contar motas sueltas
    return Image.fromarray(out[ys.min():ys.max()+1,xs.min():xs.max()+1].copy(),'RGBA')
sal=sys.argv[1];os.makedirs(sal,exist_ok=True)
for x in sys.argv[2:]:
    nom,f=x.split('=',1);i=recorta(f);z=(L-2*MARGEN)/max(i.size);i=i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS)
    c=Image.new('RGBA',(L,L));c.paste(i,((L-i.width)//2,(L-i.height)//2));p=f'{sal}/{nom}.webp'
    for q in range(88,40,-6):
        c.save(p,quality=q,alpha_quality=90,method=6)
        if os.path.getsize(p)<=TOPE:break
    print(nom,i.size,os.path.getsize(p)//1024,'KB, calidad',q)
