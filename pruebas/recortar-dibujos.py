import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
# corta.py hoja columnas filas alto_salida nombres,...   quita el magenta y separa cada dibujo en su casilla
f,C,F,H,noms=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(',')
im=np.asarray(Image.open(f).convert('RGB')).astype(float);h,w,_=im.shape
r,g,b=im[...,0],im[...,1],im[...,2]
mag=np.clip((np.minimum(r,b)-g)/255,0,1)                       # cuánto magenta hay
a=1-np.clip((mag-.10)/.62,0,1)
duro=a>.5
lab,n=nd.label(nd.binary_dilation(duro,iterations=6))           # une gotas y rayitas a su dibujo
idx=range(1,n+1);cen=nd.center_of_mass(duro,lab,idx);tam=nd.sum(duro,lab,idx)
cas={}
grandes=[(i,c,t) for i,c,t in zip(idx,cen,tam) if t>w*h/(C*F)*.02]
for i,c,t in zip(idx,cen,tam):
    if t<40:continue
    k=(min(F-1,int(c[0]/h*F)),min(C-1,int(c[1]/w*C)));cas.setdefault(k,[]).append(i)
# despinta el borde: quita el tono magenta mezclado
rr=np.where(a>0.02,(r-(1-a)*255)/np.maximum(a,.02),0);bb=np.where(a>0.02,(b-(1-a)*255)/np.maximum(a,.02),0);gg=np.where(a>0.02,g/np.maximum(a,.02),0)
exc=np.clip(np.minimum(rr,bb)-gg,0,None)*(a<.98)
out=np.dstack([np.clip(rr-exc,0,255),np.clip(gg,0,255),np.clip(bb-exc,0,255),a*255]).astype('uint8')
ESC=H<0;H=abs(H)
if ESC:
    al=[]
    for k in range(len(noms)):
        ys=np.where(np.isin(lab,cas.get((k//C,k%C),[]))&(a>.3))[0];al.append(ys.max()-ys.min()+1)
    ESC=H/max(al)
for k,nom in enumerate(noms):
    m=np.isin(lab,cas.get((k//C,k%C),[]));ys,xs=np.where(m&(a>.3))
    o=out.copy();o[...,3]=np.where(m,o[...,3],0);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
    i=Image.fromarray(o,'RGBA');z=ESC if ESC else H/i.height if H/i.height*i.width<=H*1.25 else H*1.25/i.width;i=i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS)
    i.save(f'img/corto/{nom}.webp',quality=86,method=6);print(nom,i.size,end=' | ')
