"""Monta las fotos de los objetos (img/fotos): las baja de Wikimedia Commons, las recorta a 720x480, las pasa a webp y apunta autor y licencia.
   python pruebas/montar-fotos.py <carpeta para los originales> [foto foto...]      (sin fotos: todas las que falten)
   La lista es pruebas/montar-fotos.txt, una por línea: foto|título en Commons o archivo|encuadre
   Encuadre: nada, automático · x,y,z  centro del recorte (de 0 a 1) y aumento · caja  entera, sobre su color de fondo o sobre ella misma desenfocada · blanca  entera, sobre blanco.
   Solo admite dominio público, CC0, CC BY y CC BY-SA. Va despacio a propósito: Wikimedia deja 10 peticiones por minuto. Hace falta Pillow."""
import http.client,io,json,os,re,sys,time,urllib.parse
from PIL import ImageOps,Image,ImageFilter,ImageStat
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');FOTOS=os.path.join(RAIZ,'img','fotos');W,H,TOPE=720,480,40*1024
LIBRE=re.compile(r'^(public domain|pd\b|cc0|cc[ -]by([ -]sa)?[ -]\d|no restrictions)',re.I)
con={}
def pide(u):
    p=urllib.parse.urlsplit(u)
    for i in range(6):
        try:
            c=con.get(p.netloc) or http.client.HTTPSConnection(p.netloc,timeout=30);con[p.netloc]=c
            c.request('GET',p.path+('?'+p.query if p.query else ''),headers={'User-Agent':'ImageLookup/1.0'});r=c.getresponse();b=r.read()
            if r.status==200:return b
            if r.status==404:return None
            time.sleep(float(r.getheader('Retry-After') or 15*(i+1)))
        except (OSError,http.client.HTTPException):con.pop(p.netloc,None);time.sleep(1+i)
