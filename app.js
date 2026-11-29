'use strict';
const PRACTICE=[
 ['Долги','Банкротство, розыск имущества и взыскание',['Банкротство','Розыск имущества должников','Взыскание долгов']],
 ['Финансы и банки','Защита активов и финансовая безопасность',['Корпоративные финансы','Защита активов','Консультации по финансовой безопасности']],
 ['Корпоративные вопросы','Споры, сделки и права акционеров',['Медиация корпоративных споров','Сопровождение сделок','Договоры с акционерами','Защита прав акционеров','Режим коммерческой тайны','Защита от злоупотреблений проверяющих органов']],
 ['Налогообложение','Налоговые споры и планирование',['Налоговые споры','Возмещение НДС','Снижение налоговых требований','Обжалование ненормативных актов','Структурирование налогов','Международное налоговое планирование','Косвенные налоги','Подготовка к проверкам']],
 ['Уголовные дела','Защита на всех стадиях процесса',['Защита в процессе','Представительство в суде','Апелляционная и кассационная инстанции']],
 ['Земельные споры','Кадастр, землепользование, строительство',['Исправление кадастровых ошибок','Смена вида разрешённого использования','Документы для разрешения на строительство']],
 ['Медиа-поддержка','Деловая и личная репутация',['Защита деловой и личной репутации','Сопровождение судебных споров','Опровержение клеветы']]
];
const TEAM=[
 ['Михаил Юрьевич Василега','Председатель президиума коллегии','Адвокат. Председатель Общероссийского профсоюза арбитражных управляющих.','vasilega.png'],
 ['Павел Алексеевич Дашевский','Сопредседатель коллегии','Аспирант кафедры гражданского права АТИСО, юрист, общественный деятель, руководитель Российского антикризисного союза.','pdashevsky.png'],
 ['Екатерина Игоревна Дашевская','Заместитель председателя президиума','Правозащитник, общественный деятель, преподаватель юридического факультета магистратуры АТИСО, журналист.','edashevskaya.png'],
 ['Иван Северович Сидоров','Адвокат коллегии','Правозащитник, общественный деятель, магистр юриспруденции.','sidorov.png']
];
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

$('#cards').innerHTML=PRACTICE.map((p,i)=>`<button class="card rv" style="--d:${i%4*.08}s" aria-expanded="false"><i>0${i+1}</i><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p><ul>${p[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><span class="more">Подробнее +</span></button>`).join('');
$('#cards').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c)return;const o=c.classList.toggle('open');c.setAttribute('aria-expanded',o);$('.more',c).textContent=o?'Свернуть −':'Подробнее +'});

$('#team-list').innerHTML=TEAM.map((t,i)=>`<article class="person rv" style="--d:${i*.1}s"><div class="ph"><img src="img/${t[3]}" alt="${esc(t[0])}" width="542" height="560" loading="lazy"></div><div class="pb"><h3>${esc(t[0])}</h3><p class="role">${esc(t[1])}</p><p>${esc(t[2])}</p></div></article>`).join('');

$('#yr').textContent=new Date().getFullYear();

// header, menu
const top=$('#top'),nav=$('#nav'),bg=$('#burger');
const onScroll=()=>top.classList.toggle('scrolled',scrollY>30);onScroll();addEventListener('scroll',onScroll,{passive:true});
const setMenu=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
bg.onclick=()=>setMenu(!nav.classList.contains('open'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

// reveal + counters
const count=el=>{const n=+el.dataset.count,pre=el.dataset.prefix||'';if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=performance.now();(function f(t){const k=Math.min((t-t0)/1400,1),v=Math.round(n*(1-Math.pow(1-k,3)));el.textContent=pre+v;if(k<1)requestAnimationFrame(f)})(t0)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');const b=$('[data-count]',e.target);if(b)count(b);io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

// form
const form=$('#form'),st=$('#status');
const rules={name:v=>v.trim().length>=2||'Укажите имя',phone:v=>v.replace(/\D/g,'').length>=10||'Укажите телефон полностью',msg:v=>v.trim().length>=5||'Опишите суть вопроса',agree:(v,el)=>el.checked||'Необходимо согласие'};
const check=el=>{const r=rules[el.name]?.(el.value,el),ok=r===true;const err=el.type==='checkbox'?$('[data-for=agree]',form):el.parentElement.querySelector('.err');err.textContent=ok?'':r;el.classList.toggle('invalid',!ok);return ok};
form.addEventListener('input',e=>{if(e.target.classList.contains('invalid'))check(e.target)});
form.addEventListener('submit',async e=>{
 e.preventDefault();st.className='status';st.textContent='';
 const bad=[...form.elements].filter(el=>rules[el.name]).map(check).includes(false);
 if(bad){$('.invalid',form)?.focus();return}
 const d=Object.fromEntries(new FormData(form));const ep=form.dataset.endpoint;
 if(ep){try{const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:d.name,phone:d.phone,msg:d.msg})});if(!r.ok)throw 0;st.className='status ok';st.textContent='Заявка отправлена. Мы свяжемся с вами в рабочее время.';form.reset()}catch{st.textContent='Не удалось отправить. Позвоните: +7 903 700 00 74.'}return}
 // Сервер не подключён: открываем почтовую программу с готовым письмом
 const body=`Имя: ${d.name}\nТелефон: ${d.phone}\n\n${d.msg}`;
 location.href=`mailto:info@advokat.ru?subject=${encodeURIComponent('Заявка на консультацию')}&body=${encodeURIComponent(body)}`;
 st.textContent='Открыли письмо в вашей почтовой программе — отправьте его, чтобы заявка дошла до коллегии.';
});