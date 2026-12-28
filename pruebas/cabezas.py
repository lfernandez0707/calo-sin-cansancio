"""Recorta la cabeza (con el pelo largo) de cada img/corto/gN.webp y la deja en img/corto/cabN.webp.
   A cada una se le da: barbilla, centro, y si el pelo baja, hasta dónde y por qué zonas. Medidas sobre 220 de ancho."""
import sys,cv2,numpy as np
from PIL import Image
# n:(barbilla, centro, media anchura de la mandíbula, altura de los lóbulos, [zonas del pelo que baja])
L=lambda *p:list(p)
D={1:(177,109,50,128),2:(171,113,46,128,L((36,120),(80,120),(78,205),(36,205)),L((146,120),(192,120),(192,205),(140,205))),3:(189,111.5,50.5,147),4:(194,110,47,142),
5:(184,114,49,132,L((36,110),(60,110),(66,150),(86,190),(95,234),(24,234),(24,180)),L((160,110),(182,110),(194,170),(200,202),(172,196),(152,184),(158,140))),6:(199,108,54.5,150),
7:(158,112,42,126,L((20,100),(72,100),(78,150),(88,228),(20,228)),L((150,105),(174,105),(166,180),(146,182),(144,150))),8:(149,118,40,112,L((38,100),(78,100),(82,140),(72,168),(58,180),(42,178)),L((140,100),(172,100),(172,172),(160,170),(148,150))),
9:(164,117,44,122,L((44,110),(80,110),(80,166),(44,160)),L((148,110),(182,110),(182,160),(150,166))),10:(146,110,38,104,L((40,90),(80,90),(84,150),(88,206),(70,218),(42,212)),L((126,110),(152,95),(166,160),(180,206),(160,218),(138,206),(122,186),(114,160))),
11:(170,105,46,120),12:(171,109,44,120,L((52,100),(72,100),(72,155),(52,155)),L((145,100),(168,100),(168,155),(145,155))),13:(177,110,52,120),14:(168,110,54,110,L((38,110),(74,110),(80,166),(38,170)),L((146,110),(186,110),(186,170),(140,166))),
15:(152,111,42,108,L((44,90),(72,90),(72,150),(48,150)),L((140,90),(154,90),(156,130),(170,168),(172,214),(158,218),(150,200),(146,160))),16:(176,110,50,124),17:(160,115,46,112),18:(171,112,46,122),19:(170,110,48,120),
20:(151,111,38,104,L((18,90),(82,90),(84,148),(90,192),(70,212),(28,204)),L((138,90),(196,90),(196,200),(160,212),(134,194),(134,150))),21:(157,111,42,108,L((14,90),(78,90),(82,180),(36,186)),L((144,90),(208,90),(194,184),(142,180))),22:(177,110,48,122),
23:(164,113,45,128,L((22,85),(66,85),(69,135),(86,168),(88,208),(74,222),(48,215),(20,190)),L((157,85),(206,85),(206,190),(180,215),(150,222),(138,205),(138,168),(155,132))),24:(144,98,40,104,L((40,110),(62,110),(74,150),(70,172),(40,168))),25:(178,110,46,128),
26:(169,110,42,112,L((32,90),(80,90),(76,170),(74,206),(56,220),(34,210)),L((142,90),(182,90),(188,206),(166,220),(142,208),(142,170))),27:(186,103,48,128),28:(188,102,52,132),29:(168,105,46,118,L((140,110),(164,140),(164,166),(136,160))),
30:(151,118,40,104,L((50,90),(84,90),(90,150),(92,200),(76,214),(56,202)),L((148,90),(160,90),(170,170),(172,204),(156,216),(142,200),(144,155))),31:(168,108,46,112),32:(169,110,50,112),33:(166,98,56,140),34:(168,110,48,116)}
OSC={10,20,24,30}
# al acortar los cuellos (pruebas/cuello.py) estas cabezas bajaron: las medidas de arriba son las de antes
BAJA={7:15,8:14,10:12,12:11,14:7,15:16,17:13,18:7,19:9,20:14,21:12,24:13,26:8,30:8}
def hace(n):
    g=np.array(Image.open(f'img/corto/g{n}.webp').convert('RGBA'));H,W=g.shape[:2];k=W/220;ch,cx,wj,ye,*zo=[v if isinstance(v,list) else v*k for v in D[n]];B=BAJA.get(n,0);ch+=B*k;ye+=B*k;zo=[[(x,y+B) for x,y in p] for p in zo]
    Y,X=np.mgrid[0:H,0:W];al=g[...,3]>90;rgb=g[...,:3].astype(np.float32);lab=cv2.cvtColor(g[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32)
    dx=np.abs(X-cx)/wj;jaw=(Y>ye)&(dx<1)&(Y<ye+(ch-ye)*np.sqrt(np.clip(1-np.clip(dx,0,1)**2.6,0,1))+2*k);m=al&((Y<=ye)|jaw)
    # por encima del lóbulo no hay ropa; por debajo, solo lo que es pelo y toca la cabeza
    if zo:
        z=np.zeros((H,W),np.uint8)
        for p in zo: cv2.fillPoly(z,[np.int32(np.array(p)*k)],1)
        top=np.argwhere(al)[:,0].min();muestra=lab[(Y>top+8*k)&(Y<top+34*k)&al&(np.abs(X-cx)<45*k)];_,_,ce=cv2.kmeans(muestra,5,None,(3,30,.5),3,cv2.KMEANS_PP_CENTERS)
        piel=lab[(Y>ch-30*k)&(Y<ch-12*k)&(np.abs(X-cx)<14*k)&al];piel=np.median(piel,axis=0)[None]
        d=np.min(np.linalg.norm(lab[:,:,None]-ce[None,None],axis=3),axis=2);dp=np.linalg.norm(lab-piel,axis=2)
        pelo=(z>0)&al&(d<(22 if n not in OSC else 26))&(d<dp)
        pelo=cv2.morphologyEx(pelo.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));pelo=cv2.morphologyEx(pelo,cv2.MORPH_OPEN,np.ones((6,6),np.uint8))
        u=(m|(pelo>0)).astype(np.uint8);q,lb=cv2.connectedComponents(u);c=lb[int(ye*.8),int(cx)];m=lb==c
    m=m.astype(np.uint8);c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);b=max(c,key=cv2.contourArea);r=np.zeros((H,W),np.uint8);cv2.drawContours(r,[b],-1,255,-1);r=cv2.medianBlur(r,7)
    # el mismo contorno de tinta por donde se ha cortado
    dentro=cv2.erode(r,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));borde=(r>0)&(dentro==0)&(Y>ye)
    o=g.copy();o[borde,:3]=(27,18,12);a=cv2.GaussianBlur(r,(3,3),0);o[...,3]=np.minimum(a,np.where(borde,255,g[...,3]))
    ys,xs=np.where(a>20);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    # un cuadro centrado en la cara, con la barbilla siempre a la misma altura y las cabezas al mismo tamaño
    alto=ch-y0;L0=400;e=236/alto;lien=Image.new('RGBA',(L0,L0),(0,0,0,0));p=Image.fromarray(o[y0:y1,x0:x1]);p=p.resize((max(1,int(p.width*e)),max(1,int(p.height*e))),Image.LANCZOS);lien.alpha_composite(p,(max(0,int(200-(cx-x0)*e)),14)) if p.width<=L0 else lien.alpha_composite(p.crop((p.width//2-200,0,p.width//2+200,min(386,p.height))),(0,14))
    return lien
if __name__=='__main__':
    # python pruebas/cabezas.py [hoja.png]   desde la raíz del juego; con hoja, deja además todas juntas para mirarlas
    im=Image.new('RGB',(9*210,4*210),(150,120,190))
    for n in D:
        c=hace(n);c.save(f'img/corto/cab{n}.webp',quality=88,method=6);t=c.resize((210,210));im.paste(t,((n-1)%9*210,(n-1)//9*210),t)
    if len(sys.argv)>1: im.save(sys.argv[1])
