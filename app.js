'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mobile=matchMedia('(max-width:860px)');
document.documentElement.classList.toggle('no-js',false);

/* типографика: неразрывные пробелы после предлогов и перед тире */
const SHORT=/^(в|во|и|к|ко|о|об|от|до|по|за|на|не|ни|но|а|с|со|у|из|без|для|при|над|под|или|как|что|мы|вы|же|ли|бы)$/i;
const NB=' ';
function typo(s){
  s=s.replace(/\s+—/g,NB+'—');
  s=s.replace(/\+7[ \u00A0](\d{3})[ \u00A0](\d{3})[ \u00A0](\d{2})[ \u00A0](\d{2})/g,'+7'+NB+'$1'+NB+'$2'+NB+'$3'+NB+'$4');
  for(let k=0;k<2;k++)s=s.replace(/(^|[\s(« ])([а-яёА-ЯЁ]{1,3})[ \t\n]+(?=\S)/g,(m,p,w)=>SHORT.test(w)?p+w+NB:m);
  return s;
}
(function(){
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
    if(!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
    const p=n.parentElement;
    if(p.closest('script,style,h1,.sh,.manifest,textarea,select,option,.wordmark'))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT}});
  const list=[];while(w.nextNode())list.push(w.currentNode);
  list.forEach(n=>{n.nodeValue=typo(n.nodeValue)});
})();
function glue(tokens){
  const out=[];let hold='';
  tokens.forEach(t=>{
    if(SHORT.test(t)&&t.length<=3){hold+=t+NB;return}
    out.push(hold+t);hold='';
  });
  if(hold)out.push(hold.replace(new RegExp(NB+'$'),''));
  return out;
}

$('#yr').textContent=new Date().getFullYear();

/* header, progress, helpers */
const hdr=$('#top'),bar=$('#progress'),totop=$('#totop');
let tick=false;
function onScroll(){
  if(tick)return;tick=true;
  requestAnimationFrame(()=>{
    const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
    hdr.classList.toggle('scrolled',y>30);
    bar.style.transform=`scaleX(${max>0?Math.min(y/max,1):0})`;
    totop.classList.toggle('show',y>innerHeight);
    fabUpdate();
    manifestUpdate();parUpdate();
    tick=false;
  });
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
totop.onclick=()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'});

/* mobile menu */
const nav=$('#nav'),burger=$('#burger');
function setMenu(open){
  nav.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);
  burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  document.body.style.overflow=open?'hidden':'';
}
burger.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
mobile.addEventListener('change',()=>setMenu(false));

/* reveal + counters */
function count(el){
  const n=+el.dataset.count,pre=el.dataset.prefix||'';
  if(reduce){el.textContent=pre+n;return}
  const t0=performance.now();
  (function f(t){const k=Math.min((t-t0)/1600,1);el.textContent=pre+Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0);
}
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('in');
  const c=$('[data-count]',e.target);if(c)count(c);
  io.unobserve(e.target);
}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
$$('.rv').forEach(el=>io.observe(el));

/* manifest: подсветка слов при прокрутке */
const man=$('#manifest');
const words=glue(man.textContent.trim().split(/\s+/));
man.innerHTML=words.map(w=>`<span class="w">${w}</span>`).join(' ');
const wEls=$$('.w',man);
function manifestUpdate(){
  const r=man.getBoundingClientRect(),vh=innerHeight;
  const p=reduce?1:Math.min(Math.max((vh*.85-r.top)/(r.height+vh*.35),0),1);
  const k=Math.round(p*wEls.length*1.05);
  wEls.forEach((w,i)=>w.classList.toggle('on',i<k));
}

