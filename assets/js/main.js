(function(){
'use strict';
/* ============ UTILS ============ */
const $=(s,c)=> (c||document).querySelector(s);
const $$=(s,c)=> Array.from((c||document).querySelectorAll(s));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const money=n=>'US$ '+Math.round(n).toLocaleString('es-ES');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=window.matchMedia('(pointer: fine)').matches;
const root=document.documentElement;
const tweens={};
function tween(key,from,to,dur,fn){
  if(tweens[key])cancelAnimationFrame(tweens[key]);
  if(reduced||dur<=0){fn(to);return;}
  const t0=performance.now();
  const step=t=>{const p=clamp((t-t0)/dur,0,1);const e=1-Math.pow(1-p,3);fn(from+(to-from)*e);if(p<1)tweens[key]=requestAnimationFrame(step);};
  tweens[key]=requestAnimationFrame(step);
}
function toast(msg,kind){
  const box=$('#toasts');
  while(box.children.length>=3)box.firstChild.remove();
  const el=document.createElement('div');
  el.className='toast '+(kind||'');
  const icon=kind==='warn'?'i-zap':kind==='info'?'i-bot':'i-check';
  el.innerHTML='<svg class="ic"><use href="#'+icon+'"/></svg><span>'+msg+'</span>';
  box.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),320);},3600);
}

/* ============ ESTADO ============ */
const SVC_NAMES={web:'Desarrollo web',dis:'Diseño gráfico',ia:'Agentes IA'};
const state={
  filter:'todos', billing:'once', plan:null, meeting:null,
  est:{services:new Set(['web']),scope:4,urgency:'std',extras:new Set()},
  priceLow:1150, priceHigh:1500
};

/* ============ DATA: PROYECTOS ============ */
const PROJECTS=[
 {id:'aurea',title:'Aurea Café',sub:'E-commerce + identidad de marca',cats:['web','dis'],pc:'#FFB020',year:'2026',metric:'+38 % ventas online',
  desc:['Aurea tostaba un café excepcional y lo vendía con una web genérica que no le hacía justicia. Rediseñamos la marca completa —logo, packaging y sistema visual— y construimos una tienda Shopify a medida con suscripciones de café y checkout en un paso.',
        'El nuevo sistema visual se extiende del paquete físico a la pantalla sin costuras, y los recordatorios automáticos de recompra (agente IA) recuperan clientes justo cuando su bolsa está por terminarse.'],
  results:[['+38 %','ventas online en 90 días'],['1.9 s','carga en móvil'],['4.9 ★','reseñas post-compra']],
  stack:['Shopify','Next.js','Figma','Klaviyo','GPT-4o']},
 {id:'nebula',title:'Nébula Fitness',sub:'Plataforma de reservas y membresías',cats:['web'],pc:'#3BE0FF',year:'2025',metric:'+61 % reservas',
  desc:['Tres sucursales, tres agendas en papel y un teléfono que no paraba de sonar. Construimos una web app con reservas en tiempo real, pagos con Stripe y membresías autogestionables desde el móvil.',
        'El panel interno muestra ocupación por clase y por sede; los recordatorios por WhatsApp redujeron las ausencias a menos de la mitad.'],
  results:[['+61 %','reservas online'],['−47 %','ausencias a clases'],['8 h','semanales ahorradas en recepción']],
  stack:['React','Node.js','Stripe','Supabase','WhatsApp API']},
 {id:'bruma',title:'Casa Bruma',sub:'Identidad · packaging · dirección de arte',cats:['dis'],pc:'#FF4D8D',year:'2026',metric:'3× menciones en prensa',
  desc:['Un restaurante de autor que quería sentirse como lo que era: cocina de niebla, fuego y montaña. Creamos una identidad tipográfica con carácter, un sistema de menús modulares y packaging que la gente fotografía antes de abrir.',
        'La dirección de arte cubre carta, vajilla, señalética y sesiones fotográficas. La marca hizo el resto: la prensa local empezó a llamar.'],
  results:[['3×','menciones en prensa gastronómica'],['+52 %','seguidores orgánicos en 4 meses'],['2','premios de diseño regional']],
  stack:['Figma','Illustrator','Dirección de arte','Fotografía']},
 {id:'atlas',title:'Atlas Legal',sub:'Agente de recepción y calificación de casos',cats:['ia'],pc:'#C6FF4A',year:'2026',metric:'−96 % tiempo de respuesta',
  desc:['Un estudio jurídico perdía casos porque respondía consultas en horas, no en minutos. Desplegamos un agente que recibe cada consulta, la clasifica por área y urgencia, verifica conflictos básicos y responde con el tono del estudio.',
        'Los casos viables llegan al abogado con un resumen estructurado y una propuesta de honorarios pre-armada. Los humanos solo intervienen donde aporta valor: el criterio legal.'],
  results:[['−96 %','tiempo de primera respuesta'],['+34 %','casos convertidos'],['0','consultas perdidas fuera de horario']],
  stack:['GPT-4o','n8n','Supabase','Gmail API','Calendly']},
 {id:'kilo',title:'Kilo Store',sub:'Tienda online + pedidos automatizados',cats:['web','ia'],pc:'#3BE0FF',year:'2025',metric:'3 h → 42 s por pedido',
  desc:['Mayorista de insumos con pedidos por WhatsApp que alguien cargaba a mano en una planilla. Construimos una tienda Astro ultrarrápida con precios por volumen y un agente que convierte mensajes de WhatsApp en pedidos estructurados.',
        'El flujo calcula totales, verifica stock, genera el PDF de la orden y avisa a logística. Lo que tomaba tres horas de trabajo administrativo ahora toma 42 segundos.'],
  results:[['42 s','por pedido procesado'],['+27 %','ticket promedio con precios por volumen'],['12.400','pedidos sin carga manual']],
  stack:['Astro','MercadoPago','Make','WhatsApp API','PDF Monkey']},
 {id:'musa',title:'Musa Records',sub:'Identidad + agente de contenido semanal',cats:['dis','ia'],pc:'#FF4D8D',year:'2026',metric:'+4 h libres por semana',
  desc:['Sello independiente con una identidad potente y cero tiempo para redes. Además de renovar su sistema visual (portadas, merch, press kits), entrenamos un agente con el archivo del sello y su voz de marca.',
        'Cada lunes el agente propone el calendario semanal, genera copys y piezas sobre las plantillas de marca, y espera un único botón de aprobación antes de publicar en todas las redes.'],
  results:[['+4 h','libres cada semana'],['5','piezas semanales publicadas'],['+89 %','engagement en 3 meses']],
  stack:['Figma','GPT-4o','Buffer','Make','Analytics']}
];
const CAT_LABEL={web:'WEB',dis:'DISEÑO',ia:'AGENTE IA'};