def fichas(ts):
    o={}
    for i in range(0,len(ts),50):
        q={'action':'query','format':'json','formatversion':2,'titles':'|'.join(ts[i:i+50]),'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':1280,'iiextmetadatafilter':'LicenseShortName|Artist|LicenseUrl'}
        j=json.loads(pide('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(q)))['query'];de={x['to']:x['from'] for x in j.get('normalized',[])}
        for p in j['pages']:
            if 'imageinfo' in p:o[de.get(p['title'],p['title'])]=p['imageinfo'][0]
        time.sleep(6.5)
    return o
def recorta(i,enc):
    """encuadre automático: si el borde es de un solo color, entera sobre ese color; si no, lo máximo que quepa"""
    w,h=i.size;b=max(2,min(w,h)//40);tiras=[i.crop(x) for x in((0,0,w,b),(0,h-b,w,h),(0,0,b,h),(w-b,0,w,h))];liso=max(max(ImageStat.Stat(t).stddev) for t in tiras)<9
    if enc in('caja','blanca') or not enc and liso:
        k=min(W*.96/w,H*.96/h) if not liso or w/h<1.4 else min(W/w,H/h);n=i.resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS)
        m=[ImageStat.Stat(i.crop((x,y,x+b,y+b))).median for x in(0,w-b) for y in(0,h-b)];c=tuple(round(sum(x[z] for x in m)/4) for z in range(3))
        if enc=='blanca':f=Image.new('RGB',(W,H),'white')
        elif max(abs(x[z]-c[z]) for x in m for z in range(3))<5:f=Image.new('RGB',(W,H),c)
        else:e=max(W/w,H/h);f=i.resize((round(w*e)+1,round(h*e)+1)).crop((g:=int((w*e-W)/2),y:=int((h*e-H)/2),g+W,y+H)).filter(ImageFilter.GaussianBlur(28))
        f.paste(n,((W-n.width)//2,(H-n.height)//2));return f
    x,y,z=([float(v) for v in enc.split(',')]+[1])[:3] if enc else (.5,.5 if w/h>1.2 else .4,1)
    cw=min(w,h*W/H)/z;ch=cw*H/W;x0=min(max(x*w-cw/2,0),w-cw);y0=min(max(y*h-ch/2,0),h-ch)
    return i.resize((W,H),Image.LANCZOS,box=(x0,y0,x0+cw,y0+ch))
def guarda(i,ruta):
    """la mejor calidad que quepa en el tope; si hay demasiado detalle, suaviza un poco y prueba otra vez"""
    while 1:
        a,z,mejor=30,82,None
        while a<=z:
            q=(a+z)//2;b=io.BytesIO();i.save(b,'WEBP',quality=q,method=4)
            if b.tell()<=TOPE:mejor=(b.getvalue(),q);a=q+1
            else:z=q-1
        if mejor:break
        i=i.filter(ImageFilter.GaussianBlur(.6))
    open(ruta,'wb').write(mejor[0]);return len(mejor[0]),mejor[1]
def main(orig,solo):
    L=[(l.rstrip('\n').split('|')+['',''])[:3] for l in open(os.path.join(RAIZ,'pruebas','montar-fotos.txt'),encoding='utf8') if l.strip()];os.makedirs(orig,exist_ok=True)
    L=[x for x in L if (x[0] in solo if solo else not os.path.exists(os.path.join(FOTOS,x[0]+'.webp')))]
    cr=os.path.join(FOTOS,'CREDITOS.md');txt=open(cr,encoding='utf8').read().split('\n');cab=[l for l in txt if not l.startswith('- `')];C={re.match(r'- `(.+?)\.webp`',l)[1]:l for l in txt if l.startswith('- `')}
    memo=os.path.join(orig,'fichas.json');F=json.load(open(memo,encoding='utf8')) if os.path.exists(memo) else {}
    F.update(fichas(list(dict.fromkeys(t for _,t,_ in L if t.startswith('File:') and t not in F))));json.dump(F,open(memo,'w',encoding='utf8'))
    for f,t,enc in L:
        ruta=os.path.join(orig,f+'.img')
        if t.startswith('File:'):
            d=F.get(t)
            if not d:print('✗ no está:',f,t);continue
            m=d.get('extmetadata',{});v=lambda k:re.sub(r'\s+',' ',re.sub('<[^>]+>','',m.get(k,{}).get('value',''))).strip();lic=v('LicenseShortName')
            if not LIBRE.match(lic) or re.search(r'\bN[CD]\b',lic):print('✗ licencia:',f,t,lic);continue
            marca=ruta+'.txt'
            if not os.path.exists(ruta) or not os.path.exists(marca) or open(marca,encoding='utf8').read()!=t:
                b=pide(d['thumburl'] if d['width']>1280 or t.lower().endswith('.svg') else d['url'])
                if not b:print('✗ no baja:',f);continue
                open(ruta,'wb').write(b);open(marca,'w',encoding='utf8').write(t);time.sleep(.3)
            lu=v('LicenseUrl');au=(v('Artist') or 'Autor desconocido')[:120].replace('[','(').replace(']',')')
            C[f]=f'- `{f}.webp`: [{t[5:]}](https://commons.wikimedia.org/wiki/{urllib.parse.quote(t.replace(" ","_"),safe=":/(),")}), {au}, '+(f'[{lic}]({lu})' if lu and not lic.lower().startswith('public') else lic)
        else:ruta=t if os.path.isabs(t) else os.path.join(orig,t)
        try:i=ImageOps.exif_transpose(Image.open(ruta))
        except OSError:print('✗ no se abre:',f);continue
        i=i.convert('RGBA');q=Image.new('RGBA',i.size,'white');q.alpha_composite(i);n,q=guarda(recorta(q.convert('RGB'),enc),os.path.join(FOTOS,f+'.webp'));print(f,f'{n/1024:.0f} KB, calidad {q}',flush=True)
    open(cr,'w',encoding='utf8',newline='\n').write('\n'.join(cab[:3]).rstrip('\n')+'\n\n'+'\n'.join(C[k] for k in sorted(C))+'\n')
if __name__=='__main__':main(sys.argv[1],set(sys.argv[2:]))
