(function(){
var T=window.PS_T||{};
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
// mobile menu
var b=$('.burger'),n=$('.nav');
if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)})}
// close dropdown when clicking outside
document.addEventListener('click',function(e){$$('.nav details[open]').forEach(function(d){if(!d.contains(e.target))d.removeAttribute('open')})});
function money(v){v=Math.round(v/100)*100;return '€'+v.toString().replace(/\B(?=(\d{3})+(?!\d))/g,T.sep||',')}

/* ---------- padel estimator ---------- */
var est=$('#est');
if(est){
 // public selling prices, EUR excl. VAT, ex-works. Range shown = price to price + 5%
 var P={court:{classic:21040,panoramic:23570,reinforced:26820},install:2875,cover:{pro:59800,xl:64690},assembly:5750,flap:6900};
 var qty=1,out=$('#qty');
 function lab(nm){var i=$('input[name='+nm+']:checked',est);return i?i.nextElementSibling.textContent:''}
 function val(nm){var i=$('input[name='+nm+']:checked',est);return i?i.value:null}
 function calc(){
  var m=val('model'),c=val('cover'),inst=val('inst')==='yes',fl=$('#flap'),lines=[];
  fl.disabled=(c==='none'); if(c==='none')fl.checked=false;
  var t=P.court[m]*qty; lines.push(qty+' × '+lab('model')+' — '+T.l_court);
  if(inst){t+=P.install*qty;lines.push(T.l_inst)}
  if(c!=='none'){t+=(P.cover[c]+P.assembly)*qty;lines.push(qty+' × '+lab('cover')+' — '+T.l_cover);
   if(fl.checked){t+=P.flap*qty;lines.push(T.l_flap)}}
  $('#price').innerHTML='<span>'+money(t)+'</span> – <span>'+money(t*1.05)+'</span>';
  $('#incl').innerHTML=lines.map(function(l){return '<li>'+l+'</li>'}).join('');
  $('#lead').textContent=c==='none'?T.l_lead:T.l_lead_cover;
  return {m:m,c:c,inst:inst,flap:fl.checked,t:t};
 }
 $('#plus').onclick=function(){if(qty<20){qty++;out.textContent=qty;calc()}};
 $('#minus').onclick=function(){if(qty>1){qty--;out.textContent=qty;calc()}};
 est.addEventListener('change',calc);
 $('#estSend').onclick=function(){var r=calc();
  var body=T.mail_intro+'\n\n'+T.k_model+': '+r.m+'\n'+T.k_courts+': '+qty+'\n'+T.k_cover+': '+r.c+(r.flap?' + flap':'')+'\n'+T.k_inst+': '+(r.inst?'yes':'no')+'\n'+T.k_budget+': '+money(r.t)+' – '+money(r.t*1.05)+'\n\n'+T.k_name+':\n'+T.k_company+':\n'+T.k_site+':\n'+T.k_phone+':\n';
  location.href='mailto:spaces@permanentsummer.co?subject='+encodeURIComponent('Padel — '+qty+' × '+r.m)+'&body='+encodeURIComponent(body)};
 calc();
}