/* Arte SVG generativo por proyecto */
function artFor(id,uid){
  const project=PROJECTS.find(item=>item.id===id);
  const label=project?'Arte de '+project.title+': '+project.sub:'Arte de proyecto EIDOS Studio';
  const g='g'+uid, noise='<rect width="400" height="260" filter="url(#noiseF)" opacity="0.07"/>';
  const grid='<path d="M0 65h400M0 130h400M0 195h400M100 0v260M200 0v260M300 0v260" stroke="rgba(255,255,255,0.05)"/>';
  let inner='';
  if(id==='aurea')inner='<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A0F2E"/><stop offset="1" stop-color="#2E1430"/></linearGradient><linearGradient id="'+g+'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB020"/><stop offset="1" stop-color="#FF4D8D"/></linearGradient></defs><rect width="400" height="260" fill="url(#'+g+')"/>'+grid+'<circle cx="310" cy="120" r="46" fill="url(#'+g+'b)"/><circle cx="310" cy="120" r="66" stroke="#FFB020" fill="none" opacity=".6"/><circle cx="310" cy="120" r="88" stroke="#FF4D8D" fill="none" opacity=".4"/><circle cx="310" cy="120" r="110" stroke="#FFB020" fill="none" opacity=".2"/><text x="36" y="150" font-family="Unbounded,sans-serif" font-weight="800" font-size="82" fill="url(#'+g+'b)">Aa</text><text x="38" y="212" font-family="JetBrains Mono,monospace" font-size="13" letter-spacing="7" fill="#F4EDE2">AUREA CAFÉ</text>';
  else if(id==='nebula')inner='<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#081226"/><stop offset="1" stop-color="#0B2140"/></linearGradient><radialGradient id="'+g+'b"><stop offset="0" stop-color="#3BE0FF"/><stop offset="1" stop-color="#7C5CFF"/></radialGradient><pattern id="'+g+'p" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#3BE0FF" opacity=".35"/></pattern></defs><rect width="400" height="260" fill="url(#'+g+')"/><rect width="400" height="260" fill="url(#'+g+'p)"/><ellipse cx="285" cy="125" rx="105" ry="38" stroke="#3BE0FF" fill="none" opacity=".5" transform="rotate(-18 285 125)"/><circle cx="285" cy="125" r="46" fill="url(#'+g+'b)"/><circle cx="352" cy="80" r="7" fill="#C6FF4A"/><text x="36" y="212" font-family="JetBrains Mono,monospace" font-size="13" letter-spacing="7" fill="#BFEFFF">NÉBULA FIT</text><text x="36" y="70" font-family="Unbounded,sans-serif" font-weight="700" font-size="44" fill="#EAEDFB">N°</text>';
  else if(id==='bruma')inner='<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B0F26"/><stop offset="1" stop-color="#2B1030"/></linearGradient><filter id="'+g+'f"><feGaussianBlur stdDeviation="26"/></filter></defs><rect width="400" height="260" fill="url(#'+g+')"/><circle cx="120" cy="90" r="60" fill="#FF4D8D" opacity=".65" filter="url(#'+g+'f)"/><circle cx="290" cy="170" r="70" fill="#7C5CFF" opacity=".6" filter="url(#'+g+'f)"/><circle cx="330" cy="60" r="40" fill="#FFB020" opacity=".5" filter="url(#'+g+'f)"/><text x="36" y="152" font-family="Unbounded,sans-serif" font-weight="700" font-size="58" fill="#F7F2FA">bruma</text><text x="38" y="212" font-family="JetBrains Mono,monospace" font-size="12" letter-spacing="6" fill="#E7B8CD">CASA BRUMA — IDENTIDAD</text>';
  else if(id==='atlas')inner='<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B1610"/><stop offset="1" stop-color="#12291B"/></linearGradient></defs><rect width="400" height="260" fill="url(#'+g+')"/>'+grid+'<g fill="#C6FF4A"><rect x="52" y="120" width="16" height="90" opacity=".9"/><rect x="84" y="80" width="16" height="130" opacity=".7"/><rect x="116" y="140" width="16" height="70" opacity=".9"/><rect x="148" y="60" width="16" height="150" opacity=".55"/><rect x="180" y="110" width="16" height="100" fill="#FF4D8D"/><rect x="212" y="90" width="16" height="120" opacity=".8"/><rect x="244" y="130" width="16" height="80" opacity=".6"/></g><polyline points="60,100 130,60 200,90 270,45 340,70" stroke="#C6FF4A" fill="none" stroke-width="2" opacity=".8"/><g fill="#0B1610" stroke="#C6FF4A" stroke-width="2"><circle cx="60" cy="100" r="5"/><circle cx="130" cy="60" r="5"/><circle cx="200" cy="90" r="5"/><circle cx="270" cy="45" r="5"/><circle cx="340" cy="70" r="5"/></g><text x="300" y="212" font-family="JetBrains Mono,monospace" font-size="13" letter-spacing="7" fill="#D9FFB0">ATLAS</text>';
  else if(id==='kilo')inner='<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A1220"/><stop offset="1" stop-color="#12203C"/></linearGradient></defs><rect width="400" height="260" fill="url(#'+g+')"/>'+grid+'<g stroke-width="2"><path d="M90 150l35-20 35 20-35 20z" fill="#3BE0FF" opacity=".85" stroke="none"/><path d="M90 150v34l35 20v-34z" fill="#1FA8C9" stroke="none"/><path d="M160 150v34l-35 20v-34z" fill="#1273A0" stroke="none"/><path d="M180 100l30-17 30 17-30 17z" fill="#C6FF4A" opacity=".9" stroke="none"/><path d="M180 100v28l30 17v-28z" fill="#93C22E" stroke="none"/><path d="M240 100v28l-30 17v-28z" fill="#6E9420" stroke="none"/></g><path d="M255 140 C 300 120, 310 90, 345 80" stroke="#7C5CFF" stroke-width="2" stroke-dasharray="5 5" fill="none"/><rect x="288" y="150" width="86" height="46" rx="12" fill="#151936" stroke="#C6FF4A"/><circle cx="312" cy="173" r="4" fill="#C6FF4A"/><circle cx="331" cy="173" r="4" fill="#C6FF4A" opacity=".7"/><circle cx="350" cy="173" r="4" fill="#C6FF4A" opacity=".4"/><text x="36" y="226" font-family="JetBrains Mono,monospace" font-size="13" letter-spacing="7" fill="#BFEFFF">KILO STORE</text>';
  else inner='<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#190F22"/><stop offset="1" stop-color="#2A1136"/></linearGradient><linearGradient id="'+g+'b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFB020"/><stop offset="1" stop-color="#FF4D8D"/></linearGradient></defs><rect width="400" height="260" fill="url(#'+g+')"/><circle cx="310" cy="115" r="66" stroke="#FF4D8D" fill="none" stroke-width="2" opacity=".8"/><circle cx="310" cy="115" r="24" stroke="#FF4D8D" fill="none" opacity=".5"/><circle cx="310" cy="115" r="5" fill="#FF4D8D"/><g fill="url(#'+g+'b)">'+[28,52,80,44,96,120,70,110,58,88,36,64].map((h,i)=>'<rect x="'+(38+i*15)+'" y="'+(180-h)+'" width="8" height="'+h+'" rx="3"/>').join('')+'</g><path d="M52 210l16 9-16 9z" fill="#C6FF4A"/><text x="90" y="226" font-family="JetBrains Mono,monospace" font-size="13" letter-spacing="7" fill="#F0C4DA">MUSA RECORDS</text>';
  return '<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+label+'">'+inner+noise+'</svg>';
}

/* ============ NAV / MENÚ / SCROLL FX ============ */
const nav=$('#navBar'), progress=$('#navProgress'), floatCta=$('#floatCta');
let activeSection='inicio', scrollDirty=true;
function markScroll(){scrollDirty=true;}
window.addEventListener('scroll',markScroll,{passive:true});
window.addEventListener('resize',markScroll,{passive:true});

