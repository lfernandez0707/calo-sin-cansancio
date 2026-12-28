/* ================= LUZ Y ACABADO DEL 3D =================
   Doce técnicas en un solo sitio, para que las tengan todos los juegos sin tocarlos (las llama escena3d.js):
   1 ruido, 2 relieve (normal map), 3 brillo (roughness map), 4 rincones oscuros (AO), 5 sombras suaves, 6 luz que atraviesa las hojas (SSS), 7 reflejo plano, 8 cáusticas,
   9 luz de borde (fresnel), 10 neblina, 11 halo de las luces (bloom) y 12 color de cine (ACES).
   Las 1, 2, 3, 6 y 9 van en el material; la 7 y la 8, en Luz3D.agua() y Luz3D.espejo(); las demás, en la imagen ya pintada. En los móviles solo van las del material. */
const Luz3D=(()=>{
 let T=null,R=null,rt=null,ao=null,b1=null,b2=null,b3=null,b4=null,cua=null,cama=null,M={},ESPEJOS=new Set(),relojU={value:0},vistas=new WeakSet(),cielos={};
 const movil=()=>document.body.classList.contains('enmovil');
 const inicia=(t,r)=>{T=t;R=r;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.84};

 /* ---- 1, 2, 3, 6 y 9: el material ---- */
 /* cuánto brilla cada textura (1, nada) y cuánto relieve tiene */
 const RUG={tabla:.62,ladrillo:.92,teja:.7,piedra:.88,corteza:.95,aguja:.85,hoja:.7,tela:.97,chapa:.36,revoco:.94,nieve:.6,roca:.9,adoquin:.78},REL={tabla:1.2,ladrillo:1.6,teja:2,piedra:2,corteza:2,aguja:1.2,hoja:.8,tela:.7,chapa:1.4,revoco:.8,nieve:.6,roca:1.5,adoquin:1.8};
 /* el relieve y el brillo salen del mismo dibujo: lo oscuro está hundido y es más mate */
 function relieve(t){if(t.nor)return t;const c=t.image,w=c.width,h=c.height;if(!w)return t;const s=c.getContext('2d').getImageData(0,0,w,h).data,al=(x,y)=>{const i=(((y+h)%h)*w+(x+w)%w)*4;return(s[i]*.3+s[i+1]*.59+s[i+2]*.11)/255},N=new Uint8Array(w*h*4),B=new Uint8Array(w*h*4),k=REL[t.k]||1,ru=RUG[t.k]||.8;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((h-1-y)*w+x)*4,dx=(al(x-1,y)-al(x+1,y))*k,dy=(al(x,y+1)-al(x,y-1))*k,l=Math.hypot(dx,dy,1);N[j]=(dx/l*.5+.5)*255;N[j+1]=(dy/l*.5+.5)*255;N[j+2]=(1/l*.5+.5)*255;N[j+3]=255;B[j]=B[j+2]=0;B[j+1]=Math.min(255,(ru+(1-al(x,y))*.18)*255);B[j+3]=255}
  const hz=d=>{const q=new T.DataTexture(d,w,h,T.RGBAFormat);q.wrapS=q.wrapT=T.RepeatWrapping;q.magFilter=T.LinearFilter;q.minFilter=T.LinearMipmapLinearFilter;q.generateMipmaps=true;q.anisotropy=4;q.fija=1;q.needsUpdate=true;return q};t.nor=hz(N);t.bri=hz(B);return t}
 const RUIDO=`float rz(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
 float ru3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rz(i),rz(i+vec3(1,0,0)),f.x),mix(rz(i+vec3(0,1,0)),rz(i+vec3(1,1,0)),f.x),f.y),mix(mix(rz(i+vec3(0,0,1)),rz(i+vec3(1,0,1)),f.x),mix(rz(i+vec3(0,1,1)),rz(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float nube(vec3 p){return ru3(p)*.55+ru3(p*2.3)*.3+ru3(p*5.1)*.15;}
`;
 function acaba(s){
  s.vertexShader='varying vec3 vSit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSit=position;');
  s.fragmentShader='varying vec3 vSit;\n'+RUIDO+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float mancha=nube(vSit*RUIDO_E);diffuseColor.rgb*=1.+(mancha-.5)*RUIDO_F;if(max(diffuseColor.r,diffuseColor.g)>1.6)totalEmissiveRadiance+=diffuseColor.rgb*.9;`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(mancha-.5)*.22,.06,1.);')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {float bo=pow(1.-saturate(dot(geometryNormal,geometryViewDir)),3.);vec3 arr=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
     #if NUM_DIR_LIGHTS>0
      vec3 so=directionalLights[0].direction,cs=directionalLights[0].color;
      reflectedLight.indirectSpecular+=bo*cs*(.05+.13*saturate(dot(geometryNormal,arr)*.6+.4));
      #ifdef HOJA
       float tr=pow(saturate(dot(geometryViewDir,-normalize(so+geometryNormal*.35))),3.)*.55+saturate(-dot(geometryNormal,so))*.3;reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.05,1.1,.55)*cs*tr*.45;
      #endif
     #endif
    }`)}
 /* los colores de farolas, ventanas encendidas y bombillas: pasan de blanco, y eso es lo que hace halo */const LUCES=new Set([0xffdf7a,0xffe08a,0xffe27a,0xff9a5a,0xfff1a8]);
 const mat=(c,x={})=>{const{gradientMap,emisivo,...y}=x,t=y.map,k=t&&t.k;if(k){relieve(t);y.normalMap=t.nor;y.roughnessMap=t.bri;y.roughness=1}const m=new T.MeshStandardMaterial({color:c,roughness:.52,metalness:k==='chapa'?.35:0,...y});
  m.defines={...m.defines,RUIDO_E:'1.7',RUIDO_F:k?'.2':'.1',...(k==='hoja'||k==='aguja'?{HOJA:''}:{})};m.onBeforeCompile=acaba;if(!t&&typeof c==='number'&&LUCES.has(c))m.color.multiplyScalar(4);return m};

 /* ---- el cielo que se refleja en las cosas ---- */
 function entorno(co,noche){const k=co.getHexString()+(noche?1:0);if(cielos[k])return cielos[k];const e=new T.Scene(),g=new T.SphereGeometry(10,24,16),p=g.attributes.position,c=[],q=new T.Color(),al=co.clone().lerp(new T.Color(noche?0x0a1030:0xffffff),.35),ba=new T.Color(noche?0x2a2436:0x8a7660);
  for(let i=0;i<p.count;i++){const y=p.getY(i)/10;q.copy(y>0?co:ba).lerp(y>0?al:co,y>0?Math.min(1,y*1.6):Math.max(0,1+y*5)*.8);c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));e.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  const s=new T.Mesh(new T.SphereGeometry(1.5,12,8),new T.MeshBasicMaterial());s.material.color.setRGB(9,8,6.4).multiplyScalar(noche?.35:1);s.position.set(-4.4,7.4,4.2);e.add(s);const pm=new T.PMREMGenerator(R),r=pm.fromScene(e,.03).texture;pm.dispose();g.dispose();return cielos[k]=r}

 /* la primera vez que se ve una escena: sus luces, sus suelos y su cielo, al gusto de los materiales de aquí */
 function viste(e){if(vistas.has(e))return;vistas.add(e);const co=e.background&&e.background.isColor?e.background:new T.Color(0x9cc9e6),l={};co.getHSL(l);const noche=l.l<.3;e.environment=entorno(co,noche);e.environmentIntensity=noche?.32:.32;e.noche=noche;
  e.traverse(o=>{if(o.isHemisphereLight)o.intensity*=.5;else if(o.isDirectionalLight){o.intensity*=1.42;o.shadow.radius=3.2;e.sol=e.sol||o}else if(o.isMesh&&o.material.isMeshLambertMaterial&&!Object.prototype.hasOwnProperty.call(o.material,'onBeforeCompile')){const v=o.material;o.material=mat(v.color,{map:v.map,vertexColors:v.vertexColors,side:v.side,transparent:v.transparent,opacity:v.opacity,roughness:.8,depthWrite:v.depthWrite});o.material.defines.RUIDO_E='.33';o.material.defines.RUIDO_F='.34';v.dispose()}})}

 /* ---- 7 y 8: agua con reflejo y cáusticas, y suelos que reflejan ---- */
 /* m: una malla plana y quieta mirando hacia arriba. o: {agua: olas y cáusticas, fuerza: 0 a 1, rug: lo borroso del reflejo, manda: si hay varias, la altura que vale es la suya} */
 function espejo(m,o={}){const v=m.material,u={esp:{value:null},mEs:{value:new T.Matrix4()},t:relojU,fu:{value:o.fuerza??.5},hay:{value:0}},n=mat(v.color,{map:v.map,vertexColors:v.vertexColors,transparent:v.transparent,opacity:v.opacity,roughness:o.agua?.16:.35});if(o.agua){n.normalMap=n.roughnessMap=null;n.roughness=.16}n.defines={...n.defines,...(o.agua?{AGUA:''}:{}),RUG_ES:(o.rug??.0025).toFixed(4),FR0:o.agua?".32":".62",RUIDO_E:'.2',RUIDO_F:o.agua?'.16':'.12'};
  n.onBeforeCompile=s=>{acaba(s);Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vMu;varying vec4 vEs;uniform mat4 mEs;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 pMu=modelMatrix*vec4(transformed,1.);vMu=pMu.xyz;vEs=mEs*pMu;');
   s.fragmentShader='varying vec3 vMu;varying vec4 vEs;uniform sampler2D esp;uniform float t,fu,hay;\n'+s.fragmentShader
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec2 ola=vec2(0.);
     #ifdef AGUA
      {vec2 q=vMu.xz;float e=.12;
       #define OL(P) (nube(vec3((P)*.55+vec2(t*.16,t*.1),t*.22))+.45*nube(vec3((P)*1.7-vec2(t*.2,t*.05),t*.4)))
       float h=OL(q);ola=vec2(OL(q+vec2(e,0.))-h,OL(q+vec2(0.,e))-h)/e;float lj=1./(1.+length(vViewPosition)*.035);normal=normalize((viewMatrix*vec4(normalize(vec3(-ola.x*.42*lj,1.,-ola.y*.42*lj)),0.)).xyz);
       /* cáusticas: donde se cruzan dos capas de olas, la luz se junta */
       float c1=1.-abs(ru3(vec3(q*1.25+t*.32,t*.5))*2.-1.),c2=1.-abs(ru3(vec3(q.yx*1.45-t*.27,t*.42+7.))*2.-1.);diffuseColor.rgb+=vec3(.5,.62,.55)*pow(c1*c2,7.)*lj*.55;}
     #endif`)
    .replace('#include <opaque_fragment>',`if(hay>.5){vec2 e=vEs.xy/vEs.w+ola*.03;vec3 r=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*2.4+rz(vec3(gl_FragCoord.xy,1.))*6.28;r+=min(texture2D(esp,clamp(e+vec2(cos(a),sin(a))*sqrt(float(i)+.5)*RUG_ES,.002,.998)).rgb,vec3(1.6));}r/=8.;
      float fr=mix(FR0,1.,pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.));outgoingLight=mix(outgoingLight,r,clamp(fr*fu,0.,.62));}
     #include <opaque_fragment>`)};
  m.material=n;v.dispose();m.receiveShadow=true;m.esp={u,cam:new T.PerspectiveCamera(),manda:o.manda};return m}
 const A={};
 function reflejos(e,cam,an,al){
  let k=null;e.traverseVisible(o=>{if(o.esp&&(!k||o.esp.manda&&!k.esp.manda))k=o});if(!k)return;const E=k.esp;if(!A.n){A.n=new T.Vector3();A.p=new T.Vector3();A.c=new T.Vector3();A.v=new T.Vector3();A.t=new T.Vector3();A.pl=new T.Plane();A.q=new T.Vector4();A.w=new T.Vector4();A.r=new T.Matrix4()}
  const w=Math.max(2,an*.5|0),h=Math.max(2,al*.5|0);if(!A.rt)A.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType});if(A.rt.width!==w||A.rt.height!==h)A.rt.setSize(w,h);
  k.updateWorldMatrix(true,false);cam.updateWorldMatrix(true,false);A.p.setFromMatrixPosition(k.matrixWorld);A.c.setFromMatrixPosition(cam.matrixWorld);A.n.set(0,1,0);if(A.c.y<=A.p.y)return;const y2=2*A.p.y,V=E.cam;V.position.set(A.c.x,y2-A.c.y,A.c.z);A.r.extractRotation(cam.matrixWorld);A.t.set(0,0,-1).applyMatrix4(A.r).add(A.c);A.t.y=y2-A.t.y;V.up.set(0,1,0).applyMatrix4(A.r);V.up.y*=-1;V.lookAt(A.t);V.far=cam.far;V.updateMatrixWorld();V.projectionMatrix.copy(cam.projectionMatrix);
  const mt=E.u.mEs.value;mt.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse);
  A.pl.setFromNormalAndCoplanarPoint(A.n,A.p).applyMatrix4(V.matrixWorldInverse);A.q.set(A.pl.normal.x,A.pl.normal.y,A.pl.normal.z,A.pl.constant);const P=V.projectionMatrix.elements;A.w.set((Math.sign(A.q.x)+P[8])/P[0],(Math.sign(A.q.y)+P[9])/P[5],-1,(1+P[10])/P[14]);A.q.multiplyScalar(2/A.q.dot(A.w));P[2]=A.q.x;P[6]=A.q.y;P[10]=A.q.z+1;P[14]=A.q.w;
  /* los contornos de tinta, vistos desde abajo, lo taparían todo */const otros=[],tin=[];e.traverseVisible(o=>{if(o.esp)otros.push(o);else if(o.isMesh&&o.material.side===T.BackSide&&!o.children.length)tin.push(o)});otros.forEach(o=>{o.visible=false});tin.forEach(o=>{o.visible=false});const sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(A.rt);R.clear();R.render(e,V);R.setRenderTarget(null);R.shadowMap.autoUpdate=sh;tin.forEach(o=>{o.visible=true});otros.forEach(o=>{o.visible=true;o.esp.u.esp.value=A.rt.texture;o.esp.u.hay.value=1;if(o!==k)o.esp.u.mEs.value.copy(mt)})}

 /* ---- 4, 10, 11 y 12: la imagen ya pintada ---- */
 const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const pase=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;\n'+f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
 function prepara(){
  cama=new T.OrthographicCamera(-1,1,1,-1,0,1);cua=new T.Mesh(new T.PlaneGeometry(2,2));cua.frustumCulled=false;const h={type:T.HalfFloatType,depthBuffer:false};
  rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);ao=new T.WebGLRenderTarget(4,4,{depthBuffer:false});b1=new T.WebGLRenderTarget(4,4,h);b2=new T.WebGLRenderTarget(4,4,h);b3=new T.WebGLRenderTarget(4,4,h);b4=new T.WebGLRenderTarget(4,4,h);
  const POS=`uniform sampler2D pr;uniform mat4 inv;uniform float dosP;vec3 vp(vec2 q){float z=texture2D(pr,q).x;vec2 n=q;if(dosP>.5)n.x=fract(min(q.x,.99999)*2.);vec4 p=inv*vec4(vec3(n,z)*2.-1.,1.);return p.xyz/p.w;}`;
  M.ao=pase(POS+`uniform mat4 pro;uniform vec2 px;
   void main(){float z=texture2D(pr,u).x;if(z>.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(u),dx=vp(u+vec2(px.x,0.))-p,d2=p-vp(u-vec2(px.x,0.)),dy=vp(u+vec2(0.,px.y))-p,d3=p-vp(u-vec2(0.,px.y));if(abs(d2.z)<abs(dx.z))dx=d2;if(abs(d3.z)<abs(dy.z))dy=d3;vec3 n=normalize(cross(dx,dy));
    float RA=.75,o=0.,g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;vec2 es=vec2(pro[0][0],pro[1][1])*RA*.5/-p.z;es=min(es,vec2(.12));if(dosP>.5)es.x*=.5;
    for(int i=0;i<12;i++){float a=g+float(i)*2.4,r=sqrt((float(i)+.5)/12.);vec3 v=vp(u+vec2(cos(a),sin(a))*es*r)-p;float d=length(v);o+=max(0.,dot(v,n)/(d+.001)-.12)*smoothstep(RA*1.4,RA*.3,d);}
    gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.1,0.,1.)),1.);}`,{pr:{value:null},inv:{value:new T.Matrix4()},pro:{value:new T.Matrix4()},px:{value:new T.Vector2()},dosP:{value:0}});
  M.luz=pase(`uniform sampler2D im;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(im,u+px*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.9,l),1.);}`,{im:{value:null},px:{value:new T.Vector2()}});
  M.bor=pase(`uniform sampler2D im;uniform vec2 d;void main(){vec3 c=texture2D(im,u).rgb*.196;c+=(texture2D(im,u+d*1.41).rgb+texture2D(im,u-d*1.41).rgb)*.297;c+=(texture2D(im,u+d*3.29).rgb+texture2D(im,u-d*3.29).rgb)*.094;c+=(texture2D(im,u+d*5.2).rgb+texture2D(im,u-d*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}`,{im:{value:null},d:{value:new T.Vector2()}});
  M.fin=pase(POS+RUIDO+`uniform sampler2D im,ao,b2,b4;uniform vec2 pa;uniform float conAO,t,nie,fn,ff,noc;uniform mat4 mun;uniform vec3 cn,sol;
   vec3 aces(vec3 c){c*=EXPO/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
   void main(){vec3 c=texture2D(im,u).rgb;float z=texture2D(pr,u).x;
    if(conAO>.5&&z<.99999){float s=0.,w=0.,z0=vp(u).z;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 q=u+(vec2(i,j)-.5)*pa;float k=1./(1.+abs(vp(q).z-z0)*9.);s+=texture2D(ao,q).r*k;w+=k;}float a=s/w;c*=mix(vec3(a*.82+.03,a*.86+.02,a*.9+.06),vec3(1.),a);}
    if(dosP<.5){/* neblina: pegada al suelo, a trozos y teñida de sol donde se mira hacia él */vec3 p=(mun*vec4(vp(u),1.)).xyz,o=mun[3].xyz,d=p-o;float L=length(d);d/=L;
     if(z<.99999){float q=smoothstep(fn*.75,ff,L)*exp(-max(0.,p.y-min(0.,o.y-9.))*.16)*(.55+.9*nube(vec3(p.xz*.09+t*.05,t*.05)));vec3 k=mix(cn,vec3(1.,.86,.66),pow(max(0.,dot(d,sol)),5.)*.5*(1.-noc));c=mix(c,k*1.04,clamp(q*nie,0.,.7));}
     else{float y=clamp(d.y*2.2,-.2,1.);c=mix(c,mix(c*1.18+.03,c*vec3(.66,.78,.96),smoothstep(0.,1.,y)),.8);c+=vec3(1.,.8,.5)*pow(max(0.,dot(d,sol)),9.)*.25*(1.-noc);}}
    c+=texture2D(b2,u).rgb*.42+texture2D(b4,u).rgb*.5;c=aces(c);float g=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(g),c,1.36),0.,1.);c=mix(c,c*c*(3.-2.*c),.22);vec2 v=u-.5;c*=1.-dot(v,v)*.22;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(rz(vec3(gl_FragCoord.xy,fract(t)))-.5)/255.;}`,{im:{value:null},ao:{value:null},b2:{value:null},b4:{value:null},pr:{value:null},inv:M.ao.uniforms.inv,dosP:M.ao.uniforms.dosP,pa:{value:new T.Vector2()},conAO:{value:1},t:relojU,nie:{value:.5},fn:{value:30},ff:{value:90},noc:{value:0},mun:{value:new T.Matrix4()},cn:{value:new T.Color()},sol:{value:new T.Vector3(0,1,0)}});M.fin.defines={EXPO:'.84'}}
 const echa=(m,a)=>{cua.material=m;R.setRenderTarget(a);R.render(cua,cama)};
 const medida=(w,h)=>{if(rt.width===w&&rt.height===h)return;const f=(k,q)=>k.setSize(Math.max(2,w/q|0),Math.max(2,h/q|0));rt.setSize(w,h);f(ao,2);f(b1,4);f(b2,4);f(b3,10);f(b4,10)};
 /* pinta un cuadro. dos: pantalla partida, como en Escena3D. nivel: 0, todo; 1, sin rincones ni reflejos. Devuelve falso si toca pintar a la antigua */
 function pinta(e,cam,dos,nivel,t){
  relojU.value=t%1000;if(movil()||nivel>1)return false;if(!cua)prepara();const s=A.s=A.s||new T.Vector2();R.getDrawingBufferSize(s);const w=s.x,h=s.y,par=dos&&dos.va();if(w<4||h<4)return false;medida(w,h);
  if(!par&&!nivel)reflejos(e,cam,w,h);else e.traverseVisible(o=>{if(o.esp)o.esp.u.hay.value=0});
  R.setRenderTarget(rt);if(par){rt.scissorTest=true;dos.cams.forEach((c,k)=>{rt.viewport.set(k*w/2,0,w/2,h);rt.scissor.set(k*w/2,0,w/2,h);R.setRenderTarget(rt);dos.antes(k);R.render(e,c)});rt.scissorTest=false;rt.viewport.set(0,0,w,h);rt.scissor.set(0,0,w,h)}else R.render(e,cam);
  const c=par?dos.cams[0]:cam,a=M.ao.uniforms,f=M.fin.uniforms;a.inv.value.copy(c.projectionMatrixInverse);a.pro.value.copy(c.projectionMatrix);a.dosP.value=par?1:0;a.pr.value=f.pr.value=rt.depthTexture;a.px.value.set(1/w,1/h);if(!nivel)echa(M.ao,ao);
  M.luz.uniforms.im.value=rt.texture;M.luz.uniforms.px.value.set(1/w,1/h);echa(M.luz,b1);const B=M.bor.uniforms,bo=(i,o,x,y)=>{B.im.value=i.texture;B.d.value.set(x,y);echa(M.bor,o)};bo(b1,b2,1/b1.width,0);bo(b2,b1,0,1/b1.height);bo(b1,b2,1/b1.width,0);bo(b2,b3,1.5/b3.width,0);bo(b3,b4,0,1.5/b3.height);bo(b4,b3,1.5/b3.width,0);bo(b3,b4,0,1.5/b3.height);
  f.im.value=rt.texture;f.ao.value=ao.texture;f.pa.value.set(1/ao.width,1/ao.height);f.conAO.value=nivel?0:1;f.b2.value=b2.texture;f.b4.value=b4.texture;f.mun.value.copy(c.matrixWorld);const g=e.fog;f.nie.value=e.niebla??.13;f.fn.value=g?g.near:40;f.ff.value=g?g.far:120;f.cn.value.copy(g?g.color:new T.Color(0xffffff));f.noc.value=e.noche?1:0;if(e.sol)f.sol.value.copy(e.sol.position).sub(e.sol.target.position).normalize();
  echa(M.fin,null);return true}
 return{inicia,mat,viste,espejo,agua:(m,o={})=>espejo(m,{agua:1,fuerza:.75,...o}),pinta}
})();
