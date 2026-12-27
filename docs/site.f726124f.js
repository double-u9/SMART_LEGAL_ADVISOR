(()=>{
const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* shelf */
const notes={
 "قانون العقوبات العراقي":"الجرائم والعقوبات. لما يكون سؤالك عن فعل يعاقب عليه القانون.",
 "القانون المدني العراقي":"العقود والملكية والتعويض. أكبر كتاب على الرف.",
 "قانون الأحوال الشخصية":"الزواج والطلاق والنفقة والحضانة والميراث.",
 "قانون المرافعات المدنية":"شلون تمشي الدعوى المدنية بالمحكمة، من رفعها للحكم.",
 "قانون أصول المحاكمات الجزائية":"الإجراءات الجزائية: الشكوى والتحقيق والمحاكمة.",
 "قانون العمل العراقي":"حقوق العامل وصاحب العمل، والعقود والأجور والإجازات."
};
const books=[...document.querySelectorAll('#shelf button')];
books.forEach(b=>b.addEventListener('click',()=>{
  const on=b.getAttribute('aria-pressed')!=='true';
  books.forEach(x=>x.setAttribute('aria-pressed','false'));
  const p=$('#picked');
  if(on){b.setAttribute('aria-pressed','true');const n=b.textContent.trim();p.innerHTML='<b>'+n+'</b> · <span dir="ltr">'+b.dataset.en+'</span><br>'+notes[n];}
  else p.textContent='كل جواب يرجع لواحد من هذني الكتب، ويقلك بأي مادة وبأي صفحة.';
}));

/* idle: lift books in turn until someone clicks */
let touched=false;books.forEach(b=>b.addEventListener('click',()=>{touched=true;books.forEach(x=>x.classList.remove('auto'))}));
if(!reduce){
  let k=0;setInterval(()=>{if(touched||document.hidden)return;books.forEach(x=>x.classList.remove('auto'));books[k%books.length].classList.add('auto');k++},2200);
  const d=document.createElement('div');d.className='dust';d.setAttribute('aria-hidden','true');
  for(let i=0;i<14;i++){const m=document.createElement('i');m.style.left=(5+Math.random()*90)+'%';m.style.setProperty('--x',(Math.random()*60-30)+'px');m.style.animationDelay=(Math.random()*9)+'s';d.appendChild(m)}
  document.querySelector('.shelf-wrap').appendChild(d);
}
/* normalization, ported from backend/utils/arabic_utils.py */
const ALEF=/[\u0622\u0623\u0625\u0671]/, YAA=/\u0649/, TEH=/\u0629/, TAT=/\u0640/, DIA=/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08E1\u08E3-\u08FF]/;
const esc=c=>c==='<'?'&lt;':c==='>'?'&gt;':c==='&'?'&amp;':c;
function disp(t){return t.replace(/\u0640+/g,'').replace(/[ \t]+/g,' ').trim()}
function norm1(ch){if(TAT.test(ch)||DIA.test(ch))return '';if(ALEF.test(ch))return '\u0627';if(YAA.test(ch))return '\u064A';if(TEH.test(ch))return '\u0647';return ch}
function searchHTML(t){
  return t.replace(/[ \t]+/g,' ').trim().split(' ').map(w=>{
    const n=[...w].map(norm1).join('');
    const e=[...n].map(esc).join('');
    return n!==w.replace(/\u0640/g,'')||/[\u064B-\u065F\u0670]/.test(w)?'<mark>'+e+'</mark>':e;
  }).join(' ');
}
function plain(h){return h.replace(/<\/?mark>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')}
const PRE=["وال","فال","بال","كال","لل","ال"];
function toks(s){
  return s.split(/[^\u0621-\u064A0-9\u0660-\u0669a-zA-Z]+/).filter(w=>w.length>1).map(w=>{
    if(w.length>4)for(const p of PRE)if(w.startsWith(p))return '<span><s>'+p+'</s>'+w.slice(p.length)+'</span>';
    return '<span>'+w+'</span>';
  }).join('');
}
const inp=$('#normIn');
function runNorm(){
  const v=inp.value;
  $('#normDisp').textContent=disp(v);
  const h=searchHTML(v);
  $('#normSearch').innerHTML=h;
  $('#normToks').innerHTML=toks(plain(h))||'<span>…</span>';
}
inp.addEventListener('input',runNorm);runNorm();

/* RRF fusion, same formula as backend/retrieval/hybrid_retriever.py */
const P=[
 {t:"مقطع عن التعويض عن الضرر",b:"المدني",s:1,w:3},
 {t:"مقطع عن المسؤولية عن العمل غير المشروع",b:"المدني",s:2,w:5},
 {t:"مقطع يذكر رقم المادة اللي بالسؤال",b:"المدني",s:6,w:1},
 {t:"مقطع عن مدة رفع الدعوى",b:"المرافعات",s:4,w:2},
 {t:"مقطع عن إثبات الضرر",b:"المرافعات",s:3,w:6},
 {t:"مقطع عن عقوبة الإيذاء",b:"العقوبات",s:5,w:4},
];
const K=60;
function li(i,p,sc,extra){
  return '<li><span class="n">'+(i+1).toLocaleString('ar-IQ')+'</span><span class="t">'+p.t+'<small>'+p.b+'</small>'+(extra||'')+'</span>'+(sc!=null?'<span class="s">'+sc+'</span>':'')+'</li>';
}
$('#rkS').innerHTML=[...P].sort((a,b)=>a.s-b.s).map((p,i)=>li(i,p)).join('');
$('#rkB').innerHTML=[...P].sort((a,b)=>a.w-b.w).map((p,i)=>li(i,p)).join('');
const rng=$('#w');
function fuse(){
  const ws=rng.value/100, wb=1-ws;
  $('#wS').textContent=ws.toFixed(2);$('#wB').textContent=wb.toFixed(2);
  const sc=P.map(p=>({p,v:ws/(K+p.s)+wb/(K+p.w)})).sort((a,b)=>b.v-a.v);
  const max=sc[0].v||1;
  $('#rkF').innerHTML=sc.map((x,i)=>li(i,x.p,(x.v*1000).toFixed(2),'<i class="bar-s" style="width:'+Math.round(x.v/max*100)+'%"></i>')).join('');
}
rng.addEventListener('input',fuse);fuse();

/* steps reveal (headings never hidden) */
const steps=document.querySelectorAll('.steps li');
if(reduce||!('IntersectionObserver' in window))steps.forEach(s=>s.classList.add('in'));
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 steps.forEach((s,i)=>{s.style.transitionDelay=(i*.08)+'s';io.observe(s)});
 setTimeout(()=>steps.forEach(s=>s.classList.add('in')),4000);}

/* copy buttons */
document.querySelectorAll('.cmds pre').forEach(pre=>{
  const b=document.createElement('button');b.type='button';b.className='copy';b.textContent='نسخ';
  b.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(pre.textContent.replace('نسخ','').trim()).then(()=>{b.textContent='انتسخ';setTimeout(()=>b.textContent='نسخ',1400)})});
  pre.appendChild(b);
});
})();
