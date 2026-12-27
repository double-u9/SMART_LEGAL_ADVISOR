(function(){
  // ── Hero: an illustrative walk through the pipeline ──
  var questions=[
    "ما عقوبة السرقة في قانون العقوبات العراقي؟",
    "متى تبدأ مدة الطعن في الحكم؟",
    "ما حقوق العامل عند إنهاء العقد؟"
  ];
  var qEl=document.getElementById('typedQ'),steps=[].slice.call(document.querySelectorAll('#trail li')),stamp=document.getElementById('stamp');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var qi=0;
  function run(){
    var q=questions[qi%questions.length];qi++;
    steps.forEach(function(s){s.classList.remove('on')});stamp.classList.remove('on');
    if(reduce){qEl.textContent=q;steps.forEach(function(s){s.classList.add('on')});stamp.classList.add('on');return}
    qEl.textContent='';var i=0;
    (function type(){
      if(i<=q.length){qEl.textContent=q.slice(0,i++);setTimeout(type,45)}
      else{var k=0;(function next(){
        if(k<steps.length){steps[k++].classList.add('on');setTimeout(next,650)}
        else{stamp.classList.add('on');setTimeout(run,3200)}
      })()}
    })();
  }
  run();

  // ── Normalizer: mirrors backend/utils/arabic_utils.py normalize_for_search ──
  var rules=[
    {id:'alef',label:'أ إ آ ٱ ← ا',re:/[\u0622\u0623\u0625\u0671]/g,to:'\u0627'},
    {id:'yaa',label:'ى ← ي',re:/\u0649/g,to:'\u064A'},
    {id:'teh',label:'ة ← ه',re:/\u0629/g,to:'\u0647'},
    {id:'tatweel',label:'حذف التطويل ـ',re:/\u0640+/g,to:''},
    {id:'diac',label:'حذف التشكيل',re:/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08E1\u08E3-\u08FF]/g,to:''}
  ];
  var ctrl=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g;
  var inEl=document.getElementById('normIn'),outEl=document.getElementById('normOut'),tokEl=document.getElementById('tokOut'),chips=document.getElementById('chips');
  var chipEls={};
  rules.forEach(function(r){var c=document.createElement('span');c.className='chip';c.textContent=r.label;chips.appendChild(c);chipEls[r.id]=c});
  var prefixes=["وال","فال","بال","كال","لل","ال"];
  function strip(w){if(w.length<=4)return w;for(var i=0;i<prefixes.length;i++){if(w.indexOf(prefixes[i])===0)return w.slice(prefixes[i].length)}return w}
  function update(){
    var t=(inEl.value||'').normalize('NFKC').replace(ctrl,'');
    rules.forEach(function(r){
      var hit=r.re.test(t);r.re.lastIndex=0;
      chipEls[r.id].classList.toggle('hit',hit);
      t=t.replace(r.re,r.to);
    });
    t=t.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
    outEl.textContent=t||'—';
    tokEl.innerHTML='';
    t.split(/[\s\u060C\u061B\u061F.,;:!?()\[\]{}\-\/\\"']+/).filter(function(w){return w&&w.length>1}).forEach(function(w){var s=document.createElement('span');s.textContent=strip(w);tokEl.appendChild(s)});
  }
  inEl.addEventListener('input',update);update();
})();