const plxEls=$$('[data-plx]');
const procSteps=$('#procSteps'), procFill=$('#procFill');
function scrollFx(){
  const y=window.scrollY;
  const max=document.documentElement.scrollHeight-innerHeight;
  progress.style.transform='scaleX('+(max>0?y/max:0)+')';
  nav.classList.toggle('solid',y>24);
  floatCta.classList.toggle('show',y>innerHeight*0.85&&activeSection!=='contacto');
  if(!reduced&&y<innerHeight*1.4){
    plxEls.forEach(el=>{
      const r=parseFloat(el.dataset.plx)||0;
      el.style.transform='translate3d(0,'+(y*r).toFixed(1)+'px,0) rotate(var(--rot,0deg))';
    });
  }
  if(procSteps){
    const rect=procSteps.getBoundingClientRect();
    const p=clamp((innerHeight*0.55-rect.top)/rect.height,0,1);
    procFill.style.height=(p*100).toFixed(1)+'%';
    $$('.step',procSteps).forEach(s=>{
      const sr=s.getBoundingClientRect();
      s.classList.toggle('lit',sr.top<innerHeight*0.6);
    });
  }
}
(function loop(){requestAnimationFrame(loop);if(scrollDirty){scrollDirty=false;scrollFx();}})();

/* Scrollspy + cambio de tono ambiental */
const HUES={};
$$('section[data-hue]').forEach(s=>HUES[s.id]=s.dataset.hue);
let canvasTarget={r:124,g:92,b:255};
function hexRgb(h){return{r:parseInt(h.slice(1,3),16),g:parseInt(h.slice(3,5),16),b:parseInt(h.slice(5,7),16)};}
function setActive(id){
  if(!HUES[id])return;
  activeSection=id;
  root.style.setProperty('--amb',HUES[id]);
  canvasTarget=hexRgb(HUES[id]);
  $$('.nav-link').forEach(a=>{
    const on=a.getAttribute('href')==='#'+id;
    a.classList.toggle('active',on);
    if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
  });
}
const spy=new IntersectionObserver(es=>{
  es.forEach(e=>{if(e.isIntersecting)setActive(e.target.id);});
},{rootMargin:'-40% 0px -55% 0px'});
Object.keys(HUES).forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el);});
setActive('inicio');

/* Menú móvil */
const menuBtn=$('#menuBtn');
function openMenu(){root.classList.add('menu-open');menuBtn.setAttribute('aria-expanded','true');$('#mobileMenu').setAttribute('aria-hidden','false');}
function closeMenu(){root.classList.remove('menu-open');menuBtn.setAttribute('aria-expanded','false');$('#mobileMenu').setAttribute('aria-hidden','true');}
menuBtn.addEventListener('click',openMenu);
$('#menuClose').addEventListener('click',closeMenu);
$$('.m-link').forEach(a=>a.addEventListener('click',closeMenu));
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('menu-open'))closeMenu();});

/* Marquee: duplicar grupo */
const mq=$('#mqTrack');mq.appendChild(mq.children[0].cloneNode(true));

/* Reveals */
const revIO=new IntersectionObserver(es=>{
  es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revIO.unobserve(e.target);}});
},{threshold:0.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-rev]').forEach(el=>revIO.observe(el));

/* Contadores */
const cntIO=new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(!e.isIntersecting)return;
    cntIO.unobserve(e.target);
    const target=parseInt(e.target.dataset.count,10);
    tween('cnt'+target,0,target,1500,v=>{e.target.textContent=Math.round(v).toLocaleString('es-ES');});
  });
},{threshold:0.5});
$$('[data-count]').forEach(el=>cntIO.observe(el));

/* Spotlight + magnéticos */
if(finePointer&&!reduced){
  document.addEventListener('pointermove',e=>{
    const s=e.target.closest('.spot');
    if(s){const r=s.getBoundingClientRect();s.style.setProperty('--mx',(e.clientX-r.left)+'px');s.style.setProperty('--my',(e.clientY-r.top)+'px');}
  },{passive:true});
  $$('.magnet').forEach(btn=>{
    btn.addEventListener('pointermove',e=>{
      const r=btn.getBoundingClientRect();
      const dx=clamp((e.clientX-r.left-r.width/2)*0.18,-7,7);
      const dy=clamp((e.clientY-r.top-r.height/2)*0.28,-6,6);
      btn.style.transform='translate('+dx+'px,'+dy+'px)';
    });
    btn.addEventListener('pointerleave',()=>{btn.style.transform='';});
  });
}

/* ============ CANVAS DE NODOS ============ */
const canvas=$('#bgCanvas'), ctx=canvas.getContext('2d');
let nodes=[], W=0, H=0, cur={r:124,g:92,b:255};
let px=-9999, py=-9999;
window.addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;},{passive:true});
window.addEventListener('pointerleave',()=>{px=-9999;py=-9999;});
function sizeCanvas(){
  const dpr=Math.min(devicePixelRatio||1,2);
  W=innerWidth;H=innerHeight;
  canvas.width=W*dpr;canvas.height=H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const n=clamp(Math.round(W*H/22000),22,78);
  nodes=Array.from({length:n},()=>({
    x:Math.random()*W,y:Math.random()*H,
    vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,
    r:1.1+Math.random()*1.5,glow:Math.random()<.09
  }));
}
let resizeT;
window.addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(()=>{sizeCanvas();if(reduced)drawStatic();},160);});
function drawFrame(){
  cur.r+=(canvasTarget.r-cur.r)*.045;cur.g+=(canvasTarget.g-cur.g)*.045;cur.b+=(canvasTarget.b-cur.b)*.045;
  const col=Math.round(cur.r)+','+Math.round(cur.g)+','+Math.round(cur.b);
  ctx.clearRect(0,0,W,H);
  for(const n of nodes){
    n.x+=n.vx;n.y+=n.vy;
    const dx=n.x-px,dy=n.y-py,d2=dx*dx+dy*dy;
    if(d2<19600&&d2>0.01){const d=Math.sqrt(d2);const f=(140-d)/140*.5;n.x+=dx/d*f;n.y+=dy/d*f;}
    if(n.x<-20)n.x=W+20;if(n.x>W+20)n.x=-20;if(n.y<-20)n.y=H+20;if(n.y>H+20)n.y=-20;
  }
  ctx.lineWidth=1;
  for(let i=0;i<nodes.length;i++){
    for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i],b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
      if(d2<12100){
        ctx.strokeStyle='rgba('+col+','+((1-Math.sqrt(d2)/110)*.34).toFixed(3)+')';
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }
  }
  for(const n of nodes){
    if(n.glow){ctx.shadowBlur=12;ctx.shadowColor='rgba('+col+',.9)';}
    ctx.fillStyle='rgba('+col+','+(n.glow?'.95':'.6')+')';
    ctx.beginPath();ctx.arc(n.x,n.y,n.glow?n.r+1:n.r,0,6.2832);ctx.fill();
    ctx.shadowBlur=0;
  }
}
function drawStatic(){
  const col=canvasTarget.r+','+canvasTarget.g+','+canvasTarget.b;
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='rgba('+col+',.5)';
  for(const n of nodes){ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,6.2832);ctx.fill();}
}
sizeCanvas();
if(reduced){drawStatic();}
else{(function cLoop(){requestAnimationFrame(cLoop);if(document.hidden)return;drawFrame();})();}