/* направления практики */
const items=$$('.pi');
function openItem(li,toggle){
  const was=li.classList.contains('on');
  items.forEach(i=>{i.classList.toggle('on',false);$('.pb',i).setAttribute('aria-expanded','false')});
  if(was&&toggle&&mobile.matches)return;
  li.classList.add('on');$('.pb',li).setAttribute('aria-expanded','true');
  if(mobile.matches)setTimeout(()=>li.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'}),60);
}
items.forEach(li=>{
  $('.pb',li).addEventListener('click',()=>openItem(li,true));
});
$$('[data-topic]').forEach(a=>a.addEventListener('click',()=>{$('#f-topic').value=a.dataset.topic}));

/* подсветка за курсором */
$$('.pp,.bx').forEach(el=>el.addEventListener('pointermove',e=>{
  const r=el.getBoundingClientRect();
  el.style.setProperty('--mx',(e.clientX-r.left)+'px');
  el.style.setProperty('--my',(e.clientY-r.top)+'px');
}));

/* форма */
const form=$('#form'),st=$('#status'),phone=$('#f-phone');
let prevDigits='';
function fmtPhone(raw,back){
  let d=raw.replace(/\D/g,'');
  if(d[0]==='8')d='7'+d.slice(1);
  else if(d.length&&d[0]!=='7')d='7'+d;
  if(back&&d===prevDigits)d=d.slice(0,-1);
  d=d.slice(0,11);prevDigits=d;
  if(!d)return '';
  let s='+7';
  if(d.length>1)s+=' ('+d.slice(1,4);
  if(d.length>=4)s+=')';
  if(d.length>4)s+=' '+d.slice(4,7);
  if(d.length>7)s+='-'+d.slice(7,9);
  if(d.length>9)s+='-'+d.slice(9,11);
  return s;
}
const BACK='deleteContentBackward';
phone.addEventListener('input',e=>{phone.value=fmtPhone(phone.value,e.inputType===BACK)});
const rules={
  name:v=>v.trim().length>=2||'Укажите, как к вам обращаться',
  phone:v=>v.replace(/\D/g,'').length>=11||'Введите номер телефона полностью',
  msg:v=>v.trim().length>=5||'Коротко опишите суть вопроса',
  agree:(v,el)=>el.checked||'Нужно согласие на обработку данных'
};
function check(el){
  const r=rules[el.name](el.value,el),ok=r===true;
  const err=el.type==='checkbox'?$('[data-for=agree]',form):el.parentElement.querySelector('.err');
  err.textContent=ok?'':r;
  el.classList.toggle('invalid',!ok);
  el.setAttribute('aria-invalid',!ok);
  return ok;
}
const fields=()=>[...form.elements].filter(el=>rules[el.name]);
form.addEventListener('input',e=>{if(e.target.classList.contains('invalid'))check(e.target)});
form.addEventListener('change',e=>{if(e.target.type==='checkbox')check(e.target)});
form.addEventListener('submit',async e=>{
  e.preventDefault();st.className='status';st.textContent='';
  const res=fields().map(check);
  if(res.includes(false)){fields()[res.indexOf(false)].focus();return}
  const d=Object.fromEntries(new FormData(form));
  const ep=form.dataset.endpoint;
  const btn=$('button[type=submit]',form);
  if(ep){
    btn.disabled=true;
    try{
      const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:d.name,phone:d.phone,topic:d.topic,message:d.msg})});
      if(!r.ok)throw new Error(r.status);
      st.className='status ok';st.textContent='Заявка отправлена. Мы свяжемся с вами в рабочее время.';form.reset();
    }catch{
      st.textContent='Не удалось отправить заявку. Позвоните нам: +7 903 700 00 74.';
    }
    btn.disabled=false;return;
  }
  /* Сервер не подключён: открываем почтовую программу с готовым письмом */
  const body=`Имя: ${d.name}\nТелефон: ${d.phone}\nНаправление: ${d.topic||'не указано'}\n\n${d.msg}`;
  st.className='status ok';
  st.textContent='Открываем письмо в вашей почтовой программе — отправьте его, чтобы заявка дошла до коллегии.';
  location.href=`mailto:info@advokat.ru?subject=${encodeURIComponent('Заявка на консультацию')}&body=${encodeURIComponent(body)}`;
});


/* ===== финальная доработка ===== */

/* заголовки по словам */
let hn=0;
function splitNode(node){
  [...node.childNodes].forEach(c=>{
    if(c.nodeType===3){
      const frag=document.createDocumentFragment();
      const parts=c.textContent.split(/(\s+)/).filter(Boolean);
      const words=glue(parts.filter(x=>!/^\s+$/.test(x)));
      if(/^\s/.test(c.textContent))frag.append(' ');
      words.forEach((w,wi)=>{
        if(wi)frag.append(' ');
        const o=document.createElement('span');o.className='hw';o.setAttribute('aria-hidden','true');
        const i=document.createElement('span');i.style.setProperty('--i',hn++);i.textContent=w;o.append(i);frag.append(o);
      });
      if(/\s$/.test(c.textContent))frag.append(' ');
      c.replaceWith(frag);
    }else if(c.nodeType===1)splitNode(c);
  });
}
$$('.sh').forEach(h=>{hn=0;h.setAttribute('aria-label',h.textContent.trim().replace(/\s+/g,' '));splitNode(h);io.observe(h)});

/* параллакс изображений */
const par=$$('.imgbox,.sec-bg');
function parUpdate(){
  if(reduce)return;
  par.forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.bottom<-100||r.top>innerHeight+100)return;
    el.style.setProperty('--py',(((r.top+r.height/2-innerHeight/2)/innerHeight)*-36).toFixed(1)+'px');
  });
}
parUpdate();

/* подсветка активного пункта меню */
const links=$$('.nav>a[href^="#"]');
const so=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting)links.forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+e.target.id));
}),{rootMargin:'-45% 0px -50% 0px'});
links.forEach(a=>{const s=$(a.getAttribute('href'));if(s)so.observe(s)});

/* наклон арки в hero */
const archEl=$('.arch');
if(archEl&&matchMedia('(hover:hover) and (min-width:861px)').matches&&!reduce){
  $('#hero').addEventListener('pointermove',e=>{
    const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
    archEl.style.setProperty('--ry',(x*7).toFixed(2)+'deg');archEl.style.setProperty('--rx',(-y*5).toFixed(2)+'deg');
  });
  $('#hero').addEventListener('pointerleave',()=>{archEl.style.setProperty('--ry','0deg');archEl.style.setProperty('--rx','0deg')});
}

/* FAQ: открыт один пункт */
$$('.faq details').forEach(d=>{d.name='faq'});

/* мобильная кнопка «Контакты» */
const fab=$('#fab'),fabBtn=$('#fab-btn');
const fabZones=['#consult','#contacts','.foot'].map(s=>$(s));
function fabUpdate(){
  const busy=fabZones.some(z=>{const r=z.getBoundingClientRect();return r.top<innerHeight*.92&&r.bottom>0});
  const show=scrollY>innerHeight*.6&&!busy;
  fab.classList.toggle('show',show);
  if(!show)setFab(false);
}function setFab(o){fab.classList.toggle('open',o);fabBtn.setAttribute('aria-expanded',o)}
fabBtn.addEventListener('click',()=>setFab(!fab.classList.contains('open')));
fab.addEventListener('click',e=>{if(e.target.closest('.fab-menu a'))setFab(false)});
document.addEventListener('click',e=>{if(!e.target.closest('#fab'))setFab(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setFab(false)});
onScroll();manifestUpdate();