/* ---------- guided contact form ---------- */
var gf=$('#gf');
var push=function(e){try{(window.dataLayer=window.dataLayer||[]).push({event:e})}catch(x){}};
if(gf){
 var S={step:1,who:'',prods:[],when:'',svc:'',budget:''};
 var steps=$$('.step',gf),li=$$('.steps li'),bar=$('.bar i',gf),next=$('#next'),back=$('#back'),err=$('#err');
 function show(){
  steps.forEach(function(s){s.classList.toggle('on',+s.dataset.step===S.step)});
  li.forEach(function(l,i){l.className=(i+1<S.step?'done':i+1===S.step?'cur':'');l.querySelector('i').textContent=i+1<S.step?'✓':i+1});
  bar.style.width=Math.min(100,S.step*25)+'%';
  back.style.visibility=(S.step>1&&S.step<5)?'visible':'hidden';
  next.style.display=(S.step>1&&S.step<5)?'':'none';
  next.textContent=S.step===4?T.f_send:T.f_next;
  err.textContent='';
  var h=$('.step.on h2',gf); if(h&&S.started){h.setAttribute('tabindex','-1');h.focus()}
 }
 $$('[data-who]',gf).forEach(function(bt){bt.onclick=function(){S.who=bt.dataset.who;if(!S.started)push('spaces_form_start');$$('[data-who]',gf).forEach(function(x){x.setAttribute('aria-pressed',x===bt)});S.step=2;S.started=1;show()}});
 $$('[data-prod]',gf).forEach(function(bt){bt.onclick=function(){var v=bt.dataset.prod,i=S.prods.indexOf(v);if(i>-1)S.prods.splice(i,1);else S.prods.push(v);bt.setAttribute('aria-pressed',i<0);bt.querySelector('i').textContent=i<0?'✓':''}});
 $$('[data-k]',gf).forEach(function(bt){bt.onclick=function(){var k=bt.dataset.k;S[k]=bt.dataset.v;$$('[data-k='+k+']',gf).forEach(function(x){x.setAttribute('aria-pressed',x===bt)})}});
 back.onclick=function(){S.step--;show()};
 next.onclick=function(){
  if(S.step===2&&!S.prods.length){err.textContent=T.e_prod;return}
  if(S.step===3&&(!S.when||!S.svc)){err.textContent=T.e_proj;return}
  if(S.step===4){
   var f=function(id){return $('#'+id).value.trim()};
   if(!f('f_name')||!/\S+@\S+\.\S+/.test(f('f_email'))){err.textContent=T.e_contact;return}
   var lines=[T.k_who+': '+S.who,T.k_need+': '+S.prods.join(', '),T.k_site+': '+f('f_site'),T.k_when+': '+S.when,T.k_svc+': '+S.svc,T.k_budget+': '+(S.budget||'-'),'',T.k_name+': '+f('f_name'),T.k_company+': '+f('f_company'),'Email: '+f('f_email'),T.k_phone+': '+f('f_phone'),'',f('f_msg')];
   var body=lines.join('\n');
   $('#sum').textContent=[S.who,S.prods.join(', '),S.when,S.svc].join(' · ');
   var subj='[SPACES] Project request — '+(f('f_company')||f('f_name'));
   $$('.waLink').forEach(function(x){x.href='https://wa.me/351924477353?text='+encodeURIComponent(body)});
   $('#mailLink').href='mailto:spaces@permanentsummer.co?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
   var done=function(ok){$('#finOk').hidden=!ok;$('#finErr').hidden=ok;if(!ok)$('#finH').textContent=$('#finH').dataset.err;push(ok?'spaces_form_sent':'spaces_form_error');S.step=5;show()};
   if($('#botcheck').checked){done(true);return}
   next.disabled=true;next.textContent='…';
   var data={access_key:'66b20495-677d-478a-85e0-2f5f12e4d95f',subject:subj,from_name:'Permanent Summer SPACES website',replyto:f('f_email'),
    'Form':'SPACES quote request',"Client type":S.who,'Products':S.prods.join(', '),'Site':f('f_site'),'Timing':S.when,'Service':S.svc,'Budget':S.budget||'-',
    'Name':f('f_name'),'Company':f('f_company'),'Email':f('f_email'),'Phone':f('f_phone'),'Message':f('f_msg'),'Language':document.documentElement.lang,'Page':location.href};
   var ctl=window.AbortController?new AbortController():null;var to=setTimeout(function(){ctl&&ctl.abort()},15000);
   fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:ctl?ctl.signal:undefined})
    .then(function(r){return r.json()}).then(function(j){clearTimeout(to);done(!!(j&&j.success))})
    .catch(function(){clearTimeout(to);done(false)})
    .then(function(){next.disabled=false});
   return;
  }
  S.step++;show();
 };
 // preselect product from ?p=
 try{var p=new URLSearchParams(location.search).get('p');if(p){var bt=$('[data-slug="'+p+'"]',gf);if(bt)bt.click()}}catch(e){}
 show();
}
})();
/* client project dialogs */
(function(){
 document.querySelectorAll('[data-proj]').forEach(function(a){
  a.addEventListener('click',function(e){var d=document.getElementById('pd-'+a.dataset.proj); if(d&&d.showModal){e.preventDefault(); d.showModal();}});
 });
 document.querySelectorAll('dialog.pd').forEach(function(d){
  d.querySelector('.pd-x').addEventListener('click',function(){d.close()});
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
 });
})();

/* ---------- Stage 1: header, hero slider, scroll reveal ---------- */
(function(){
 var RM=window.matchMedia('(prefers-reduced-motion: reduce)');
 // header turns solid after scrolling past the hero top
 var top=document.querySelector('.top.over');
 if(top){var f=function(){top.classList.toggle('solid',window.scrollY>40||document.querySelector('.nav.open'))};f();window.addEventListener('scroll',f,{passive:true});
  var bg=document.querySelector('.burger');if(bg)bg.addEventListener('click',function(){setTimeout(f,0)});}
 // hero slider: crossfade, pauses when hidden or with reduced motion
 var hs=document.querySelector('.hs');
 if(hs){
  var im=[].slice.call(hs.querySelectorAll(':scope>img')),bt=[].slice.call(hs.querySelectorAll('.bars button')),cap=hs.querySelector('.hs-cap'),i=0,t=null;
  var show=function(k){i=(k+im.length)%im.length;im.forEach(function(x,j){x.classList.toggle('on',j===i);if(j===i)x.loading='eager'});
   bt.forEach(function(x,j){if(j===i)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});if(cap)cap.textContent=im[i].dataset.cap||''};
  var run=function(){clearInterval(t);t=null;if(!RM.matches&&!document.hidden)t=setInterval(function(){show(i+1)},6000)};
  bt.forEach(function(x,j){x.addEventListener('click',function(){show(j);run()})});
  if(im[1])im[1].loading='eager';
  RM.addEventListener&&RM.addEventListener('change',run);document.addEventListener('visibilitychange',run);run();
 }
 // reveal on scroll (content is never hidden without JS or with reduced motion)
 [].forEach.call(document.querySelectorAll('.secs li,.gal figure,.post,.more2 a,#ranges .card,.facts div,.pj-g img,.why>div,.rg a,.model'),function(x){x.classList.add('rv','sl')});
 // stagger siblings so rows slide in one after another
 [].forEach.call(document.querySelectorAll('.rv'),function(x){var p=x.parentNode,k=0,c=p?p.children:[];for(var i=0;i<c.length&&c[i]!==x;i++)if(c[i].classList&&c[i].classList.contains('rv'))k++;x.style.transitionDelay=Math.min(k*90,450)+'ms'});
 var rv=[].slice.call(document.querySelectorAll('.rv'));
 if(rv.length&&'IntersectionObserver' in window&&!RM.matches){
  document.documentElement.classList.add('js');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  rv.forEach(function(x){io.observe(x)});
 }
})();