/* ============ FEED DEL HERO ============ */
const FEED=[
 {t:'<b>Lead respondido</b> en 8 s — Atlas Legal',sync:false},
 {t:'Cotización PDF enviada — <b>Kilo Store</b>',sync:false},
 {t:'Cita agendada para el martes — <b>Óptima</b>',sync:false},
 {t:'Sincronizando CRM · 3 registros nuevos',sync:true},
 {t:'<b>5 publicaciones</b> programadas — Musa',sync:false},
 {t:'Pedido #4.812 procesado sin intervención',sync:false},
 {t:'Reporte semanal generado y enviado',sync:false},
 {t:'Carrito abandonado recuperado — <b>Aurea</b>',sync:false}
];
const feedEl=$('#heroFeed'), feedCount=$('#feedCount');
let feedIdx=0, feedN=128, heroVisible=true;
function feedPush(){
  const m=FEED[feedIdx%FEED.length];feedIdx++;
  const li=document.createElement('li');
  if(m.sync)li.className='sync';
  li.innerHTML='<svg class="ic"><use href="#'+(m.sync?'i-refresh':'i-check')+'"/></svg><span>'+m.t+'</span>';
  feedEl.prepend(li);
  while(feedEl.children.length>4)feedEl.lastChild.remove();
  if(feedIdx%3===0){feedN++;feedCount.textContent=feedN+' tareas hoy';}
}
feedPush();feedPush();feedPush();
new IntersectionObserver(es=>{heroVisible=es[0].isIntersecting;},{threshold:0.05}).observe($('#inicio'));
if(!reduced)setInterval(()=>{if(heroVisible&&!document.hidden)feedPush();},2700);

/* ============ SERVICIOS (acordeón) ============ */
$$('.svc-row').forEach(row=>{
  $('.svc-head',row).addEventListener('click',()=>{
    const open=row.classList.contains('open');
    $$('.svc-row').forEach(r=>{r.classList.remove('open');$('.svc-head',r).setAttribute('aria-expanded','false');});
    if(!open){row.classList.add('open');$('.svc-head',row).setAttribute('aria-expanded','true');}
  });
});
$$('.svc-quote').forEach(b=>b.addEventListener('click',()=>{
  state.est.services.add(b.dataset.svc);renderEst();
  document.getElementById('contacto').scrollIntoView({behavior:reduced?'auto':'smooth'});
  toast(SVC_NAMES[b.dataset.svc]+' añadido al cotizador.','info');
}));
$$('.foot-svc').forEach(b=>b.addEventListener('click',()=>{
  const row=$('.svc-'+b.dataset.svc);
  $$('.svc-row').forEach(r=>{r.classList.remove('open');$('.svc-head',r).setAttribute('aria-expanded','false');});
  row.classList.add('open');$('.svc-head',row).setAttribute('aria-expanded','true');
  document.getElementById('servicios').scrollIntoView({behavior:reduced?'auto':'smooth'});
}));

/* ============ PROYECTOS ============ */
const grid=$('#projGrid'), projCount=$('#projCount');
function filteredProjects(){return state.filter==='todos'?PROJECTS:PROJECTS.filter(p=>p.cats.includes(state.filter));}
function renderProjects(){
  const list=filteredProjects();
  projCount.textContent=String(list.length).padStart(2,'0')+' PROYECTO'+(list.length===1?'':'S');
  grid.innerHTML=list.map((p,i)=>
    '<button class="proj-card spot" data-id="'+p.id+'" style="--d:'+(i*0.07)+'s;--pc:'+p.pc+'">'+
    '<span class="proj-art">'+artFor(p.id,'c'+p.id)+'</span>'+
    '<span class="proj-info">'+
      '<span class="proj-top"><span class="proj-cat">'+p.cats.map(c=>CAT_LABEL[c]).join(' + ')+'</span><span class="proj-year">'+p.year+'</span></span>'+
      '<span class="proj-title">'+p.title+'</span>'+
      '<span class="proj-sub">'+p.sub+'</span>'+
      '<span class="proj-foot"><span class="proj-metric">▸ '+p.metric+'</span><span class="proj-see">Ver caso<svg class="ic"><use href="#i-up-right"/></svg></span></span>'+
    '</span></button>').join('');
}
$$('.filter-btn').forEach(b=>{
  const f=b.dataset.filter;
  const n=f==='todos'?PROJECTS.length:PROJECTS.filter(p=>p.cats.includes(f)).length;
  b.innerHTML=b.textContent+'<small>'+n+'</small>';
  b.addEventListener('click',()=>{
    $$('.filter-btn').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');state.filter=f;renderProjects();
  });
});
grid.addEventListener('click',e=>{
  const card=e.target.closest('.proj-card');
  if(card)openProject(card.dataset.id,card);
});
renderProjects();

