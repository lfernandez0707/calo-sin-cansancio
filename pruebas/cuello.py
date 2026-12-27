"""Acorta el cuello: comprime en vertical la franja que hay justo debajo de la barbilla. La cara no se toca; baja entera.
uso: cuello.py <carpeta origen> <carpeta destino>"""
import sys,os,cv2,numpy as np
from PIL import Image
# n:(barbilla, cuánto se quita), medido sobre 220 de ancho
D={3:(173,5),7:(158,15),8:(149,14),10:(146,12),12:(171,11),14:(168,7),15:(152,16),17:(160,13),18:(171,7),19:(170,9),20:(151,14),21:(157,12),24:(144,13),26:(169,8),30:(151,8)}
o,d=sys.argv[1:3];os.makedirs(d,exist_ok=True)
for n,(ch,s) in D.items():
    a=np.array(Image.open(f'{o}/g{n}.webp').convert('RGBA')).astype(np.float32);H,W=a.shape[:2];k=W/220;s*=k;y0=(ch+2)*k;z=min(H-1-y0,s*2.3)
    a[...,:3]*=a[...,3:]/255
    Y=np.arange(H,dtype=np.float32);  # destino: todo lo de encima baja s
    t=np.clip((Y-(y0+s))/max(1,z-s),0,1);src=np.where(Y<y0+s,Y-s,np.where(Y<y0+z,y0+z*t,Y))
    # suave en los dos extremos para que no se note el cambio de ritmo
    g=cv2.GaussianBlur(src[:,None],(1,0) if 0 else (1,9),2).ravel();src=np.where((Y>y0+s-6)&(Y<y0+z+6),g,src).astype(np.float32)
    my=np.repeat(src[:,None],W,1);mx=np.repeat(np.arange(W,dtype=np.float32)[None],H,0)
    r=cv2.remap(a,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    al=np.clip(r[...,3:],0,255);r=np.dstack([np.clip(r[...,:3]*255/np.maximum(al,1),0,255),al]).astype('uint8')
    Image.fromarray(r).save(f'{d}/g{n}.webp',quality=92,method=6)
