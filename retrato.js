/* ================= TALLER DE CARICATURAS =================
   Un retrato es una lista de rasgos; se guarda como texto corto: una cifra o letra por rasgo. */
const Retrato=(()=>{
 const T=TINTA,P=PAPEL,RASGOS={
  piel:['Clara','Rosada','Morena','Oscura','Tostada'],cara:['Ovalada','Redonda','Cuadrada','Alargada'],
  pelo:['Calvo','Corona de pelo','Corto','Raya al lado','De punta','Flequillo','Rizado corto','Media melena','Melena lisa','Melena rizada','Coleta','Trenzas','Moño','Melena ondulada','Rapado','Despeinado','Rizos arriba'],
  tinte:['Negro','Castaño','Rubio','Pelirrojo','Canoso','Castaño claro','Caoba','Entrecano'],cejas:['Normales','Pobladas','Finas','Levantada'],
  ojos:['Abiertos','Grandes','Risueños','Guiño'],nariz:['Normal','Chata','Grande','Larga'],boca:['Sonrisa','De oreja a oreja','Pícara','Seria','Mellada','Labios pintados'],
  barba:['Sin barba','Bigote','Perilla','De tres días','Corta','Larga'],gafas:['Sin gafas','Redondas','Cuadradas','De sol'],
  toque:['Nada','Pecas','Arrugas','Lunar','Coloretes','Pendientes'],cabeza:['Nada','Gorro de Papá Noel','Corona de rey','Gorro de lana','Acebo','Lazo','Gorra plana','Corona de flores'],
  ropa:['Jersey','Camisa y corbata','Pajarita','Collar','Bufanda','Jersey navideño','Americana y corbata','Americana','Vestido de flores','Camisa','Cuello redondo']};
 const K=Object.keys(RASGOS),C36=n=>n.toString(36);
 const lee=s=>{const o={};K.forEach((k,i)=>{const v=parseInt(String(s||'')[i],36);o[k]=v>=0&&v<RASGOS[k].length?v:0});return o};
 const escribe=o=>K.map(k=>C36(o[k]||0)).join('');
 const vale=s=>typeof s==='string'&&s.length===K.length&&/^[0-9a-z]+$/.test(s);
 const azarR=()=>{const o={};K.forEach(k=>o[k]=Math.floor(Math.random()*RASGOS[k].length));if(o.pelo>6)o.barba=0;if(Math.random()<.5)o.gafas=0;if(Math.random()<.4)o.toque=0;return escribe(o)};
 const st=(w=3.5)=>`stroke="${T}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
 const ROSTRO=['M-42-20C-45 30-24 59 0 59S45 30 42-20C40-62-40-62-42-20Z','M-47-14C-52 34-28 57 0 57S52 34 47-14C44-62-44-62-47-14Z','M-43-22L-42 22Q-38 57-16 59H16Q38 57 42 22L43-22C40-62-40-62-43-22Z','M-37-22C-41 34-22 66 0 66S41 34 37-22C35-64-35-64-37-22Z'];
 const SOMBRA=['M41-20C45 30 24 58 2 58 24 40 32 10 25-44 34-40 40-32 41-20Z','M46-14C51 33 28 56 4 56 28 40 37 8 30-44 40-38 45-28 46-14Z','M42-22L41 22Q37 56 14 58C30 38 32 8 27-44 38-42 42-34 42-22Z','M36-22C40 33 21 65 2 65 20 44 28 8 22-46 31-42 35-34 36-22Z'];
 const raya=(d,w=2)=>`<path d="${d}" fill="none" ${st(w)} opacity=".55"/>`;
 function dibuja(s,color='#a8261c'){
  const o=lee(s),piel=['#f3ead2','#f0cfb2','#cf9c6c','#8a5a3a','#e6b78e'][o.piel],pelo=['#3a2f28','#7a4f26','#d9ac4a','#b5532a','#f7f2e4','#a87a48','#8a3420','#5b534c'][o.tinte],osc=o.piel===3?'#f3ead2':T;
  const ancho=[1,1.1,1.02,.9][o.cara],alto=o.cara===3?7:0,pone=(d,x='')=>`<path d="${d}" fill="${pelo}" ${st()} ${x}/>`,g=(t,h)=>`<g transform="${t}">${h}</g>`,A=h=>g(`scale(${ancho} 1)`,h);
  const gorro=o.cabeza>0&&o.cabeza<4||o.cabeza===6;
  let atras='',alante='';
  const F={
   1:()=>alante=pone('M-42-22Q-52-8-44 16-38 8-39-14ZM42-22Q52-8 44 16 38 8 39-14Z')+(gorro?'':raya('M-14-50q14-5 28 0')),
   2:()=>alante=pone('M-44-10C-52-66-22-74 2-72S54-62 44-10L38-28Q20-40 0-38T-38-28Z')+raya('M-24-60q10-6 22-6M8-64q14 2 22 12'),
   3:()=>alante=pone('M-44-8C-54-62-24-78 6-74 38-72 52-46 44-8L39-26Q14-30-14-52-24-34-38-28Z')+raya('M-12-54Q10-64 32-48'),
   4:()=>alante=pone('M-44-10L-50-44-38-42-40-66-24-56-20-82-4-62 8-84 16-62 34-74 32-52 50-56 40-38 44-10 38-28Q0-40-38-28Z'),
   5:()=>alante=pone('M-45 0C-56-66-22-74 0-74S56-66 45 0L39-18Q30-24 28-20 18-26 14-20 4-26 0-20-10-26-14-20-24-26-28-20L-39-18Z')+raya('M-20-56q-6 16-4 28M0-58v28M20-56q6 16 4 28'),
   6:()=>{const b=[[-42,-16],[-46,-34],[-38,-52],[-24,-64],[-6,-70],[12,-70],[28,-62],[40,-50],[46,-33],[42,-16],[-26,-46],[-8,-52],[10,-52],[27,-45]];alante=b.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="${pelo}" ${st(3)}/>`).join('')+raya('M-26-60q6 6 0 10M8-64q6 6 0 10M34-48q-6 4-2 10')},
   7:()=>{atras=pone('M-46-20C-62-84 62-84 46-20L54 40Q40 50 28 42V0H-28V42Q-40 50-54 40Z');alante=pone('M-44 6C-54-66-22-76 0-76S54-66 44 6Q36-24 8-50-14-28-36-24Z')+raya('M8-50Q24-62 34-40')},
   8:()=>{atras=pone('M-46-20C-64-88 64-88 46-20L58 92Q40 104 24 94V0H-24V94Q-40 104-58 92Z')+raya('M-46 20l-4 60M46 20l4 60');alante=pone('M-44 10C-56-66-24-78 0-78S56-66 44 10Q38-30 0-52-38-30-44 10Z')+raya('M-4-70Q-28-60-36-36M4-70Q28-60 36-36')},
   9:()=>{const b=[];for(const l of[-1,1])[[44,-30],[52,-12],[56,8],[56,28],[54,48],[50,66],[40,78],[42,54],[42,32]].forEach(([x,y])=>b.push([l*x,y]));atras=b.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="${pelo}" ${st(3)}/>`).join('');alante=[[-40,-28],[-34,-48],[-20,-62],[0,-68],[20,-62],[34,-48],[40,-28],[-12,-50],[12,-50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="14" fill="${pelo}" ${st(3)}/>`).join('')},
   10:()=>{atras=pone('M30-56C70-78 86-30 70 26 68 44 56 48 54 34 60 0 56-26 36-34Z')+raya('M52-48q18 26 10 66');alante=pone('M-44-8C-54-66-22-74 0-74S54-66 44-8Q36-34 0-46-36-34-44-8Z')+raya('M-34-42Q0-70 34-52')+(gorro?'':`<circle cx="38" cy="-48" r="7" fill="${color}" ${st(3)}/>`)},
   11:()=>{for(const l of[-1,1])atras+=`<g transform="scale(${l} 1)">${pone('M40-14q18 8 12 24 10 10 2 22 8 12-2 22 4 12-6 18l-12-6q-2-10 4-18-8-10 0-20-6-12 2-22-6-10-6-18Z')}<path d="M36 70h20" stroke="${color}" stroke-width="8"/></g>`;alante=pone('M-45 0C-56-66-22-74 0-74S56-66 45 0Q38-32 0-48-38-32-45 0Z')+raya('M0-72v24')},
   12:()=>{atras=gorro?'':`<circle cx="0" cy="-82" r="21" fill="${pelo}" ${st()}/>`+raya('M-13-88q13-11 26 0M-15-78q15-9 30 0');alante=pone('M-45 8C-58-66-24-72 0-72S58-66 45 8Q38-28 12-42 0-34-12-42-38-28-45 8Z')+raya('M-34-26Q-24-52-6-58M34-26Q24-52 6-58')},
   13:()=>{atras=pone('M-46-20C-64-88 64-88 46-20Q62-4 52 14 66 30 54 48 64 66 48 86 36 94 26 82V0H-26V82Q-36 94-48 86-64 66-54 48-66 30-52 14-62-4-46-20Z')+raya('M-46 10q-8 18 0 34 6 16-2 32M46 10q8 18 0 34-6 16 2 32');alante=pone('M-44 14C-58-64-24-78 2-78S58-64 44 14Q46-10 34-24 20-34 10-54-6-30-26-24-46-10-44 14Z')+raya('M8-72Q-20-62-34-32M12-70Q32-58 40-28')},
   14:()=>alante=`<path d="M-42-14C-46-60-22-70 0-70S46-60 42-14L37-30Q24-52 0-52T-37-30Z" fill="${pelo}" stroke="none" opacity=".45"/>`,
   15:()=>alante=pone('M-44-6C-56-58-34-78-8-78 24-84 56-66 44-6L38-24 30-14 24-30 12-16 4-32-8-18-16-32-26-16-32-28-38-22Z')+raya('M-24-60q-4 14-2 26M-2-66q4 16 0 28M22-60q6 12 4 24'),
   16:()=>{alante=pone('M-43-8C-50-46-40-54 0-54S50-46 43-8L37-30Q0-44-37-30Z')+[[-32,-46],[-22,-58],[-8,-65],[8,-66],[22,-60],[33,-48],[-14,-48],[2,-51],[18,-47]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="${pelo}" ${st(3)}/>`).join('')+raya('M-24-60q6 4 1 9M4-66q6 4 1 9M26-56q-6 4-2 9')}};
  if(F[o.pelo])F[o.pelo]();
  const cej=['M-27-15q9-6 18-1M9-16q9-5 18 1','M-28-15q10-8 20-2M8-17q10-6 20 2','M-26-17q9-7 17-1M9-18q9-6 17 1','M-28-12q9-3 19 1M9-20q10-9 20-1'][o.cejas],cw=[4,8,2.5,5][o.cejas],cc=o.tinte===4&&o.piel<3?'#75684f':T;
  const ojo=['<ellipse cx="-17" cy="-2" rx="4" ry="5.5"/><ellipse cx="17" cy="-2" rx="4" ry="5.5"/>','<ellipse cx="-17" cy="-1" rx="6" ry="8"/><ellipse cx="17" cy="-1" rx="6" ry="8"/><g fill="#fff"><circle cx="-15" cy="-4" r="2.2"/><circle cx="19" cy="-4" r="2.2"/></g>',`<g fill="none" ${st(4)}><path d="M-24 1q7-8 14 0M10 1q7-8 14 0"/></g>`,`<ellipse cx="-17" cy="-2" rx="4" ry="5.5"/><path d="M9 0q8-6 16 1" fill="none" ${st(4)}/>`][o.ojos];
  const nar=['M1-3q8 14 1 18-6 2-8-2','M-6 11q6 7 13 0','M-1-4q15 17 5 22-11 4-14-3','M1-6q7 22 3 27-6 3-9-2'][o.nariz];
  const B={0:'',1:`<path d="M0 23q-13-8-25 5 3 9 13 6 8-1 12-6 4 5 12 6 10 3 13-6-12-13-25-5Z" fill="${pelo}" ${st(2.5)}/>`,2:`<path d="M-14 46q14-7 28 0l-3 13q-11 11-22 0Z" fill="${pelo}" ${st(3)}/>`,3:`<path d="M-39 14Q-34 58 0 58T39 14Q30 26 22 22T0 20-22 22-39 14Z" fill="url(#ht)"/>`,
   4:`<path d="M-43-6C-46 40-24 ${66+alto} 0 ${66+alto}S46 40 43-6Q38 18 22 20T0 18-22 20-43-6Z" fill="${pelo}" ${st()}/>`,5:`<path d="M-43-4C-52 60-22 98 0 98S52 60 43-4Q36 18 22 20T0 18-22 20-43-4Z" fill="${pelo}" ${st()}/>`+raya('M-28 40q6 24 20 40M28 40q-6 24-20 40M0 56v28')};
  const enB=o.barba>3,boc=['M-15 31q15 13 30 0','M-22 28q22 25 44 0Z','M-12 35q12 6 22-6','M-12 35h24','M-19 28q19 7 38 0-3 20-19 20t-19-20Z','M-14 33q7-7 14-2 7-5 14 2-14 14-28 0Z'][o.boca];
  const boca=o.boca===1||o.boca===4?`<path d="${boc}" fill="${T}" ${st(3)}/><path d="${o.boca===1?'M-17 30.5q17 6 34 0l-3 6q-14 5-28 0Z':'M-15 30q15 4 30 0l-2 6h-26Z'}" fill="#fff"/>${o.boca===4?`<path d="M1 30h8v7H1Z" fill="${T}"/>`:''}`:o.boca===5?`<path d="${boc}" fill="#a8261d" ${st(2.5)}/>`:`${enB?`<path d="M-17 27h34v13q-17 8-34 0Z" fill="${piel}" ${st(2.5)}/>`:''}<path d="${boc}" fill="none" stroke="${enB?T:osc}" stroke-width="4" stroke-linecap="round"/>`;
  const gaf=['',`<g fill="none" ${st()}><circle cx="-17" cy="-2" r="13.5"/><circle cx="17" cy="-2" r="13.5"/><path d="M-4-4q4-3 8 0M-30-4l-11-3M30-4l11-3"/></g>`,`<g fill="none" ${st()}><rect x="-32" y="-13" width="27" height="21" rx="5"/><rect x="5" y="-13" width="27" height="21" rx="5"/><path d="M-5-4h10M-32-6l-9-3M32-6l9-3"/></g>`,`<g fill="${T}" ${st()}><path d="M-33-11h29q0 21-14 21t-15-21ZM4-11h29q-1 21-15 21T4-11Z"/><path d="M-5-10H5M-33-9l-8-2M33-9l8-2"/></g><path d="M-27-7l8 0M10-7h8" stroke="#fff" stroke-width="3" opacity=".7"/>`][o.gafas];
  const toq=['',`<g fill="${osc}"><circle cx="-27" cy="13" r="1.8"/><circle cx="-21" cy="17" r="1.8"/><circle cx="-29" cy="20" r="1.8"/><circle cx="27" cy="13" r="1.8"/><circle cx="21" cy="17" r="1.8"/><circle cx="29" cy="20" r="1.8"/></g>`,`<g fill="none" stroke="${osc}" stroke-width="2" stroke-linecap="round" opacity=".75"><path d="M-14-33q14-4 28 0M-32 6q-5 1-7 4M32 6q5 1 7 4M-22 20q-5 5-4 11M22 20q5 5 4 11M-24 9q7 4 13 0M11 9q7 4 13 0"/></g>`,`<circle cx="22" cy="24" r="3" fill="${osc}"/>`,`<g fill="#a8261d" opacity=".4"><circle cx="-27" cy="17" r="8"/><circle cx="27" cy="17" r="8"/></g>`,`<g fill="#d3a03c" ${st(2.5)}><circle cx="${-42*ancho}" cy="22" r="5"/><circle cx="${42*ancho}" cy="22" r="5"/></g>`][o.toque];
  const cab=['',`<path d="M-45-34C-46-90 6-112 48-86 70-72 74-46 66-26 58-48 48-56 36-58 42-50 44-42 45-34Z" fill="${color}" ${st()}/><path d="M20-82q22 4 30 26" fill="none" ${st(2.5)}/><rect x="-53" y="-46" width="106" height="21" rx="10" fill="${P}" ${st()}/><circle cx="66" cy="-20" r="12" fill="${P}" ${st()}/>`,`<path d="M-48-32L-55-86-28-62 0-104 28-62 55-86 48-32Q0-18-48-32Z" fill="#d3a03c" ${st()}/><path d="M-48-46Q0-30 48-46L47-30Q0-16-47-30Z" fill="${color}" ${st(3)}/><g fill="${P}" ${st(2.5)}><circle cx="-55" cy="-88" r="6"/><circle cx="0" cy="-104" r="7"/><circle cx="55" cy="-88" r="6"/></g>`,`<path d="M-48-36C-50-98 50-98 48-36Z" fill="${color}" ${st()}/><path d="M-41-58l10-9 10 9 10-9 11 9 10-9 10 9 10-9 11 9" fill="none" stroke="${P}" stroke-width="4"/><rect x="-54" y="-46" width="108" height="18" rx="8" fill="${P}" ${st()}/><circle cx="0" cy="-90" r="14" fill="${P}" ${st()}/>`,
   `<g transform="translate(26 -58)" ${st(2.5)}><path d="M0 0q-8-13-20-10 0-8-12-8 6 9 0 16 10 2 13 9 8-7 19-7ZM0 0q8-13 20-10 0-8 12-8-6 9 0 16-10 2-13 9-8-7-19-7Z" fill="#50612f"/><g fill="#a8261d"><circle cx="-5" cy="3" r="5.5"/><circle cx="6" cy="3" r="5.5"/><circle cx="0" cy="-5" r="5.5"/></g></g>`,`<g transform="translate(24 -62)" fill="${color}" ${st(3)}><path d="M0 0L-22-13V13ZM0 0L22-13V13Z"/><circle r="6"/></g>`,`<g transform="translate(0 9)"><path d="M-48-36C-54-76-26-84 6-82 40-82 56-60 50-38Q4-52-48-36Z" fill="${P}" ${st()}/><path d="M-50-34Q0-56 52-36 58-28 50-26 0-44-50-24-58-28-50-34Z" fill="${P}" ${st()}/><path d="M-42-50Q0-66 46-50M-30-66Q4-76 36-66" fill="none" ${st(1.8)} opacity=".6"/><circle cx="4" cy="-82" r="4" fill="${P}" ${st(2.5)}/></g>`,`<path d="M-44-34Q0-74 44-34" fill="none" stroke="#50612f" stroke-width="6"/>${[[-42,-34],[-30,-47],[-15,-55],[0,-58],[15,-55],[30,-47],[42,-34]].map(([x,y])=>`<g transform="translate(${x} ${y})" fill="#fffaf0" ${st(2)}><circle cx="-4" cy="-3" r="5"/><circle cx="4" cy="-3" r="5"/><circle cx="-4" cy="4" r="5"/><circle cx="4" cy="4" r="5"/><circle r="3" fill="#d3a03c" stroke="none"/></g>`).join('')}`][o.cabeza];
  const y0=alto,rop=[`<path d="M-22 ${64}Q0 86 22 64L27 72Q0 96-27 72Z" fill="${color}" ${st(3)}/>`,`<path d="M-24 64L0 88 24 64 34 78 14 104 0 88-14 104-34 78Z" fill="${P}" ${st(3)}/><path d="M-7 88H7L11 132H-11Z" fill="${T}"/>`,`<path d="M-24 64L0 84 24 64 32 76 0 100-32 76Z" fill="${P}" ${st(3)}/><path d="M0 86l-24-12v25ZM0 86l24-12v25Z" fill="${T}" stroke="${P}" stroke-width="2"/>`,`<path d="M-30 66Q0 118 30 66L18 62Q0 84-18 62Z" fill="${piel}" ${st(3)}/><g fill="${P}" ${st(2)}>${[-24,-16,-8,0,8,16,24].map(x=>`<circle cx="${x}" cy="${90-x*x/34}" r="5"/>`).join('')}</g>`,`<path d="M-36 62q36 26 72 0l8 17q-44 27-88 0Z" fill="${P}" ${st(3)}/><path d="M14 86l24-4 8 46-26 6Z" fill="${P}" ${st(3)}/><path d="M-20 75v13M0 79v13M35 95l-16 3M38 109l-15 3" stroke="${T}" stroke-width="5"/>`,`<path d="M-22 64Q0 86 22 64L27 72Q0 96-27 72Z" fill="${P}" ${st(3)}/><path d="M-72 112l12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10" fill="none" stroke="${P}" stroke-width="5"/><g fill="${P}"><circle cx="-60" cy="122" r="3"/><circle cx="-36" cy="122" r="3"/><circle cx="-12" cy="122" r="3"/><circle cx="12" cy="122" r="3"/><circle cx="36" cy="122" r="3"/><circle cx="60" cy="122" r="3"/></g>`,`<path d="M-24 62L0 124 24 62 30 74 0 132-30 74Z" fill="${P}" ${st(3)}/><path d="M-24 64L0 132 24 64Z" fill="${P}" ${st(3)}/><path d="M-7 82H7L5 92 11 122 0 132-11 122-5 92Z" fill="${T}"/><path d="M-24 62L-46 78-34 90-42 96-4 132H4L42 96 34 90 46 78 24 62 0 124Z" fill="${color}" ${st(3)}/>`,`<path d="M-24 62L0 124 24 62 30 74 0 132-30 74Z" fill="${P}" ${st(3)}/><path d="M-24 64L0 132 24 64Z" fill="${P}" ${st(3)}/><path d="M-24 62L-46 78-34 90-42 96-4 132H4L42 96 34 90 46 78 24 62 0 124Z" fill="${color}" ${st(3)}/>`,`<path d="M-30 66L0 104 30 66 20 62Q0 82-20 62Z" fill="${piel}" ${st(3)}/>${[[-56,104],[-36,92],[-40,120],[-14,116],[14,120],[38,94],[42,120],[58,106]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?.8:1})" fill="${i%3?P:'#d3a03c'}"><circle cx="0" cy="-5" r="4"/><circle cx="5" cy="-1" r="4"/><circle cx="3" cy="5" r="4"/><circle cx="-3" cy="5" r="4"/><circle cx="-5" cy="-1" r="4"/><circle r="2.500" fill="${T}"/></g>`).join('')}`,`<path d="M-24 62L0 86 24 62 36 76 12 98 0 86-12 98-36 76Z" fill="${P}" ${st(3)}/><path d="M0 88V132" ${st(2.5)}/><g fill="${P}" ${st(1.5)}><circle cx="6" cy="104" r="3"/><circle cx="6" cy="120" r="3"/></g>`,`<path d="M-26 64Q0 82 26 64 42 74 36 86 14 98 0 84-14 98-36 86-42 74-26 64Z" fill="${P}" ${st(3)}/>`][o.ropa];
  return A(atras)+`<path d="M-80 132C-80 84-44 70-16 66L16 66C44 70 80 84 80 132Z" fill="${color}" ${st()}/><path d="M-17 40v28q17 14 34 0V40Z" fill="${piel}" ${st(3)}/><path d="M-17 ${54+y0}q17 14 34 0v12q-17 14-34 0Z" fill="url(#ht)"/>${rop}<path d="${ROSTRO[o.cara]}" fill="${piel}" ${st()}/><path d="${SOMBRA[o.cara]}" fill="url(#ht)" opacity=".8"/>`
   +toq+A(B[o.barba])+`<path d="${cej}" fill="none" stroke="${o.piel===3&&o.tinte!==4?T:cc}" stroke-width="${cw}" stroke-linecap="round"/><g fill="${T}">${ojo}</g>${boca}<path d="${nar}" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>${gaf}`+A(alante+cab)}
 /* retratos ya hechos, para elegir de un toque */
 const HECHOS=[
  {piel:1,cara:0,pelo:0,tinte:4,barba:4,ropa:7},
  {piel:1,pelo:8,tinte:0,cejas:2,ropa:8},
  {piel:1,cara:0,pelo:13,tinte:1,cejas:2,ojos:2,boca:1,toque:5,ropa:8},
  {piel:1,cara:3,pelo:8,tinte:0,boca:1,ropa:9},
  {piel:1,cara:0,pelo:1,tinte:4,barba:4,gafas:2,cabeza:6,ropa:7},
  {piel:1,cara:2,pelo:5,tinte:0,cejas:1,ropa:9},
  {piel:1,cara:1,pelo:7,tinte:5,cejas:2,gafas:2,boca:5,ropa:8},
  {piel:4,pelo:8,tinte:0,cejas:1,boca:2,toque:5,ropa:3},
  {piel:1,cara:1,pelo:16,tinte:0,cejas:1,gafas:2,boca:2,ropa:9},
  {piel:1,cara:1,pelo:13,tinte:5,boca:1,ropa:8},
  {piel:4,cara:2,pelo:3,tinte:7,boca:1,ropa:6},
  {piel:1,pelo:15,tinte:0,ojos:1,boca:2,ropa:9},
  {piel:1,cara:1,pelo:16,tinte:1,ojos:1,boca:1,ropa:9},
  {piel:1,cara:1,pelo:8,tinte:0,ojos:1,toque:4,cabeza:7,ropa:10},
  {piel:1,pelo:13,tinte:6,cejas:2,boca:1,ropa:8},
  {piel:4,cara:3,pelo:2,tinte:0,cejas:1,ropa:6},
  {piel:1,cara:0,pelo:7,tinte:4,gafas:1,boca:1,ropa:8},
  {piel:1,cara:1,pelo:1,tinte:4,barba:1,ropa:7},
  {piel:3,cara:0,pelo:2,tinte:1,boca:1,cabeza:3,ropa:4},
  {piel:1,cara:0,pelo:2,tinte:1,toque:1,cabeza:1,ropa:8},
  {piel:1,cara:0,pelo:13,tinte:1,cabeza:2,ropa:5},
  {piel:1,cara:0,pelo:2,tinte:5,boca:1,cabeza:4,ropa:0},
  {piel:1,cara:0,pelo:9,tinte:1,cejas:1,ropa:3},
  {piel:1,cara:0,pelo:8,tinte:1,gafas:2,ropa:10},
  {piel:1,cara:1,pelo:2,tinte:0,cejas:1,boca:1,barba:3,cabeza:6,ropa:10},
  {piel:1,cara:3,pelo:8,tinte:5,boca:1,ropa:10},
  {piel:1,cara:1,pelo:1,tinte:7,cejas:1,ropa:9},
  {piel:2,cara:3,pelo:14,tinte:4,cejas:1,barba:4,ropa:10},
  {piel:1,cara:0,pelo:7,tinte:7,gafas:1,boca:1,ropa:3},
  {piel:1,cara:3,pelo:8,tinte:1,boca:1,ropa:4},
  {piel:1,cara:1,pelo:7,tinte:4,gafas:2,toque:2,boca:3,ropa:8},
  {piel:1,cara:0,pelo:3,tinte:4,gafas:2,ropa:10},
  {piel:0,cara:0,pelo:0,tinte:1,ojos:1,ropa:4},
  {piel:1,cara:0,pelo:0,tinte:4,gafas:2,barba:4,boca:1,ropa:7}].map(escribe);
 const svg=(s,c)=>`<svg class="cara" viewBox="-92 -112 184 244" aria-hidden="true">${dibuja(s,c)}</svg>`;
 return{HECHOS,RASGOS,K,lee,escribe,vale,azar:azarR,dibuja,svg};
})();
/* el taller, en el móvil: se toca un rasgo y se ve cómo queda en la propia cara */
const Taller={
 /* cara: rasgos, '@n' de la familia o un número (sin elegir) · cogidos: los '@n' que ya llevan otros. Si no se toca nada, no cambia nada */
 abre(cara,color,alCerrar,cogidos=[]){
  const N={hechos:'La familia',piel:'Piel',cara:'Cara',pelo:'Pelo',tinte:'Color de pelo',cejas:'Cejas',ojos:'Ojos',nariz:'Nariz',boca:'Boca',barba:'Barba',gafas:'Gafas',toque:'Detalles',cabeza:'Gorro',ropa:'Ropa'};
  let d=document.getElementById('taller');if(!d){d=document.createElement('dialog');d.id='taller';d.setAttribute('aria-label','Tu caricatura');document.body.appendChild(d)}
  const F=Personajes.LISTA;let pj=Personajes.vale(cara)?cara:'',tocado=Retrato.vale(cara),yo=Retrato.lee(tocado?cara:Retrato.HECHOS[Math.max(0,F.findIndex(x=>x.id===pj))]),k=tocado?'cara':'hechos';
  d.innerHTML='<div class="tlv"></div><div class="tlt" role="group" aria-label="Rasgos"></div><div class="tlo"></div><div class="tlb"><button type="button" class="btn" data-z="azar">Al azar</button><button type="button" class="btn red" data-z="fin">¡Este soy yo!</button></div>';
  const [v,t,o]=d.children;o.insertAdjacentHTML('beforebegin',Filtro.caja('taller'));const fil=o.previousElementSibling;Filtro.vacia('taller');
  const pinta=()=>{fil.hidden=k!=='hechos';v.innerHTML=pj?Personajes.svg(pj,color):tocado?Retrato.svg(Retrato.escribe(yo),color):caraSVG(cara,color);
   t.innerHTML=['hechos',...Retrato.K].map(x=>`<button type="button" data-k="${x}" aria-pressed="${x===k}">${N[x]}</button>`).join('');
   o.innerHTML=k==='hechos'?F.map((x,i)=>`<button type="button" data-i="${i}" aria-label="${esc(mvSabe(x.id)||'Personaje '+(i+1))}" aria-pressed="${x.id===pj}" ${cogidos.includes(x.id)?'disabled':''}>${Personajes.svg(x.id,color)}<span>${esc(mvSabe(x.id))}</span></button>`).join(''):Retrato.RASGOS[k].map((n,i)=>`<button type="button" data-i="${i}" aria-pressed="${yo[k]===i}">${Retrato.svg(Retrato.escribe({...yo,[k]:i}),color)}<span>${n}</span></button>`).join('');Filtro.aplica(d)};
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=t.scrollLeft,y=o.scrollTop;
   if(b.dataset.z==='fin')return d.close();
   if(b.dataset.z==='azar'){yo=Retrato.lee(Retrato.azar());pj='';tocado=true}else if(b.dataset.k)k=b.dataset.k;else if(k==='hechos'){pj=F[+b.dataset.i].id;yo=Retrato.lee(Retrato.HECHOS[+b.dataset.i])}else{yo[k]=+b.dataset.i;pj='';tocado=true}
   const s=b.dataset.k?`[data-k=${k}]`:b.dataset.i?`[data-i="${b.dataset.i}"]`:'';pinta();t.scrollLeft=x;if(!b.dataset.k)o.scrollTop=y;else o.scrollTop=0;if(s)d.querySelector(s).focus({preventScroll:true})};
  d.onclose=()=>{const c=pj||(tocado?Retrato.escribe(yo):'');d.innerHTML='';if(c)alCerrar(c)};pinta();d.showModal()},
 cierra(){const d=document.getElementById('taller');if(d&&d.open)d.close()}
};