/* ============ MODALES (gestor genérico) ============ */
let openModalEl=null, lastFocus=null, modalKeyHandler=null;
function lockScroll(){
  const sbw=innerWidth-document.documentElement.clientWidth;
  root.style.setProperty('--sbw',sbw+'px');
  root.classList.add('locked');
}
function unlockScroll(){root.classList.remove('locked');}
function openModal(el,trigger){
  if(openModalEl)closeModal(true);
  openModalEl=el;lastFocus=trigger||document.activeElement;
  lockScroll();
  el.classList.add('open');
  const focusables=()=>$$('button, [href], input, select, textarea',el).filter(x=>!x.disabled&&x.offsetParent!==null);
  modalKeyHandler=e=>{
    if(e.key==='Escape'){closeModal();return;}
    if(e.key==='Tab'){
      const f=focusables();if(!f.length)return;
      const first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  };
  document.addEventListener('keydown',modalKeyHandler);
  const x=$('.modal-x',el);if(x)x.focus();
}
function closeModal(keepLock){
  if(!openModalEl)return;
  openModalEl.classList.remove('open');
  document.removeEventListener('keydown',modalKeyHandler);
  openModalEl=null;
  if(!keepLock){unlockScroll();if(lastFocus&&lastFocus.focus)lastFocus.focus();}
}
$$('.modal').forEach(m=>{
  $$('[data-close]',m).forEach(c=>c.addEventListener('click',()=>closeModal()));
});

/* Modal de proyecto */
let pmId=null;
function fillProject(id){
  pmId=id;
  const p=PROJECTS.find(x=>x.id===id);
  $('#pmArt').innerHTML=artFor(p.id,'m'+p.id);
  $('#pmTags').innerHTML=p.cats.map(c=>'<span class="chip" style="color:'+p.pc+';border-color:'+p.pc+'55"><span class="dot"></span>'+CAT_LABEL[c]+'</span>').join('')+'<span class="chip">'+p.year+'</span>';
  $('#pmTitle').textContent=p.title;
  $('#pmSub').textContent=p.sub;
  $('#pmDesc').innerHTML=p.desc.map(d=>'<p>'+d+'</p>').join('');
  $('#pmResults').innerHTML=p.results.map(r=>'<div class="pm-res"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>').join('');
  $('#pmStack').innerHTML=p.stack.map(s=>'<span class="chip">'+s+'</span>').join('');
  $('.modal-box',$('#projModal')).scrollTop=0;
}
function openProject(id,trigger){fillProject(id);openModal($('#projModal'),trigger);}
function pmStep(dir){
  const list=filteredProjects();
  const i=list.findIndex(p=>p.id===pmId);
  fillProject(list[(i+dir+list.length)%list.length].id);
}
$('#pmPrev').addEventListener('click',()=>pmStep(-1));
$('#pmNext').addEventListener('click',()=>pmStep(1));
$('#pmCta').addEventListener('click',()=>{
  const p=PROJECTS.find(x=>x.id===pmId);
  p.cats.forEach(c=>state.est.services.add(c));
  renderEst();closeModal();
  document.getElementById('contacto').scrollIntoView({behavior:reduced?'auto':'smooth'});
  toast('Servicios de "'+p.title+'" cargados en tu consulta.','info');
});

/* ============ LABORATORIO IA ============ */
const TAG_COLORS={WEBHOOK:'#3BE0FF',ORQUESTADOR:'#9A7BFF',CRM:'#FFB020',IA:'#C6FF4A',EMAIL:'#FF4D8D',CALENDAR:'#3BE0FF',SLACK:'#FF4D8D',WHATSAPP:'#C6FF4A',DOCS:'#FFB020',PDF:'#FF4D8D',CMS:'#3BE0FF',REDES:'#FF4D8D',ANALYTICS:'#FFB020',SISTEMA:'#9AA3C7'};
const SCENARIOS={
 lead:{name:'Responder un lead',result:{t:'Lead atendido en 8 segundos',d:'El agente calificó la consulta, creó la ficha en el CRM y envió una propuesta personalizada con enlace de agenda.',m:'−96 % respuesta'},
  steps:[
   {tag:'WEBHOOK',txt:'Nuevo lead recibido: "Consulta por tienda online — Kilo Store"',stage:0,d:700},
   {tag:'ORQUESTADOR',txt:'Analizando intención… probabilidad de compra: 0.87',stage:1,d:950},
   {tag:'IA',txt:'Clasificado: e-commerce · PYME · presupuesto medio-alto',stage:1,d:850},
   {tag:'CRM',txt:'Ficha creada #LD-2417 · etiquetas: e-commerce, PYME, caliente',stage:2,d:800},
   {tag:'IA',txt:'Redactando respuesta con el tono de marca del estudio…',stage:2,d:1100},
   {tag:'IA',txt:'Propuesta sugerida: plan Órbita + integración de pagos',stage:2,d:900},
   {tag:'EMAIL',txt:'Enviado a lead@kilostore.com · asunto optimizado ✓',stage:2,d:850},
   {tag:'CALENDAR',txt:'Enlace de agenda incluido · 3 huecos disponibles',stage:2,d:750},
   {tag:'ORQUESTADOR',txt:'Flujo completado sin intervención humana ✓',stage:3,d:900}]},
 quote:{name:'Cotizar por WhatsApp',result:{t:'Propuesta PDF enviada en 42 s',d:'Del mensaje al PDF con marca, precios y condiciones — sin que nadie del equipo tocara un teclado.',m:'3 h → 42 s'},
  steps:[
   {tag:'WHATSAPP',txt:'Mensaje entrante: "Hola, ¿cuánto sale una web para mi clínica?"',stage:0,d:750},
   {tag:'ORQUESTADOR',txt:'Contexto recuperado: contacto nuevo · sector salud',stage:1,d:900},
   {tag:'IA',txt:'Extrayendo requisitos: web + reservas + recordatorios',stage:1,d:1000},
   {tag:'CRM',txt:'Oportunidad creada #OP-0932 · valor estimado US$ 2.800',stage:2,d:800},
   {tag:'DOCS',txt:'Calculando alcance: 5 páginas · 2 flujos IA · urgencia estándar',stage:2,d:950},
   {tag:'PDF',txt:'Propuesta generada con plantilla de marca (4 páginas) ✓',stage:2,d:1000},
   {tag:'WHATSAPP',txt:'PDF enviado + resumen en texto con el precio destacado',stage:2,d:850},
   {tag:'CRM',txt:'Seguimiento programado: +48 h si no hay respuesta',stage:2,d:750},
   {tag:'ORQUESTADOR',txt:'Flujo completado · equipo notificado en #ventas ✓',stage:3,d:850}]},
 content:{name:'Publicar la semana',result:{t:'5 piezas publicadas y medidas',d:'Calendario, copys, piezas sobre plantillas de marca y publicación multi-red con un solo clic de aprobación.',m:'+4 h / semana'},
  steps:[
   {tag:'ORQUESTADOR',txt:'Lunes 07:00 · activando flujo de contenido semanal',stage:0,d:700},
   {tag:'IA',txt:'Leyendo calendario editorial y métricas de la semana pasada',stage:1,d:950},
   {tag:'IA',txt:'Proponiendo 5 temas: 2 educativos, 2 casos, 1 behind-the-scenes',stage:1,d:1000},
   {tag:'IA',txt:'Copys redactados en el tono de Musa Records ✓',stage:2,d:950},
   {tag:'CMS',txt:'Piezas generadas sobre plantillas de marca (5 formatos)',stage:2,d:1000},
   {tag:'SLACK',txt:'Paquete enviado a aprobación · botón único ✓',stage:2,d:800},
   {tag:'ORQUESTADOR',txt:'Aprobación humana recibida: "adelante" (1 clic)',stage:2,d:900},
   {tag:'REDES',txt:'Publicando en Instagram, LinkedIn y X · horarios óptimos',stage:2,d:950},
   {tag:'ANALYTICS',txt:'Medición activa · reporte del viernes programado',stage:2,d:800},
   {tag:'ORQUESTADOR',txt:'Semana publicada · 4 h devueltas al equipo ✓',stage:3,d:850}]}
};
const consoleEl=$('#console'), conLog=$('#conLog'), conBar=$('#conBar'),
      conStatusText=$('#conStatusText'), conRun=$('#conRun'), conTime=$('#conTime'),
      stopBtn=$('#stopBtn'), repeatBtn=$('#repeatBtn'), speedSel=$('#speedSel'),
      conResult=$('#conResult'), pipeNodes=$$('.pnode'), pipeLines=$$('.pline');
const runner={sc:null,idx:0,timer:null,clock:null,t0:0,running:false,speed:1};
function fmtElapsed(ms){
  const s=ms/1000,m=Math.floor(s/60);
  return m+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s%1)*10);
}
function setStatus(txt,cls){
  consoleEl.classList.remove('running','done','stopped');
  if(cls)consoleEl.classList.add(cls);
  conStatusText.textContent=txt;
}
function lightPipe(stage){
  pipeNodes.forEach((n,i)=>n.classList.toggle('lit',i<=stage));
  pipeLines.forEach((l,i)=>l.classList.toggle('lit',i<stage));
}
function stopRunner(silent){
  clearTimeout(runner.timer);clearInterval(runner.clock);
  runner.timer=null;runner.clock=null;runner.running=false;
  stopBtn.disabled=true;
  if(!silent){
    setStatus('DETENIDO','stopped');
    appendLog('SISTEMA','Ejecución detenida por el usuario.','sys');
  }
}
function appendLog(tag,txt,cls){
  const idle=$('#labIdle');if(idle)idle.remove();
  const el=document.createElement('div');
  el.className='ln'+(cls?' '+cls:'');
  const c=TAG_COLORS[tag]||'#9AA3C7';
  el.innerHTML='<span class="t">'+fmtElapsed(performance.now()-runner.t0)+'</span><span class="tag" style="color:'+c+';border-color:'+c+'55">'+tag+'</span><span class="txt">'+txt+'</span>';
  conLog.appendChild(el);
  conLog.scrollTop=conLog.scrollHeight;
}
function runScenario(key){
  stopRunner(true);
  const sc=SCENARIOS[key];
  runner.sc=key;runner.idx=0;runner.running=true;runner.t0=performance.now();
  conLog.innerHTML='';conResult.classList.remove('show');conBar.style.width='0%';
  lightPipe(-1);
  $$('.scenario').forEach(b=>b.classList.toggle('active',b.dataset.sc===key));
  conRun.textContent='RUN-'+Math.random().toString(36).slice(2,6).toUpperCase();
  conTime.textContent='0:00.0';
  setStatus('EJECUTANDO','running');
  stopBtn.disabled=false;repeatBtn.disabled=true;
  runner.clock=setInterval(()=>{conTime.textContent=fmtElapsed(performance.now()-runner.t0);},100);
  appendLog('SISTEMA','Iniciando flujo: '+sc.name+' · velocidad '+runner.speed+'×');
  const next=()=>{
    if(!runner.running)return;
    if(runner.idx>=sc.steps.length){finishRun(sc);return;}
    const step=sc.steps[runner.idx];
    runner.timer=setTimeout(()=>{
      if(!runner.running)return;
      appendLog(step.tag,step.txt);
      lightPipe(step.stage);
      runner.idx++;
      conBar.style.width=(runner.idx/sc.steps.length*100)+'%';
      next();
    },step.d/runner.speed);
  };
  next();
}
function finishRun(sc){
  runner.running=false;
  clearInterval(runner.clock);runner.clock=null;
  stopBtn.disabled=true;repeatBtn.disabled=false;
  setStatus('COMPLETADO','done');
  conTime.textContent=fmtElapsed(performance.now()-runner.t0);
  $('#resTitle').textContent=sc.result.t;
  $('#resDesc').textContent=sc.result.d;
  $('#resMetric').textContent=sc.result.m;
  conResult.classList.add('show');
  toast('Agente completó "'+sc.name+'" ✓');
}
$$('.scenario').forEach(b=>b.addEventListener('click',()=>runScenario(b.dataset.sc)));
stopBtn.addEventListener('click',()=>{stopRunner(false);repeatBtn.disabled=false;});
repeatBtn.addEventListener('click',()=>{if(runner.sc)runScenario(runner.sc);});
speedSel.addEventListener('change',()=>{runner.speed=parseFloat(speedSel.value);toast('Velocidad del agente: '+speedSel.value+'×','info');});

/* ============ PROCESO: indicador sticky ============ */
const PROC_INFO=[
 ['01','Escucha y estrategia','Objetivos claros antes de abrir Figma o el editor de código.'],
 ['02','Diseño y prototipo','Apruebas viendo un prototipo navegable, no imaginando.'],
 ['03','Construcción','Código, agentes y contenido real — con avances cada viernes.'],
 ['04','Lanzamiento y órbita','Deploy, métricas y 60 días de acompañamiento. Todo tuyo.']
];
const procInd=$('#procInd');
let procCur=0;
const procIO=new IntersectionObserver(es=>{
  es.forEach(e=>{
    if(!e.isIntersecting)return;
    const i=parseInt(e.target.dataset.step,10);
    if(i===procCur)return;
    procCur=i;
    procInd.classList.add('swap');
    setTimeout(()=>{
      $('#procNum').textContent=PROC_INFO[i][0];
      $('#procName').textContent=PROC_INFO[i][1];
      $('#procDesc').textContent=PROC_INFO[i][2];
      procInd.classList.remove('swap');
    },220);
  });
},{rootMargin:'-42% 0px -42% 0px'});
$$('.step').forEach(s=>procIO.observe(s));

/* ============ PLANES ============ */
const billToggle=$('#billToggle');
function setBilling(mode){
  state.billing=mode;
  billToggle.classList.toggle('monthly',mode==='monthly');
  $('#billOnce').classList.toggle('active',mode==='once');
  $('#billMonthly').classList.toggle('active',mode==='monthly');
  $('#billOnce').setAttribute('aria-pressed',mode==='once');
  $('#billMonthly').setAttribute('aria-pressed',mode==='monthly');
  $$('.price-num').forEach(el=>{
    const v=parseInt(el.dataset[mode],10);
    el.textContent=money(v);
    el.classList.remove('flip');void el.offsetWidth;el.classList.add('flip');
  });
  $$('.price-unit').forEach(el=>el.textContent=mode==='once'?'/ proyecto':'/ mes');
  $$('.note-dyn').forEach(el=>{
    if(mode==='monthly'){el.textContent='Sin permanencia · cancela cuando quieras';}
    else{
      const plan=el.closest('.plan').querySelector('.plan-name').textContent;
      el.textContent=plan==='Chispa'?'Entrega en 2–3 semanas':plan==='Órbita'?'Entrega en 4–6 semanas':'Entrega en 6–10 semanas';
    }
  });
  $('#billHint').textContent=mode==='once'
    ?'Pago único: 40% al inicio · 40% al aprobar diseño · 20% al lanzar.'
    :'Plan mensual: mismo equipo, alcance continuo. Ideal tras el lanzamiento.';
  renderSummary();
}
$('#billOnce').addEventListener('click',()=>setBilling('once'));
$('#billMonthly').addEventListener('click',()=>setBilling('monthly'));
$$('.plan-cta').forEach(b=>b.addEventListener('click',()=>{
  state.plan=b.dataset.plan;
  renderSummary();
  document.getElementById('contacto').scrollIntoView({behavior:reduced?'auto':'smooth'});
  toast('Plan '+state.plan+' seleccionado. Completa tu consulta ↓','info');
}));

/* ============ TESTIMONIOS ============ */
const QUOTES=[
 {q:'Pasamos de responder consultas al día siguiente a hacerlo en segundos. El agente de Atlas nos trajo un 34% más de casos — y yo volví a tener tardes libres.',n:'Diego Fuentes',r:'Socio · Atlas Legal',c:'#C6FF4A',i:'DF'},
 {q:'La web nueva no solo es preciosa: vende. Las suscripciones de café y los recordatorios automáticos subieron las ventas un 38% en tres meses. Cada peso invertido volvió.',n:'Laura Méndez',r:'Fundadora · Aurea Café',c:'#FFB020',i:'LM'},
 {q:'Entendieron la marca mejor que nosotros. El sistema visual funciona del packaging a la web sin una sola costura. Y el prototipo antes del código nos ahorró semanas de idas y vueltas.',n:'Camila Ríos',r:'Directora · Nébula Fitness',c:'#3BE0FF',i:'CR'},
 {q:'Lo que más valoro: entregan todo. Código, archivos, flujos documentados. Trabajamos con ellos hace dos años porque cada proyecto termina mejor de lo que lo imaginamos.',n:'Marcos Silva',r:'Gerente · Kilo Store',c:'#FF4D8D',i:'MS'}
];
const carTrack=$('#carTrack'), carDots=$('#carDots'), carCount=$('#carCount');
let carIdx=0, carHover=false, carFocus=false, carVisible=false;
carTrack.innerHTML=QUOTES.map(t=>
 '<article class="quote-card"><span class="q-mark">“</span><p class="q-text">'+t.q+'</p>'+
 '<div class="q-foot"><span class="avatar" style="background:'+t.c+'">'+t.i+'</span>'+
 '<span class="q-who"><b>'+t.n+'</b><span>'+t.r+'</span></span>'+
 '<span class="q-stars">'+Array(5).fill('<svg class="ic fill"><use href="#i-star"/></svg>').join('')+'</span></div></article>').join('');
carDots.innerHTML=QUOTES.map((_,i)=>'<button class="car-dot'+(i===0?' active':'')+'" role="tab" aria-label="Testimonio '+(i+1)+'"></button>').join('');
function carGo(i){
  carIdx=(i+QUOTES.length)%QUOTES.length;
  carTrack.style.transform='translateX(-'+carIdx*100+'%)';
  $$('.car-dot',carDots).forEach((d,j)=>d.classList.toggle('active',j===carIdx));
  carCount.textContent=String(carIdx+1).padStart(2,'0')+' / '+String(QUOTES.length).padStart(2,'0');
}
$('#carPrev').addEventListener('click',()=>carGo(carIdx-1));
$('#carNext').addEventListener('click',()=>carGo(carIdx+1));
$$('.car-dot',carDots).forEach((d,i)=>d.addEventListener('click',()=>carGo(i)));
const carousel=$('#carousel');
carousel.addEventListener('mouseenter',()=>carHover=true);
carousel.addEventListener('mouseleave',()=>carHover=false);
carousel.addEventListener('focusin',()=>carFocus=true);
carousel.addEventListener('focusout',()=>carFocus=false);
new IntersectionObserver(es=>{carVisible=es[0].isIntersecting;},{threshold:0.3}).observe(carousel);
if(!reduced)setInterval(()=>{if(carVisible&&!carHover&&!carFocus&&!document.hidden&&!openModalEl)carGo(carIdx+1);},6500);
let touchX=null,touchY=null;
carousel.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;},{passive:true});
carousel.addEventListener('touchend',e=>{
  if(touchX===null)return;
  const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy))carGo(carIdx+(dx<0?1:-1));
  touchX=null;
},{passive:true});

/* ============ FAQ ============ */
$$('.faq-item').forEach(item=>{
  $('.faq-q',item).addEventListener('click',()=>{
    const open=item.classList.contains('open');
    $$('.faq-item').forEach(i=>{i.classList.remove('open');$('.faq-q',i).setAttribute('aria-expanded','false');});
    if(!open){item.classList.add('open');$('.faq-q',item).setAttribute('aria-expanded','true');}
  });
});

/* ============ COTIZADOR ============ */
const estScope=$('#estScope'), estUrgency=$('#estUrgency');
const BASES={web:900,dis:600,ia:1200}, WEEKS={web:2,dis:1.5,ia:2};
const EXTRAS={seo:250,copy:180,care:300,int:350};
const EXTRA_NAMES={seo:'SEO técnico',copy:'Copywriting',care:'Mantenimiento 3m',int:'Integraciones'};
const URG_MULT={std:1,prio:1.25,express:1.5}, URG_WEEK={std:1,prio:.8,express:.6};
const URG_NAMES={std:'Estándar',prio:'Prioritaria',express:'Express'};
function scopeWord(){
  const s=state.est.services;
  if(s.size===1){return s.has('web')?'páginas':s.has('dis')?'entregables':'flujos';}
  return 'módulos';
}
function computeEst(){
  const e=state.est;
  if(e.services.size===0)return null;
  const mult=0.55+e.scope*0.11;
  let total=0,weeks=0;
  e.services.forEach(s=>{total+=BASES[s]*mult;weeks+=WEEKS[s];});
  e.extras.forEach(x=>total+=EXTRAS[x]);
  total*=URG_MULT[e.urgency];
  weeks=Math.max(1,Math.ceil((weeks+e.scope*0.35)*URG_WEEK[e.urgency]));
  const r50=n=>Math.round(n/50)*50;
  return{low:r50(total*0.9),high:r50(total*1.15),weeks};
}
function renderEst(){
  const e=state.est;
  $$('.est-svc').forEach(b=>b.setAttribute('aria-pressed',e.services.has(b.dataset.svc)));
  $$('.extra-chip').forEach(b=>b.setAttribute('aria-pressed',e.extras.has(b.dataset.extra)));
  $('#scopeLabel').textContent='Alcance · '+scopeWord();
  $('#scopeVal').textContent=e.scope;
  estScope.style.setProperty('--p',((e.scope-1)/9*100)+'%');
  const r=computeEst();
  const useBtn=$('#estUse');
  if(r){
    tween('estL',state.priceLow,r.low,340,v=>{$('#estLow').textContent=money(v);});
    tween('estH',state.priceHigh,r.high,340,v=>{$('#estHigh').textContent=money(v);});
    state.priceLow=r.low;state.priceHigh=r.high;
    $('#estWeeks').textContent=r.weeks+'–'+(r.weeks+1);
    useBtn.disabled=false;
  }else{
    $('#estLow').textContent='—';$('#estHigh').textContent='—';$('#estWeeks').textContent='—';
    useBtn.disabled=true;
  }
  renderSummary();
}
$$('.est-svc').forEach(b=>b.addEventListener('click',()=>{
  const s=b.dataset.svc;
  if(state.est.services.has(s))state.est.services.delete(s);else state.est.services.add(s);
  renderEst();
}));
estScope.addEventListener('input',()=>{state.est.scope=parseInt(estScope.value,10);renderEst();});
estUrgency.addEventListener('change',()=>{state.est.urgency=estUrgency.value;renderEst();});
$$('.extra-chip').forEach(b=>b.addEventListener('click',()=>{
  const x=b.dataset.extra;
  if(state.est.extras.has(x))state.est.extras.delete(x);else state.est.extras.add(x);
  renderEst();
}));
$('#estUse').addEventListener('click',()=>{
  toast('Resumen cargado en tu consulta ✓','info');
  $('#fName').focus({preventScroll:false});
});
function summaryText(){
  const e=state.est;
  const parts=[];
  if(e.services.size)parts.push(Array.from(e.services).map(s=>SVC_NAMES[s]).join(' + '));
  parts.push('Alcance '+e.scope+' '+scopeWord());
  parts.push(URG_NAMES[e.urgency]);
  if(e.extras.size)parts.push(Array.from(e.extras).map(x=>EXTRA_NAMES[x]).join(', '));
  const r=computeEst();
  if(r)parts.push(money(r.low)+'–'+money(r.high)+' · '+r.weeks+'–'+(r.weeks+1)+' sem');
  if(state.plan)parts.push('Plan '+state.plan+(state.billing==='monthly'?' (mensual)':' (pago único)'));
  if(state.meeting)parts.push('Llamada: '+state.meeting);
  return parts.join(' · ');
}
function renderSummary(){
  const box=$('#formSummary');
  const e=state.est;
  let html=Array.from(e.services).map(s=>'<span class="sum-chip">'+SVC_NAMES[s]+'</span>').join('');
  html+='<span class="sum-chip">'+e.scope+' '+scopeWord()+'</span>';
  html+='<span class="sum-chip">'+URG_NAMES[e.urgency]+'</span>';
  if(e.extras.size)html+='<span class="sum-chip">+'+e.extras.size+' extra'+(e.extras.size>1?'s':'')+'</span>';
  const r=computeEst();
  if(r)html+='<span class="sum-chip" style="border-color:rgba(198,255,74,.4);color:var(--lime)">'+money(r.low)+'–'+money(r.high)+'</span>';
  if(state.plan)html+='<span class="sum-chip" style="border-color:rgba(255,176,32,.5);color:var(--amber)">Plan '+state.plan+'</span>';
  if(state.meeting)html+='<span class="sum-chip meet"><svg class="ic"><use href="#i-cal"/></svg>'+state.meeting+'<button type="button" id="clearMeet" aria-label="Quitar llamada"><svg class="ic"><use href="#i-x"/></svg></button></span>';
  if(!html)html='<span class="sum-chip" style="opacity:.6">Elige servicios en el cotizador ←</span>';
  box.innerHTML=html;
  const cm=$('#clearMeet');
  if(cm)cm.addEventListener('click',()=>{state.meeting=null;renderSummary();toast('Llamada quitada del resumen.','warn');});
}

/* ============ FORMULARIO ============ */
const form=$('#contactForm'), formCard=$('#formCard'), submitBtn=$('#fSubmit');
let sending=false;
function setErr(id,on){$(id).classList.toggle('err',on);}
$('#fName').addEventListener('input',()=>setErr('#fieldName',false));
$('#fEmail').addEventListener('input',()=>setErr('#fieldEmail',false));
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(sending)return;
  const name=$('#fName').value.trim(), email=$('#fEmail').value.trim();
  const okName=name.length>=2, okEmail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), okSvc=state.est.services.size>0;
  setErr('#fieldName',!okName);setErr('#fieldEmail',!okEmail);setErr('#fieldSvc',!okSvc);
  if(!okName||!okEmail||!okSvc){toast('Revisa los campos marcados en rojo.','warn');return;}
  sending=true;submitBtn.classList.add('sending');submitBtn.disabled=true;
  setTimeout(()=>{
    sending=false;submitBtn.classList.remove('sending');submitBtn.disabled=false;
    $('#refCode').textContent='EID-'+String(Date.now()).slice(-6);
    $('#successSummary').textContent=name+' · '+summaryText();
    formCard.classList.add('sent');
    const colors=['#C6FF4A','#3BE0FF','#FF4D8D','#FFB020','#7C5CFF'];
    const succ=$('#formSuccess');
    for(let i=0;i<14;i++){
      const s=document.createElement('i');
      s.className='confetti';
      s.style.setProperty('--c',colors[i%colors.length]);
      s.style.setProperty('--tx',(Math.random()*260-130)+'px');
      s.style.setProperty('--ty',(Math.random()*-160-30)+'px');
      succ.appendChild(s);
      setTimeout(()=>s.remove(),1200);
    }
    toast('Consulta enviada. Te respondemos en < 24 h ✓');
  },950);
});
$('#formReset').addEventListener('click',()=>{
  formCard.classList.remove('sent');
  form.reset();
  toast('Formulario listo para otra consulta.','info');
});

/* ============ COPIAR EMAIL ============ */
function copyEmail(){
  const email='hola@eidos.studio';
  const done=()=>toast('Email copiado: '+email);
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(email).then(done).catch(()=>fallbackCopy(email,done));
  }else fallbackCopy(email,done);
}
function fallbackCopy(text,done){
  const ta=document.createElement('textarea');
  ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');done();}catch(_){toast('Copia manualmente: '+text,'warn');}
  ta.remove();
}
$('#copyEmail').addEventListener('click',copyEmail);
$('#copyEmail2').addEventListener('click',copyEmail);

/* ============ AGENDA ============ */
const SLOTS=['09:00','10:30','12:00','15:00','16:30','18:00'];
const sched={day:null,slot:null,days:[]};
function buildDays(){
  const days=[];const d=new Date();
  while(days.length<5){
    d.setDate(d.getDate()+1);
    if(d.getDay()!==0&&d.getDay()!==6)days.push(new Date(d));
  }
  sched.days=days;
  $('#dayRow').innerHTML=days.map((dd,i)=>{
    const wd=dd.toLocaleDateString('es-ES',{weekday:'short'}).replace('.','');
    const rest=dd.toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
    return '<button class="day-chip" data-day="'+i+'"><span>'+wd+'</span><b>'+rest+'</b></button>';
  }).join('');
  $('#slotRow').innerHTML=SLOTS.map((s,j)=>'<button class="slot-chip" data-slot="'+j+'">'+s+'</button>').join('');
  $$('.day-chip').forEach(b=>b.addEventListener('click',()=>{
    sched.day=parseInt(b.dataset.day,10);sched.slot=null;
    $$('.day-chip').forEach(x=>x.classList.toggle('sel',x===b));
    $$('.slot-chip').forEach((x,j)=>{
      x.classList.remove('sel');
      x.classList.toggle('busy',(sched.day*3+j)%4===0);
    });
    updateSchedBtn();
  }));
  $$('.slot-chip').forEach(b=>b.addEventListener('click',()=>{
    sched.slot=parseInt(b.dataset.slot,10);
    $$('.slot-chip').forEach(x=>x.classList.toggle('sel',x===b));
    updateSchedBtn();
  }));
}
function updateSchedBtn(){$('#schedConfirm').disabled=!(sched.day!==null&&sched.slot!==null);}
function openSched(trigger){
  sched.day=null;sched.slot=null;
  buildDays();updateSchedBtn();
  openModal($('#schedModal'),trigger);
}
$('#navSched').addEventListener('click',e=>openSched(e.currentTarget));
$('#menuSched').addEventListener('click',e=>{closeMenu();openSched(e.currentTarget);});
$('#schedBtn').addEventListener('click',e=>openSched(e.currentTarget));
$('#schedBtn2').addEventListener('click',e=>openSched(e.currentTarget));
$('#schedConfirm').addEventListener('click',()=>{
  const d=sched.days[sched.day];
  const label=d.toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'')+' · '+SLOTS[sched.slot];
  state.meeting=label;
  renderSummary();closeModal();
  toast('Llamada agendada: '+label+' (GMT-3) ✓');
});

/* ============ LEGAL ============ */
const LEGAL={
 priv:{t:'Política de privacidad',b:[
  'EIDOS Studio recoge únicamente los datos que nos envías a través del formulario de contacto (nombre, email, empresa y mensaje) con la finalidad exclusiva de responder tu consulta y preparar una propuesta.',
  'No vendemos, alquilamos ni compartimos tus datos con terceros. Los datos de proyectos se almacenan en proveedores con cifrado en reposo y en tránsito, y se eliminan a solicitud.',
  'Los agentes IA que desplegamos para clientes procesan datos bajo las instrucciones y el tono de cada negocio, con registros auditables y opción de supervisión humana en cada flujo.',
  'Puedes solicitar acceso, corrección o eliminación de tus datos escribiendo a hola@eidos.studio. Respondemos en un máximo de 72 horas hábiles.']},
 term:{t:'Términos del servicio',b:[
  'Cada proyecto se rige por una propuesta cerrada que define alcance, cronograma, entregables y precio. Los cambios de alcance se presupuestan por separado antes de ejecutarse.',
  'Pagos en proyectos: 40% al inicio, 40% al aprobar el diseño y 20% al lanzar. Planes mensuales sin permanencia. Todos los pagos se emiten con factura.',
  'Al completar el pago final, la propiedad del código, los archivos fuente de diseño y los flujos de automatización pasa íntegramente al cliente, incluyendo accesos y documentación.',
  'Todos los proyectos incluyen 60 días de soporte post-lanzamiento para correcciones y ajustes menores. El trabajo se realiza de forma remota en horario GMT-3 con reuniones grabadas y avances semanales documentados.']}
};
$$('[data-legal]').forEach(b=>b.addEventListener('click',()=>{
  const d=LEGAL[b.dataset.legal];
  $('#legalTitle').textContent=d.t;
  $('#legalBody').innerHTML=d.b.map(p=>'<p>'+p+'</p>').join('');
  openModal($('#legalModal'),b);
}));

/* ============ MISC ============ */
$('#toTop').addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));
$('#yearNow').textContent=new Date().getFullYear();

/* Init */
renderEst();
setBilling('once');
scrollFx();
})();
