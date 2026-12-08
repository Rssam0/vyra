const sb=supabase.createClient('https://ukhxchjudvzwjbfrldsj.supabase.co','sb_publishable_JWEddVNl1Qz3eAudaXlMaQ_MXhp1TGg');
const $=s=>document.querySelector(s),root=$('#view');let view=root,PANES={},AT={};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="sy"><use href="#i-${n}"/></svg>`;
const RX=['heart','laugh','wow','flame','star','like'];
let me=null,tab='feed',P={},chan=null,cur=null,MS=[],RXS=[],replyTo=null,stack=[];
const col=n=>['#ff7aa8','#9a7bff','#ffa24c','#3fc7b0','#5b9bff'][[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%5];
const BADGE='<svg class="vb" aria-label="مطوّر"><use href="#crest"/></svg>';
const VB='<svg class="vb vv" aria-label="موثّق"><use href="#vfy"/></svg>';
const nm=p=>`<span class="dn">${esc(p?.display_name||'؟')}${p?.is_dev?BADGE:''}${p?.verified?VB:''}</span>`;
const at=p=>`<bdi dir="ltr" class="un">@${esc(p?.username||'')}</bdi>`;
const avUrl=p=>p?.avatar_url?sb.storage.from('avatars').getPublicUrl(p.avatar_url).data.publicUrl:null;
const cvUrl=p=>p?.cover_url?sb.storage.from('avatars').getPublicUrl(p.cover_url).data.publicUrl:null;
const hero=(u,own,left,right)=>{const c=cvUrl(u);return `<div class="hero"><div class="cover" ${c?`style="background-image:url('${esc(c)}')"`:''}></div><div class="hbt">${left||''}</div><div class="hbt r">${right||''}</div>${own?`<label class="hbtn cm" aria-label="تغيير الغلاف">${ic('cam')}<input type="file" id="cvf" accept="image/jpeg,image/png,image/webp" hidden></label>`:''}<div class="ring">${av(u,'xl')}</div></div>`};
const av=(p,s='s')=>{const u=avUrl(p);return u?`<div class="av ${s}"><img src="${esc(u)}" alt="" loading="lazy" decoding="async"></div>`:`<div class="av ${s}" style="background:${col(p?.username||'x')}">${esc((p?.display_name||'?')[0])}</div>`};
const tm=d=>new Date(d).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'});
const ago=d=>{const s=(Date.now()-new Date(d))/1000;if(s<60)return 'الآن';if(s<3600)return Math.floor(s/60)+' د';if(s<86400)return Math.floor(s/3600)+' س';return Math.floor(s/86400)+' ي'};
const PF='id,username,display_name,gender,bio,theme,is_dev,verified,avatar_url,cover_url,settings';
function setTheme(){document.body.className=me?.theme==='night'?'th-night':'th-rose'}
async function ensure(ids){ids=[...new Set(ids)].filter(i=>i&&!P[i]);if(!ids.length)return;const{data}=await sb.from('profiles').select(PF).in('id',ids);(data||[]).forEach(p=>P[p.id]=p)}
function hd(title,{back,acts=''}={}){return `<header class="hd">${back?`<button class="ib" data-back aria-label="رجوع">${ic('back')}</button>`:''}<h1>${esc(title)}</h1><div class="hacts">${acts}</div></header>`}
function pane(t){if(!PANES[t]){const d=document.createElement('div');d.className='pane';d.hidden=true;root.appendChild(d);PANES[t]=d}return PANES[t]}
async function boot(){const{data:{session}}=await sb.auth.getSession();if(!session){authView();return}
 const{data}=await sb.from('profiles').select(PF).eq('id',session.user.id).maybeSingle();me=data;if(!me){await sb.auth.signOut();authView();return}
 P[me.id]=me;MP=!!session.user.user_metadata?.must_change_pw;setTheme();$('#tabs').hidden=false;pwBanner();root.innerHTML='';PANES={};AT={};go('feed');const m=location.hash.match(/^#p(\d+)$/);if(m)openPost(+m[1])}
async function openPost(id){const{data:p}=await sb.from('posts').select('id,author_id,body,kind,created_at,aud,edited_at,img').eq('id',id).maybeSingle();document.querySelector('.pvw')?.remove();const d=document.createElement('div');d.className='pvw';
 if(!p){d.innerHTML=hd('',{back:true})+'<div class="empty">المنشور غير متاح</div>'}else{await ensure([p.author_id]);await loadSaves();d.innerHTML=hd('منشور',{back:true})+postCard({...p,likes:0,comments:0,liked:false})}
 document.body.appendChild(d);if(p)bindPosts(d);d.querySelector('[data-back]').onclick=()=>{d.remove();history.replaceState(null,'',location.pathname)}}
function authView(mode='in',err=''){PANES={};AT={};view=root;$('#tabs').hidden=true;let g='female';document.body.className=mode==='up'?'th-rose':'th-neutral';
 view.innerHTML=`<div class="auth"><h1>فيرا</h1><p>${mode==='in'?'ادخل بحسابك':'التسجيل بدعوة فقط'}</p>
 ${mode==='up'?`<input id="inv" placeholder="كود الدعوة" autocomplete="off"><input id="un" placeholder="اسم المستخدم (إنجليزي صغير)" autocomplete="off"><input id="dn" placeholder="الاسم الظاهر" autocomplete="off"><div class="seg2"><button data-g="female" class="on">بنت</button><button data-g="male">ولد</button></div>`:''}
 <input id="em" type="email" placeholder="الإيميل" autocomplete="email"><input id="pw" type="password" placeholder="كلمة المرور (8 أحرف على الأقل)" autocomplete="${mode==='in'?'current-password':'new-password'}">
 <div class="err">${esc(err)}</div><button class="btn" id="go">${mode==='in'?'دخول':'إنشاء حساب'}</button>
 <a class="lnk" id="sw">${mode==='in'?'عندي دعوة عاوز/ة اسجل':'عندي حساب'}</a></div>`;
 view.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;view.querySelectorAll('[data-g]').forEach(x=>x.classList.toggle('on',x===b));document.body.className=g==='male'?'th-night':'th-rose'});
 $('#sw').onclick=()=>authView(mode==='in'?'up':'in');
 $('#go').onclick=async()=>{const email=$('#em').value.trim(),password=$('#pw').value;let r;
  if(mode==='in')r=await sb.auth.signInWithPassword({email,password});
  else{const username=$('#un').value.trim().toLowerCase();if(!/^[a-z0-9_]{1,20}$/.test(username))return authView(mode,'اسم المستخدم: حروف إنجليزية صغيرة وأرقام و _ فقط (1 إلى 20)');
   r=await sb.auth.signUp({email,password,options:{data:{invite:$('#inv').value.trim(),username,display_name:$('#dn').value.trim()||username,gender:g}}})}
  if(r.error)return authView(mode,r.error.message.includes('invalid invite')||r.error.message.includes('Database error')?'كود الدعوة غير صحيح أو مستخدم':'تعذر: '+r.error.message);
  boot()}}
const TABS={feed,chats,notes,profile};
function go(t,force=true){const ok=PANES[t]&&!force&&Date.now()-(AT[t]||0)<30000&&!PANES[t].dataset.sub;tab=t;stack=[];cur&&closeChat();document.querySelector('.ovl')?.remove();view=pane(t);Object.values(PANES).forEach(p=>p.hidden=p!==view);if(!ok){delete view.dataset.sub;AT[t]=Date.now();TABS[t]()}document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.go===t));if(!ok)window.scrollTo(0,0)}
function push(fn){stack.push(fn)}
function back(){const f=stack.pop();f?f():go(tab)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&me)return go(b.dataset.go,tab===b.dataset.go);if(e.target.closest('[data-back]'))back();const u=e.target.closest('[data-user]');if(u&&me){e.preventDefault();openUser(u.dataset.user)}});
const STORY_BG=['linear-gradient(145deg,#ff6a9c,#ffb199)','linear-gradient(145deg,#8b5cf6,#d946ef)','linear-gradient(145deg,#4f46e5,#06b6d4)','linear-gradient(145deg,#f59e0b,#ef4444)','linear-gradient(145deg,#10b981,#3b82f6)','linear-gradient(145deg,#1f2937,#6d28d9)'];
/* ---------- feed ---------- */
async function feed(){
 await loadSaves();
 view.innerHTML=`<header class="hd fh"><div class="ftabs" id="pt2"><button class="on" data-ft="fr">الاصدقاء</button><button data-ft="all">لك</button></div><div class="hacts"><button class="hbn" id="srch" aria-label="بحث">${ic('search')}</button><button class="hbn" data-go="notes" aria-label="الإشعارات">${ic('bell')}</button><button class="hav" data-go="profile" aria-label="حسابي">${av(me,'s')}</button></div></header><div class="stories" id="st"></div><div class="lmh" id="lmh"></div><div class="cmp card2" id="cmpbox"></div><div id="ps"></div>`;
 $('#srch').onclick=()=>{push(feed);searchView()};
 const dev=me.is_dev;let kind='normal';
 $('#cmpbox').innerHTML=(dev?`<div class="seg3"><button data-k="normal" class="on">منشور عادي</button><button data-k="all">منشور للجميع</button></div>`:'')+`<div class="cmprow"><input id="pt" placeholder="شنو في بالك؟" maxlength="1000"><label class="ib pimb" aria-label="صورة">${ic('image')}<input type="file" id="pif" accept="image/jpeg,image/png,image/webp" hidden></label><button class="pbtn" id="pb">نشر</button></div><div class="pprev" id="ppv" hidden></div><div class="err" id="pe2"></div>`;
 let pfile=null;$('#pif').onchange=e=>{const f=e.target.files[0];$('#pe2').textContent='';if(!f)return;if(f.size>1048576){$('#pe2').textContent='الصورة أكبر من 1MB';e.target.value='';return}pfile=f;const pv=$('#ppv');pv.hidden=false;pv.innerHTML=`<img src="${URL.createObjectURL(f)}" alt=""><button class="ib" id="ppx" aria-label="إزالة">${ic('x')}</button>`;$('#ppx').onclick=()=>{pfile=null;pv.hidden=true;pv.innerHTML='';$('#pif').value=''}};
 $('#cmpbox').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=b.dataset.k;$('#cmpbox').querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',x===b))});
 $('#pb').onclick=async()=>{const body=$('#pt').value.trim();if(!body&&!pfile)return;let img=null;if(pfile){const ext=pfile.type==='image/png'?'png':pfile.type==='image/webp'?'webp':'jpg';img=`${me.id}/${Date.now()}.${ext}`;const{error:ue}=await sb.storage.from('pimg').upload(img,pfile,{contentType:pfile.type});if(ue){$('#pe2').textContent='تعذر رفع الصورة';return}}
  const{error}=await sb.from('posts').insert({body,kind:dev?kind:'normal',img});if(!error)feed();else $('#pe2').textContent='تعذر النشر'};
 loadStories();loadLamha();
 const{data:ps}=await sb.rpc('feed',{p_limit:30});await ensure((ps||[]).map(p=>p.author_id));
 const{data:fs}=await sb.from('friendships').select('user_low,user_high');const FR=new Set((fs||[]).map(r=>r.user_low===me.id?r.user_high:r.user_low));
 const drawP=m=>{const l=(ps||[]).filter(p=>m==='all'||FR.has(p.author_id)||p.author_id===me.id||p.kind==='all');$('#ps').innerHTML=l.map(postCard).join('')||'<div class="empty">ما في منشورات بعد. تابع ناس أو أضف أصدقاء.</div>';bindPosts(view)};
 $('#pt2').querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{$('#pt2').querySelectorAll('[data-ft]').forEach(x=>x.classList.toggle('on',x===b));drawP(b.dataset.ft)});drawP('fr')}
const AUD={both:'الأصدقاء والمتابعين',friends:'الأصدقاء فقط',followers:'المتابعين فقط',me:'أنا فقط'};let SV=null;async function loadSaves(){if(SV)return;const{data}=await sb.from('saves').select('post_id');SV=new Set((data||[]).map(r=>r.post_id))}

function sheetX(html){document.querySelector('.pmn')?.remove();const d=document.createElement('div');d.className='pmn';d.innerHTML=`<div class="pmn-b"></div><div class="pmn-s">${html}</div>`;document.body.appendChild(d);d.querySelector('.pmn-b').onclick=()=>d.remove();return d}
const mi=(k,ico,t,cls='')=>`<button class="pmn-i ${cls}" data-k="${k}">${ic(ico)}<span>${t}</span></button>`;
function postMenu(card){const id=+card.dataset.pid,own=card.dataset.au===me.id,aud=card.dataset.aud;
 const d=sheetX(own?mi('edit','edit','تعديل المنشور')+mi('aud','eye','من يشوف المنشور')+mi('del','trash','حذف المنشور','dng'):mi('rep','flag','إبلاغ')+mi('sv','bookmark',SV?.has(id)?'إلغاء الحفظ':'حفظ')+mi('cp','link','نسخ الرابط')+mi('hide','eyeoff','إخفاء المنشور'));
 const on=(k,f)=>d.querySelector('[data-k="'+k+'"]')?.addEventListener('click',f);
 on('edit',()=>{const cur=card.querySelector('.pmedia p')?.textContent||'';const s=sheetX(`<h4>تعديل المنشور</h4><textarea class="fi ta" id="pe" maxlength="1000"></textarea><div class="pmn-e" id="pee"></div><button class="btn2 on w" id="pes">حفظ</button>`);s.querySelector('#pe').value=cur;
  s.querySelector('#pes').onclick=async()=>{const v=s.querySelector('#pe').value.trim();if(!v)return;const{error}=await sb.from('posts').update({body:v}).eq('id',id);if(error){s.querySelector('#pee').textContent='تعذر الحفظ';return}let pp=card.querySelector('.pmedia p');if(!pp){pp=document.createElement('p');card.querySelector('.pmedia').appendChild(pp)}pp.textContent=v;if(!card.querySelector('.ph small').textContent.includes('معدّل'))card.querySelector('.ph small').insertAdjacentText('afterbegin','');s.remove()}});
 on('aud',()=>{const s=sheetX('<h4>من يشوف المنشور</h4>'+Object.keys(AUD).map(k=>mi(k,k===aud?'check':'eye',AUD[k],k===aud?'sel':'')).join(''));
  s.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{const{error}=await sb.from('posts').update({aud:b.dataset.k}).eq('id',id);if(!error){card.dataset.aud=b.dataset.k;const sm=card.querySelector('.ph small');sm.innerHTML=sm.innerHTML.replace(/ · (الأصدقاء والمتابعين|الأصدقاء فقط|المتابعين فقط|أنا فقط)/,'')+(b.dataset.k==='both'?'':' · '+AUD[b.dataset.k])}s.remove()})});
 on('del',()=>{const s=sheetX('<h4>حذف المنشور؟</h4><p class="pmn-p">ما بتقدر ترجعه.</p>'+mi('y','trash','حذف','dng')+mi('n','x','إلغاء'));s.querySelector('[data-k=n]').onclick=()=>s.remove();s.querySelector('[data-k=y]').onclick=async()=>{const{error}=await sb.from('posts').delete().eq('id',id);s.remove();if(!error)card.remove()}});
 on('rep',()=>{const R_=['مزعج أو سبام','إساءة أو تحرش','محتوى غير لائق','معلومات مضللة','سبب آخر'];const s=sheetX('<h4>سبب الإبلاغ</h4>'+R_.map((t,i)=>mi(i,'flag',t)).join(''));s.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{await sb.from('post_reports').insert({post_id:id,reason:R_[+b.dataset.k]});s.innerHTML='<div class="pmn-s2"><h4>وصل بلاغك</h4><p class="pmn-p">شكراً، بنراجعه.</p></div>';setTimeout(()=>s.remove(),1200)})});
 on('sv',async()=>{const b=card.querySelector('[data-sv]');b?.click();d.remove()});
 on('cp',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+'#p'+id)}catch(e){}d.querySelector('.pmn-s').innerHTML='<div class="pmn-s2"><h4>تم نسخ الرابط</h4></div>';setTimeout(()=>d.remove(),900)});
 on('hide',async()=>{const{error}=await sb.from('post_hides').insert({post_id:id});d.remove();if(!error)card.remove()})}
function postCard(p){return `<article class="post2" data-pid="${p.id}" data-au="${p.author_id}" data-aud="${p.aud||'both'}" data-kind="${p.kind}"><div class="post-h"><a data-user="${p.author_id}">${av(P[p.author_id],'m')}</a><div class="ph"><a data-user="${p.author_id}">${nm(P[p.author_id])}</a><small>${ago(p.created_at)}${p.edited_at?' · معدّل':''}${p.author_id===me.id&&p.aud&&p.aud!=='both'?' · '+AUD[p.aud]:''}${p.kind==='all'?' · <em class="pill">للجميع</em>':''}</small></div><button class="dots" data-mn="${p.id}" aria-label="المزيد">${ic('dots')}</button></div><div class="pmedia${p.img?' hasim':''}">${p.img?`<img class="pim" data-im="${esc(p.img)}" alt="">`:''}${p.body?`<p>${esc(p.body)}</p>`:''}</div><div class="acts"><button class="act ${p.liked?'on':''}" data-lk="${p.id}">${ic('heart')}<span>${p.likes}</span></button><button class="act" data-cm="${p.id}">${ic('chat')}<span>${p.comments}</span></button><button class="act" data-sh="${p.id}" aria-label="مشاركة">${ic('share')}<span>0</span></button><button class="act bkm ${SV?.has(p.id)?'on':''}" data-sv="${p.id}" aria-label="حفظ">${ic('bookmark')}</button></div><div class="cms" id="cm${p.id}" hidden></div></article>`}
async function userPosts(uid,into){await loadSaves();const{data:ps}=await sb.from('posts').select('id,author_id,body,kind,created_at,aud,edited_at,img').eq('author_id',uid).order('created_at',{ascending:false}).limit(20);
 if(!ps?.length){into.innerHTML='<div class="empty s">لا منشورات بعد</div>';return}const ids=ps.map(p=>p.id);
 const[{data:ls},{data:cs}]=await Promise.all([sb.from('likes').select('post_id,user_id').in('post_id',ids),sb.from('comments').select('post_id').in('post_id',ids)]);await ensure([uid]);
 into.innerHTML=ps.map(p=>{const l=(ls||[]).filter(x=>x.post_id===p.id);return postCard({...p,liked:l.some(x=>x.user_id===me.id),likes:l.length,comments:(cs||[]).filter(x=>x.post_id===p.id).length})}).join('');bindPosts(into)}
const INFO=[['relationship','heart','الحالة الاجتماعية'],['residence','pin','السكن'],['work','briefcase','العمل'],['cv','doc','سيرة ذاتية']];
function infoHtml(i){const rows=INFO.filter(([k])=>i&&i[k]).map(([k,ico,t])=>`<div class="inf"><i class="nic">${ic(ico)}</i><div><small>${t}</small><span>${esc(i[k])}</span></div></div>`).join('');return rows?`<div class="infbox">${rows}</div>`:''}
function bindPosts(root){
 root.querySelectorAll('[data-mn]').forEach(b=>b.onclick=()=>postMenu(b.closest('.post2')));
 root.querySelectorAll('[data-cm]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.cm,bx=root.querySelector('#cm'+id);if(!bx.hidden){bx.hidden=true;return}bx.hidden=false;
  let rp=null;const draw=async()=>{const{data}=await sb.from('comments').select('id,author_id,body,created_at,parent_id').eq('post_id',id).order('created_at');await ensure((data||[]).map(c=>c.author_id));
   const top=(data||[]).filter(c=>!c.parent_id),kids=pid=>(data||[]).filter(c=>c.parent_id===pid);
   const row=(c,sub)=>`<div class="cmt ${sub?'cmr':''}"><a data-user="${c.author_id}">${nm(P[c.author_id])}</a><span>${esc(c.body)}</span>${sub?'':`<button class="cmrb" data-rp="${c.id}">رد</button>`}</div>`;
   bx.innerHTML=top.map(c=>row(c,false)+kids(c.id).map(k=>row(k,true)).join('')).join('')+`<div class="cmrt" hidden></div><form class="cmf"><input maxlength="500" placeholder="اكتب تعليق"><button aria-label="إرسال">${ic('up')}</button></form>`;
   bx.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{rp=+b.dataset.rp;const c=top.find(x=>x.id===rp);const t=bx.querySelector('.cmrt');t.hidden=false;t.textContent='رد على '+(P[c.author_id]?.display_name||'');bx.querySelector('input').focus()});
   bx.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=bx.querySelector('input').value.trim();if(!v)return;await sb.from('comments').insert({post_id:id,body:v,parent_id:rp});rp=null;draw()}};draw()});
 {const ids=[...root.querySelectorAll('[data-sh]')].map(b=>+b.dataset.sh);if(ids.length)sb.rpc('share_counts',{ids}).then(({data})=>{(data||[]).forEach(r=>{const b=root.querySelector('[data-sh="'+r.post_id+'"] span');if(b)b.textContent=r.n})})}
 root.querySelectorAll('[data-sh]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.sh,url=location.origin+location.pathname+'#p'+id;let done=false;try{if(navigator.share){await navigator.share({url,text:'فيرا'});done=true}else{await navigator.clipboard.writeText(url);done=true}}catch(e){}
  if(!done)return;const{error}=await sb.from('shares').insert({post_id:id});if(!error){const s=b.querySelector('span');s.textContent=+s.textContent+1}b.classList.add('on')});
 root.querySelectorAll('[data-sv]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.sv,on=b.classList.contains('on');const{error}=on?await sb.from('saves').delete().eq('post_id',id).eq('user_id',me.id):await sb.from('saves').insert({post_id:id});if(error)return;on?SV.delete(id):SV.add(id);b.classList.toggle('on',!on)});
 root.querySelectorAll('[data-lk]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.lk,on=b.classList.contains('on'),s=b.querySelector('span');
  on?await sb.from('likes').delete().eq('post_id',id).eq('user_id',me.id):await sb.from('likes').insert({post_id:id});b.classList.toggle('on',!on);s.textContent=+s.textContent+(on?-1:1)})}
/* ---------- stories ---------- */
async function loadStories(){
 const{data}=await sb.from('stories').select('id,author_id,body,bg,created_at').gt('expires_at',new Date().toISOString()).order('created_at');
 const by={};(data||[]).forEach(s=>(by[s.author_id]??=[]).push(s));await ensure(Object.keys(by));
 const mine=by[me.id]||[];const others=Object.keys(by).filter(i=>i!==me.id);
 const bgOf=l=>STORY_BG[l[l.length-1]?.bg]||STORY_BG[0];
 $('#st').innerHTML=`<button class="sc" id="myst"><div class="scv" style="background:${mine.length?bgOf(mine):'var(--soft)'}">${mine.length?'':`<i class="plus">${ic('plus')}</i>`}</div><div class="sca">${av(me,'m')}</div><small>قصتي</small></button>`+others.map(i=>`<button class="sc" data-st="${i}"><div class="scv" style="background:${bgOf(by[i])}"><span>${esc((by[i][by[i].length-1].body||'').slice(0,40))}</span></div><div class="sca">${av(P[i],'m')}</div><small>${esc(P[i]?.display_name||'')}</small></button>`).join('');
 $('#myst').onclick=()=>mine.length?showStories(mine,true):newStory();
 $('#st').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>showStories(by[b.dataset.st],false))}
function newStory(){let bg=0;const o=document.createElement('div');o.className='ovl';
 o.innerHTML=`<div class="sv" style="background:${STORY_BG[0]}"><button class="ib x" id="sx">${ic('x')}</button><textarea id="stxt" maxlength="280" placeholder="اكتب قصتك"></textarea><div class="bgs">${STORY_BG.map((g,i)=>`<button data-bg="${i}" style="background:${g}" class="${i?'':'on'}"></button>`).join('')}</div><button class="btn" id="spost">نشر القصة</button></div>`;
 document.body.appendChild(o);o.querySelector('#sx').onclick=()=>o.remove();
 o.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{bg=+b.dataset.bg;o.querySelector('.sv').style.background=STORY_BG[bg];o.querySelectorAll('[data-bg]').forEach(x=>x.classList.toggle('on',x===b))});
 o.querySelector('#spost').onclick=async()=>{const body=o.querySelector('#stxt').value.trim();if(!body)return;await sb.from('stories').insert({body,bg});o.remove();loadStories()}}
async function showStories(list,own){let i=0,tmr;const o=document.createElement('div');o.className='ovl';document.body.appendChild(o);
 const close=()=>{clearTimeout(tmr);o.remove()};
 const draw=async()=>{clearTimeout(tmr);const s=list[i];if(!s)return close();const a=P[s.author_id];
  let viewers='';if(own){const{data}=await sb.from('story_views').select('viewer_id').eq('story_id',s.id);await ensure((data||[]).map(v=>v.viewer_id));viewers=`<div class="vw">${ic('eye')}<span>${(data||[]).length}</span>${(data||[]).map(v=>`<em>${esc(P[v.viewer_id]?.display_name||'')}</em>`).join('')}<button class="mini" id="sdel">حذف</button></div>`}
  else await sb.from('story_views').insert({story_id:s.id});
  o.innerHTML=`<div class="sv" style="background:${STORY_BG[s.bg]||STORY_BG[0]}"><div class="bars">${list.map((_,k)=>`<i class="${k<i?'d':k===i?'c':''}"></i>`).join('')}</div><div class="sh">${av(a)}<div>${nm(a)}<small>${ago(s.created_at)}</small></div><button class="ib x" id="sx">${ic('x')}</button></div><div class="stx">${esc(s.body)}</div>${viewers}<div class="tap l" id="tl"></div><div class="tap r" id="tr"></div></div>`;
  o.querySelector('#sx').onclick=close;o.querySelector('#tr').onclick=()=>{i--;if(i<0)i=0;draw()};o.querySelector('#tl').onclick=()=>{i++;draw()};
  o.querySelector('#sdel')?.addEventListener('click',async()=>{await sb.from('stories').delete().eq('id',s.id);close();loadStories()});
  tmr=setTimeout(()=>{i++;draw()},5500)};draw()}
/* ---------- search / user ---------- */
function searchView(){view.dataset.sub=1;view.innerHTML=hd('بحث',{back:true})+`<div class="cmp card2"><div class="cmprow"><input id="q" placeholder="ابحث باسم المستخدم" dir="ltr" autocapitalize="none" autocomplete="off" maxlength="20"></div></div><div id="qr"><div class="empty">اكتب أول حرف من اسم المستخدم</div></div>`;
 let tmr,seq=0;const run=async()=>{const q=$('#q').value.trim().replace(/^@/,'').toLowerCase(),my=++seq;if(!q){$('#qr').innerHTML='<div class="empty">اكتب أول حرف من اسم المستخدم</div>';return}
  const{data,error}=await sb.rpc('search_users',{q});if(my!==seq)return;if(error){$('#qr').innerHTML='<div class="empty">حاول بعد شوية</div>';return}
  (data||[]).forEach(u=>P[u.id]=Object.assign(P[u.id]||{},u));
  $('#qr').innerHTML=(data||[]).map(u=>`<a class="pc" data-user="${u.id}">${av(u,'m')}<div class="pcm">${nm(u)}${at(u)}</div></a>`).join('')||'<div class="empty">ما لقيت حساب</div>'};
 $('#q').oninput=()=>{clearTimeout(tmr);tmr=setTimeout(run,220)};$('#q').focus()}
async function openUser(id){if(id===me.id){go('profile');return}
 const prev=stack.slice();const{data:fr}=await sb.rpc('profile_stats',{uid:id});if(!fr){view.innerHTML=hd('',{back:true})+'<div class="empty">الحساب غير متاح</div>';return}
 const{data:gp}=await sb.rpc('get_profile',{uid:id});const u=Object.assign(P[id]||{},gp?.[0]||{});P[id]=u;view.dataset.sub=1;
 const draw=async()=>{const{data:st}=await sb.rpc('profile_stats',{uid:id});
  const fb=st.friend==='friends'?`<button class="btn2 on" data-a="unfriend">صديق ${ic('check')}</button>`:st.friend==='pending_out'?`<button class="btn2" data-a="cancel">إلغاء الطلب</button>`:st.friend==='pending_in'?`<button class="btn2 on" data-a="accept">قبول الطلب</button>`:`<button class="btn2" data-a="add">إضافة صديق</button>`;
  const fi=st.friend==='friends'?['unfriend','check','صديق']:st.friend==='pending_out'?['cancel','x','إلغاء الطلب']:st.friend==='pending_in'?['accept','check','قبول الطلب']:['add','userplus','إضافة صديق'];
  view.innerHTML=hd('',{back:true})+`<div class="pfx">${hero(u,false,`<button class="hbtn" data-a="block" aria-label="حظر">${ic('ban')}</button>`)}<div class="pid"><div class="who"><h2>${nm(u)}</h2>${at(u)}</div><div class="stats"><div><b>${st.followers}</b><small>متابعين</small></div><div><b>${st.following}</b><small>أتابعه</small></div></div></div>
  <div class="prow3"><button class="btn2 w" data-a="dm">${ic('chat')} رسالة</button><button class="btn2 ${st.is_following?'':'on'}" data-a="follow">${st.is_following?'أتابعه':'متابعة'}</button><button class="btn2 sq ${fi[0]==='add'?'':'on'}" data-a="${fi[0]}" aria-label="${fi[2]}" title="${fi[2]}">${ic(fi[1])}</button></div>${u.bio?`<p class="bio2">${esc(u.bio)}</p>`:''}</div><div id="inf"></div><h3 class="sec">المنشورات</h3><div id="up"></div>`;
  sb.rpc('get_profile_info',{uid:id}).then(({data})=>{const e=$('#inf');if(e)e.innerHTML=infoHtml(data?.[0])});userPosts(id,$('#up'));
  view.querySelector('[data-back]').onclick=e=>{e.stopPropagation();go(tab)};
  view.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;b.disabled=true;
   if(a==='follow')st.is_following?await sb.from('follows').delete().eq('follower_id',me.id).eq('followed_id',id):await sb.from('follows').insert({followed_id:id});
   else if(a==='add')await sb.rpc('send_friend_request',{other:id});
   else if(a==='cancel')await sb.rpc('cancel_friend_request',{other:id});
   else if(a==='unfriend'){if(confirm('إلغاء الصداقة؟'))await sb.rpc('remove_friend',{other:id})}
   else if(a==='accept')await sb.rpc('respond_friend_request',{rid:st.req_id,accept:true});
   else if(a==='block'){if(confirm('حظر هذا الحساب؟')){await sb.from('blocks').insert({blocked:id});return go(tab)}}
   else if(a==='dm'){const{data:cid,error}=await sb.rpc('start_dm',{other:id});if(!error){tab='chats';document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.go==='chats'));return openChat(cid,u)}b.disabled=false;return}
   draw()})};
 draw()}
/* ---------- notifications ---------- */
async function notes(){view.innerHTML=hd('الإشعارات')+(MP?`<button class="pwn" id="pwn"><i>${ic('lock')}</i><span><b>غيّر كلمة المرور</b><small>كلمة مرورك ضعيفة. اختر كلمة أقوى من الإعدادات</small></span></button>`:'')+'<div id="nl"></div>';if(MP)$('#pwn').onclick=goPw;
 const{data}=await sb.rpc('notifications');const list=data||[];await ensure(list.map(n=>n.actor).filter(Boolean));
 const s=me.settings||{};const on=k=>s['n_'+k]!==false;
 const T={like:['أعجب بمنشورك','heart','likes'],comment:['علّق على منشورك','chat','comments'],follow:['بدأ يتابعك','user','follows'],friend:['صرتم أصدقاء','check','requests'],request:['أرسل لك طلب صداقة','user','requests'],rep_del:['تمت المراجعة وتم حذف المنشور المبلغ عنه','flag','requests'],rep_ok:['تمت المراجعة','flag','requests']};
 const rows=list.filter(n=>on(T[n.kind][2])).map(n=>{const p=P[n.actor],t=T[n.kind];if(!n.actor)return `<div class="nrow"><i class="nic nsys">${ic(t[1])}</i><div class="nt"><b>بلاغك</b> <span>${t[0]}</span><small>${ago(n.at)}</small></div></div>`;return `<div class="nrow">${`<a data-user="${n.actor}">${av(p)}</a>`}<div class="nt"><a data-user="${n.actor}">${nm(p)}</a> <span>${t[0]}</span><small>${ago(n.at)}</small></div>${n.kind==='request'?`<div class="nact"><button class="mini on" data-ok="${n.ref}">قبول</button><button class="mini" data-no="${n.ref}">رفض</button></div>`:`<i class="nic">${ic(t[1])}</i>`}</div>`}).join('');
 $('#nl').innerHTML=rows||'<div class="empty">ما في إشعارات جديدة</div>';
 view.querySelectorAll('[data-ok],[data-no]').forEach(b=>b.onclick=async()=>{await sb.rpc('respond_friend_request',{rid:+(b.dataset.ok||b.dataset.no),accept:!!b.dataset.ok});notes()})}
/* ---------- chats list ---------- */
async function chats(){view.innerHTML=hd('المحادثات',{acts:`<button class="ib" id="svm" aria-label="رسائلي المحفوظة">${ic('bookmark')}</button><button class="ib" id="ngp" aria-label="مجموعة جديدة">${ic('plus')}</button>`})+'<div id="cl"></div>';$('#ngp').onclick=newGroup;$('#svm').onclick=savedMsgs;await sb.rpc('room_purge');const{data:cvr}=await sb.from('conversations').select('id,is_group,title,ends_at');const CV=Object.fromEntries((cvr||[]).map(x=>[x.id,x]));
 const{data:cm}=await sb.from('conversation_members').select('conversation_id,user_id');const by={};(cm||[]).forEach(r=>{(by[r.conversation_id]??=[]).push(r.user_id)});
 const ids=Object.keys(by);const[,{data:ms}]=await Promise.all([ensure(ids.flatMap(i=>by[i].filter(u=>u!==me.id))),sb.from('messages').select('conversation_id,body,created_at,sender_id,gift').in('conversation_id',ids).order('created_at',{ascending:false}).limit(Math.max(60,ids.length*3))]);const last={};(ms||[]).forEach(m=>{last[m.conversation_id]??=m});let h='';const[{data:pr},{data:mr}]=await Promise.all([sb.rpc('chat_prefs'),sb.from('conversation_members').select('conversation_id,last_read_at').eq('user_id',me.id)]);const PF2=Object.fromEntries((pr||[]).map(x=>[x.conversation_id,x])),{data:sk}=await sb.rpc('chat_streaks'),SK=Object.fromEntries((sk||[]).map(x=>[x.conversation_id,x])),LR=Object.fromEntries((mr||[]).map(x=>[x.conversation_id,x.last_read_at]));
 ids.sort((a,b)=>((PF2[b]?.pinned?1:0)-(PF2[a]?.pinned?1:0))||(new Date(last[b]?.created_at||0)-new Date(last[a]?.created_at||0)));
 for(const id of ids){const gc=CV[id]&&CV[id].is_group?CV[id]:null;if(gc)GC[id]={id:'g'+id,isGroup:true,display_name:gc.title,username:'',ends_at:gc.ends_at,members:by[id]};const o=gc?GC[id]:P[by[id].find(u=>u!==me.id)];if(!o)continue;const m=last[id];const un=(ms||[]).filter(x=>x.conversation_id==id&&x.sender_id!==me.id&&new Date(x.created_at)>new Date(LR[id]||0)).length,pf=PF2[id]||{};
  h+=`<div class="chat-i" data-open="${id}" ${gc?'':`data-u="${o.id}"`}>${gc?`<div class="av m gav">${ic('users')}</div>`:av(o,'m')}<div class="mid"><b>${gc?`<span class="dn">${esc(o.display_name)}</span>`:nm(o)}${gc&&gc.ends_at?`<span class="gtag">${ic('clock')}${remT(gc.ends_at)}</span>`:''}</b><div class="l">${esc(m?(m.gift?'هدية':m.body||'صورة'):'ابدأ المحادثة')}</div></div><div class="meta"><span>${m?tm(m.created_at):''}</span><span class="cfl">${SK[id]?stk(SK[id].streak,SK[id].today_done):''}${pf.pinned?ic('pin'):''}${pf.muted?ic('bell')+'<i class="mutx"></i>':''}${un?`<b class="ubd${pf.muted?' mu':''}">${un>9?'9+':un}</b>`:''}</span></div></div>`}
 $('#cl').innerHTML=h||'<div class="empty">ما عندك محادثات. افتح حساب شخص وابدأ مراسلة.</div>';
 view.querySelectorAll('[data-open]').forEach(r=>r.onclick=()=>openChat(+r.dataset.open,r.dataset.u?P[r.dataset.u]:GC[r.dataset.open]))}
/* ---------- my profile + settings ---------- */
async function profile(){const{data:st}=await sb.rpc('profile_stats',{uid:me.id});
 view.innerHTML=hd('حسابي',{acts:`<button class="ib" id="gset" aria-label="الإعدادات">${ic('gear')}</button>`})+`<div class="pfx">${hero(me,true)}<div class="pid"><div class="who"><h2>${nm(me)}</h2>${at(me)}</div><div class="stats"><button class="sbt" data-ls="followers"><b>${st?.followers??0}</b><small>متابعين</small></button><button class="sbt" data-ls="following"><b>${st?.following??0}</b><small>أتابعه</small></button></div></div>
 <div class="prow3"><button class="btn2 on w" id="ed">تعديل الحساب</button><button class="btn2 sq" id="svb" aria-label="المحفوظات">${ic('bookmark')}</button></div>${me.bio?`<p class="bio2">${esc(me.bio)}</p>`:''}<div class="priv">${ic('lock')}<span>قائمة أصدقائك خاصة. ما أحد غيرك يشوفها.</span></div></div><div id="inf"></div><h3 class="sec">منشوراتي</h3><div id="up"></div>`;
 $('#cvf').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>1048576){alert('الصورة أكبر من 1MB');return}const ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';const path=`${me.id}/cover-${Date.now()}.${ext}`;
  const{error}=await sb.storage.from('avatars').upload(path,f,{contentType:f.type});if(error)return;await sb.from('profiles').update({cover_url:path}).eq('id',me.id);me.cover_url=path;profile()};
 sb.rpc('get_profile_info',{uid:me.id}).then(({data})=>{const e=$('#inf');if(e)e.innerHTML=infoHtml(data?.[0])});userPosts(me.id,$('#up'));
 view.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>{push(profile);userList(b.dataset.ls)});$('#svb').onclick=()=>{push(profile);savedView()};$('#gset').onclick=()=>{push(profile);settings()};$('#ed').onclick=()=>{push(profile);settings()}}
function row(t,body){return `<section class="set"><h3>${t}</h3>${body}</section>`}
async function saveSettings(patch){const s=Object.assign({},me.settings||{},patch);const{error}=await sb.from('profiles').update({settings:s}).eq('id',me.id);if(!error)me.settings=s;return !error}
async function savedView(){view.dataset.sub=1;view.innerHTML=hd('المحفوظات',{back:true})+'<div id="svl"><div class="empty s">...</div></div>';view.querySelector('[data-back]').onclick=e=>{e.stopPropagation();back()};
 const{data:sv}=await sb.from('saves').select('post_id').order('created_at',{ascending:false}).limit(50);const ids=(sv||[]).map(r=>r.post_id);
 const{data:ps}=ids.length?await sb.from('posts').select('id,author_id,body,kind,created_at,aud,edited_at,img').in('id',ids):{data:[]};const o=Object.fromEntries(ids.map((x,i)=>[x,i]));(ps||[]).sort((a,b)=>o[a.id]-o[b.id]);
 await ensure((ps||[]).map(p=>p.author_id));await loadSaves();
 const e=$('#svl');if(!ps?.length){e.innerHTML='<div class="empty s">ما حفظت منشورات بعد</div>';return}
 e.innerHTML=ps.map(p=>postCard({...p,likes:0,comments:0,liked:false})).join('');
 e.querySelectorAll('[data-lk],[data-cm],[data-mn]').forEach(b=>b.remove());bindPosts?.(e)}
async function userList(kind){view.dataset.sub=1;const t=kind==='followers'?'المتابعين':'أتابعهم';view.innerHTML=hd(t,{back:true})+'<div class="empty s">...</div>';view.querySelector('[data-back]').onclick=e=>{e.stopPropagation();back()};
 let ids=[];if(kind==='followers'){const{data}=await sb.rpc('my_followers');ids=(data||[]).map(r=>r.id)}else{const{data}=await sb.from('follows').select('followed_id').eq('follower_id',me.id).order('created_at',{ascending:false}).limit(200);ids=(data||[]).map(r=>r.followed_id)}
 await ensure(ids);ids=ids.filter(i=>P[i]);
 view.innerHTML=hd(t,{back:true})+'<div class="ulist">'+(ids.map(i=>`<button class="nrow" data-u="${i}">${av(P[i])}<div class="nt">${nm(P[i])}${at(P[i])}</div></button>`).join('')||'<div class="empty s">ما في أحد هنا</div>')+'</div>';
 view.querySelector('[data-back]').onclick=e=>{e.stopPropagation();back()};
 view.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{push(()=>userList(kind));openUser(b.dataset.u)})}
function settings(){view.dataset.sub=1;const s=me.settings||{};const sw=(k,t,def=true)=>`<label class="sw"><span>${t}</span><input type="checkbox" data-s="${k}" ${(s[k]??def)?'checked':''}><i></i></label>`;
 view.innerHTML=hd('الإعدادات',{back:true})+
 row('الحساب',`<div class="ed">${av(me,'l')}<label class="mini up">تغيير الصورة<input type="file" id="avf" accept="image/jpeg,image/png,image/webp" hidden></label></div><input class="fi" id="dn" maxlength="40" value="${esc(me.display_name)}" placeholder="الاسم"><input class="fi" id="bio" maxlength="200" value="${esc(me.bio||'')}" placeholder="نبذة قصيرة"><div class="uro">${at(me)}<small>اسم المستخدم ما يتغير</small></div><button class="btn2 on w" id="sv">حفظ</button><div class="err" id="se"></div>`)+
 row('معلومات إضافية (اختيارية)','<div id="infed"></div>')+
 row('حالتي',`<div class="moodp" id="mdp">${['رايق','مشغول','محتاج هدوء','في المود','تعبان'].map(x=>`<button class="mini" data-md="${x}">${x}</button>`).join('')}</div><input class="fi" id="mdi" maxlength="40" placeholder="اكتب حالتك (40 حرف)"><button class="btn2 on w" id="mds">حفظ الحالة</button><div class="err" id="mde"></div><small class="hint">تظهر لأصدقائك فقط داخل المحادثات</small>`)+
 row('المظهر',`<div class="seg3"><button data-th="rose" class="${me.theme==='night'?'':'on'}">وردي</button><button data-th="night" class="${me.theme==='night'?'on':''}">بنفسجي</button></div>`)+
 row('الخصوصية',sw('p_req','من يقدر يرسل لي طلب صداقة (الكل)',true)+sw('p_dm','من يقدر يراسلني (الكل)',true)+`<div class="priv">${ic('lock')}<span>قائمة الأصدقاء خاصة دائماً. الإيميل ما يظهر لأحد.</span></div>`)+
 row('الإشعارات',sw('n_likes','الإعجابات')+sw('n_comments','التعليقات')+sw('n_follows','المتابعون الجدد')+sw('n_requests','طلبات الصداقة'))+
 row('الأمان',`<input class="fi" id="np" type="password" placeholder="كلمة مرور جديدة (8 أحرف)" autocomplete="new-password"><button class="btn2 w" id="cp">تغيير كلمة المرور</button><div class="err" id="pe"></div>`)+
 row('المحظورون','<div id="bl"></div>')+
 (me.is_dev?row('الإدارة',`<button class="btn2 w" id="rpb">البلاغات</button>`):'')+
 row('الحساب',`<button class="btn2 w" id="so">تسجيل الخروج</button><button class="btn2 dng w" id="dl">طلب حذف الحساب</button><div class="err" id="de"></div>`);
 view.querySelector('[data-back]').onclick=e=>{e.stopPropagation();back()};
 $('#sv').onclick=async()=>{const dn=$('#dn').value.trim(),bio=$('#bio').value.trim();if(!dn)return;const{error}=await sb.from('profiles').update({display_name:dn,bio}).eq('id',me.id);$('#se').textContent=error?'تعذر الحفظ':'تم الحفظ';if(!error){me.display_name=dn;me.bio=bio}};
 $('#avf').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>1048576){$('#se').textContent='الصورة أكبر من 1MB';return}const ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';const path=`${me.id}/${Date.now()}.${ext}`;
  const{error}=await sb.storage.from('avatars').upload(path,f,{contentType:f.type});if(error){$('#se').textContent='تعذر رفع الصورة';return}
  await sb.from('profiles').update({avatar_url:path}).eq('id',me.id);me.avatar_url=path;settings()};
 view.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{$('#mdi').value=b.dataset.md});
 $('#mds').onclick=async()=>{const{error}=await sb.rpc('set_mood',{t:$('#mdi').value});$('#mde').textContent=error?'تعذر الحفظ':'تم الحفظ';$('#mde').style.color=error?'':'#22c55e'};
 sb.from('moods').select('text').eq('user_id',me.id).maybeSingle().then(({data:d})=>{if(d&&$('#mdi'))$('#mdi').value=d.text});
 view.querySelectorAll('[data-th]').forEach(b=>b.onclick=async()=>{await sb.from('profiles').update({theme:b.dataset.th}).eq('id',me.id);me.theme=b.dataset.th;setTheme();settings()});
 view.querySelectorAll('[data-s]').forEach(i=>i.onchange=()=>saveSettings({[i.dataset.s]:i.checked}));
 $('#cp').onclick=async()=>{const p=$('#np').value;if(p.length<8){$('#pe').textContent='8 أحرف على الأقل';return}const{error}=await sb.auth.updateUser({password:p,data:{must_change_pw:false}});if(!error){MP=false;pwBanner()}$('#pe').textContent=error?'تعذر التغيير':'تم تغيير كلمة المرور';$('#np').value=''};
 if($('#rpb'))$('#rpb').onclick=()=>{push(settings);reportsView()};
 $('#so').onclick=async()=>{await sb.auth.signOut();MP=false;pwBanner();me=null;P={};authView()};
 $('#dl').onclick=async()=>{if(!confirm('تأكيد طلب حذف حسابك؟'))return;const{error}=await sb.from('deletion_requests').upsert({user_id:me.id});$('#de').textContent=error?'تعذر إرسال الطلب':'تم استلام طلب الحذف'};
 (async()=>{const{data:pi}=await sb.from('profile_info').select('*').eq('user_id',me.id).maybeSingle();const v=pi?.vis||{};
  const L={everyone:'الكل',friends:'الأصدقاء',me:'أنا فقط'};
  $('#infed').innerHTML=INFO.map(([k,ico,t])=>`<div class="ifr"><label><i class="nic">${ic(ico)}</i>${t}</label>${k==='cv'?`<textarea class="fi ta" data-f="${k}" maxlength="1000" placeholder="اختياري">${esc(pi?.[k]||'')}</textarea>`:`<input class="fi" data-f="${k}" maxlength="${k==='relationship'?40:60}" placeholder="اختياري" value="${esc(pi?.[k]||'')}">`}<select class="vsel" data-v="${k}">${Object.keys(L).map(o=>`<option value="${o}" ${(v[k]||'friends')===o?'selected':''}>${L[o]}</option>`).join('')}</select></div>`).join('')+'<button class="btn2 on w" id="sinf">حفظ المعلومات</button><div class="err" id="ie"></div>';
  $('#sinf').onclick=async()=>{const row={user_id:me.id,vis:{}};view.querySelectorAll('[data-f]').forEach(e=>row[e.dataset.f]=e.value.trim()||null);view.querySelectorAll('[data-v]').forEach(e=>row.vis[e.dataset.v]=e.value);row.updated_at=new Date().toISOString();const{error}=await sb.from('profile_info').upsert(row);$('#ie').textContent=error?'تعذر الحفظ':'تم الحفظ';$('#ie').style.color=error?'':'#22c55e'}})();
 (async()=>{const{data}=await sb.from('blocks').select('blocked');const ids=(data||[]).map(b=>b.blocked);await ensure(ids);
  $('#bl').innerHTML=ids.map(i=>`<div class="nrow">${av(P[i])}<div class="nt">${nm(P[i])}</div><button class="mini" data-ub="${i}">إلغاء الحظر</button></div>`).join('')||'<div class="empty s">ما حظرت أحد</div>';
  view.querySelectorAll('[data-ub]').forEach(b=>b.onclick=async()=>{await sb.from('blocks').delete().eq('blocker',me.id).eq('blocked',b.dataset.ub);settings()})})()}
function rowHtml(m,i){const prev=MS[i-1],next=MS[i+1],mine=m.sender_id===me.id,first=!prev||prev.sender_id!==m.sender_id,last=!next||next.sender_id!==m.sender_id;
 const q=m.reply_to?MS.find(x=>x.id===m.reply_to):null;
 const qh=q?`<button class="quote" data-jump="${q.id}"><i></i><span><b>${q.sender_id===me.id?'أنت':esc(cur.o.isGroup?(P[q.sender_id]?.display_name||'؟'):cur.o.display_name)}</b>${esc(q.body||'صورة')}</span></button>`:'';
 const rs=RXS.filter(r=>r.message_id===m.id),by={};rs.forEach(r=>(by[r.emoji]??=[]).push(r.user_id));
 const rx=Object.keys(by).length?`<div class="rx">${Object.keys(by).map(k=>`<button class="rc ${by[k].includes(me.id)?'mine':''}" data-rx="${m.id}:${k}"><svg><use href="#r-${k}"/></svg>${by[k].length>1?`<b>${by[k].length}</b>`:''}</button>`).join('')}</div>`:'';
 return `<div class="mrow ${mine?'me':'th'} ${first?'f':''} ${last?'l':''} ${rx?'hasrx':''}" data-id="${m.id}"><div class="b ${mine?'me':'th'}" data-msg="${m.id}">${(cur.o.isGroup&&!mine&&first)?`<div class="sdn">${esc(P[m.sender_id]?.display_name||'؟')}</div>`:''}${qh}${(m.hidden&&!mine&&!REV.has(m.id))?`<button class="seal" data-rv="${m.id}"><i>${ic('mail')}</i><span>رسالة مخفية</span><small>اضغط للفتح</small></button>`:''}${(m.hidden&&!mine&&!REV.has(m.id))?'':(m.hidden?`<i class="hmk">${ic('mail')}</i>`:'')}${(m.hidden&&!mine&&!REV.has(m.id))?'':''}${m.gift?`<div class="gfc g-${m.gift}"><i>${ic('g-'+m.gift)}</i><span>${GF[m.gift]||''}</span></div>`:''}${m.img?`<img class="cim" data-ci="${esc(m.img)}" alt="">`:''}${(m.body&&!(m.hidden&&!mine&&!REV.has(m.id)))?`<span class="tx ${m.hidden&&REVN===m.id?'rvl':''}">${esc(m.body)}</span>`:''}<small>${tm(m.created_at)}${mine&&!cur.o.isGroup?`<i class="rd ${PR&&new Date(PR)>=new Date(m.created_at)?'on':''}">${ic('check')}</i>`:''}</small>${rx}</div></div>`}
function paint(){const el=$('#msgs'),near=el.scrollHeight-el.scrollTop-el.clientHeight<80;el.innerHTML=MS.map(rowHtml).join('');if(near)el.scrollTop=el.scrollHeight;
 el.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rv;REV.add(i);REVN=i;localStorage.setItem('vyra_rev',JSON.stringify([...REV].slice(-500)));paint();setTimeout(()=>{REVN=0},900)});
 el.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>react(...b.dataset.rx.split(':')));
 el.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{const t=el.querySelector(`[data-msg="${b.dataset.jump}"]`);t?.scrollIntoView({block:'center',behavior:'smooth'});t?.classList.add('flash');setTimeout(()=>t?.classList.remove('flash'),1300)});
 el.querySelectorAll('.b').forEach(b=>{let t;b.onpointerdown=()=>{t=setTimeout(()=>menu(+b.dataset.msg),450)};['pointerup','pointerleave','pointermove'].forEach(v=>b['on'+v]=()=>clearTimeout(t))})}
async function react(id,emoji){id=+id;const ex=RXS.find(r=>r.message_id===id&&r.user_id===me.id);
 if(ex&&ex.emoji===emoji)await sb.from('message_reactions').delete().eq('message_id',id).eq('user_id',me.id);
 else if(ex)await sb.from('message_reactions').update({emoji}).eq('message_id',id).eq('user_id',me.id);
 else await sb.from('message_reactions').insert({message_id:id,emoji});await refreshRx()}
async function refreshRx(){const ids=MS.map(m=>m.id);if(!ids.length)return;const{data}=await sb.from('message_reactions').select('message_id,user_id,emoji').in('message_id',ids);RXS=data||[];paint()}
function menu(id){const m=MS.find(x=>x.id===id);const w=$('.chat-wrap');const d=document.createElement('div');d.className='cm-bg';
 d.innerHTML=`<div class="cm" style="top:30%;right:16px;left:16px"><div class="rxp">${RX.map(k=>`<button data-k="${k}"><svg><use href="#r-${k}"/></svg></button>`).join('')}</div><div class="acs" style="margin-top:10px"><button data-a="reply">${ic('reply')}<span>رد</span></button>${m.body?`<button data-a="save">${ic('bookmark')}<span>حفظ</span></button>`:''}${m.sender_id===me.id?`<button class="del" data-a="del">${ic('trash')}<span>حذف</span></button>`:''}</div></div>`;
 w.appendChild(d);d.onclick=async e=>{const k=e.target.closest('[data-k]'),a=e.target.closest('[data-a]');
  if(k){d.remove();await react(id,k.dataset.k)}else if(a){d.remove();if(a.dataset.a==='reply')setReply(id);else if(a.dataset.a==='save'){await sb.rpc('save_message',{mid:id});tst('تم الحفظ')}else{await sb.from('messages').delete().eq('id',id);MS=MS.filter(x=>x.id!==id);paint()}}else if(e.target===d)d.remove()}}
function setReply(id){replyTo=id;const rb=$('#rbar');if(id==null){rb.hidden=true;return}const m=MS.find(x=>x.id===id);rb.hidden=false;rb.innerHTML=`<i></i><span><b>${m.sender_id===me.id?'أنت':esc(cur.o.isGroup?(P[m.sender_id]?.display_name||'؟'):cur.o.display_name)}</b>${esc(m.body)}</span><button type="button" data-cr>${ic('x')}</button>`;rb.querySelector('[data-cr]').onclick=()=>setReply(null);$('#t').focus()}
const GF={star:'نجمة',crown:'تاج',gem:'جوهرة',bolt:'صاعقة',flower:'وردة',gift:'هدية'};
const stk=(n,td)=>n>0?`<span class="stk ${n>=30?'s3':n>=7?'s2':'s1'} ${td?'':'dim'}">${ic('flame')}<b>${n}</b></span>`:'';
let PR=null,PRT=null,TYT=null,LT=0,HID=false,REVN=0,MDX=null;const subH=o=>o.isGroup?gSub(o):MDX?`<span class="mdc">${esc(MDX)}</span>`:`<bdi dir="ltr">@${esc(o.username)}</bdi>`;const REV=new Set(JSON.parse(localStorage.getItem('vyra_rev')||'[]'));
async function openChat(id,o){cur={id,o};if(o.isGroup)await ensure(o.members||[]);MS=[];RXS=[];replyTo=null;PR=null;const w=document.createElement('div');
 w.innerHTML=`<div class="chat-wrap ct-aurora"><div class="chat-top"><button class="icon-btn back" id="bk">${ic('back')}</button><span class="hav">${o.isGroup?`<div class="av gav">${ic('users')}</div>`:av(o)}</span><div class="nm"><b>${o.isGroup?`<span class="dn">${esc(o.display_name)}</span>`:nm(o)}</b><span id="stkh"></span><small id="typs">${o.isGroup?gSub(o):`<bdi dir="ltr">@${esc(o.username)}</bdi>`}</small></div><button class="icon-btn" id="cmn" aria-label="المزيد">${ic('dots')}</button></div><div class="msgs" id="msgs"></div><div class="rbar" id="rbar" hidden></div><form class="inp" id="f"><button type="button" class="icon-btn cimb" id="gfb" ${o.isGroup?'style="display:none" ':''}aria-label="هدية">${ic('g-gift')}</button><button type="button" class="icon-btn cimb" id="hdb" ${o.isGroup?'style="display:none" ':''}aria-label="رسالة مخفية">${ic('mail')}</button><label class="icon-btn cimb" aria-label="صورة">${ic('image')}<input type="file" id="cif" accept="image/jpeg,image/png,image/webp" hidden></label><div class="fld"><input id="t" placeholder="اكتب رسالة" autocomplete="off" maxlength="2000"></div><button class="send" type="submit" aria-label="إرسال">${ic('up')}</button></form></div>`;
 document.body.appendChild(w.firstElementChild);$('#bk').onclick=()=>{closeChat();go('chats')};
 $('#f').onsubmit=async e=>{e.preventDefault();const body=$('#t').value.trim();if(!body)return;$('#t').value='';const row={conversation_id:id,body};if(HID){row.hidden=true;HID=false;$('#hdb').classList.remove('on')}if(replyTo)row.reply_to=replyTo;setReply(null);const{data}=await sb.from('messages').insert(row).select().single();if(data&&!MS.find(x=>x.id===data.id)){MS.push(data);paint()}};
 const{data}=await sb.from('messages').select('*').eq('conversation_id',id).order('created_at');MS=data||[];paint();$('#msgs').scrollTop=1e6;await refreshRx();
 $('#gfb').onclick=()=>{const d=sheetX(`<h4>أرسل هدية (مجانية)</h4><div class="gfg">${Object.keys(GF).map(k=>`<button class="gfo" data-g="${k}"><i>${ic('g-'+k)}</i><span>${GF[k]}</span></button>`).join('')}</div>`);d.querySelectorAll('[data-g]').forEach(b=>b.onclick=async()=>{d.remove();const{data}=await sb.from('messages').insert({conversation_id:id,body:'',gift:b.dataset.g}).select().single();if(data&&!MS.find(x=>x.id===data.id)){MS.push(data);paint()}})};
 $('#hdb').onclick=()=>{HID=!HID;$('#hdb').classList.toggle('on',HID)};
 $('#cif').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>1048576){alert('الصورة أكبر من 1MB');return}const ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';const path=`${id}/${me.id}-${Date.now()}.${ext}`;const{error:ue}=await sb.storage.from('cimg').upload(path,f,{contentType:f.type});if(ue){alert('تعذر رفع الصورة');return}const{data}=await sb.from('messages').insert({conversation_id:id,body:'',img:path}).select().single();if(data&&!MS.find(x=>x.id===data.id)){MS.push(data);paint()}};
 !o.isGroup&&sb.rpc('chat_streaks').then(({data:sd})=>{const c=(sd||[]).find(x=>x.conversation_id===id);const e=$('#stkh');if(e&&c)e.innerHTML=stk(c.streak,c.today_done)});MDX=null;!o.isGroup&&sb.from('moods').select('text').eq('user_id',o.id).maybeSingle().then(({data:md})=>{MDX=md?.text||null;const t=$('#typs');if(t&&!t.classList.contains('typ'))t.innerHTML=subH(o)});
 sb.rpc('chat_read',{cid:id});const loadPR=async()=>{if(o.isGroup)return;const{data:r}=await sb.from('conversation_members').select('last_read_at').eq('conversation_id',id).eq('user_id',o.id).maybeSingle();if(r&&r.last_read_at!==PR){PR=r.last_read_at;if(cur&&cur.id===id)paint()}};loadPR();clearInterval(PRT);PRT=setInterval(loadPR,4000);
 $('#t').addEventListener('input',()=>{if(Date.now()-LT>2000&&chan){LT=Date.now();chan.send({type:'broadcast',event:'typing',payload:{u:me.id}})}});
 $('#cmn').onclick=async()=>{const{data:pr}=await sb.rpc('chat_prefs');const c=(pr||[]).find(x=>x.conversation_id===id)||{};const d=sheetX(`<button class="pmn-i" data-pn>${ic('pin')}<span>${c.pinned?'إلغاء التثبيت':'تثبيت المحادثة'}</span></button><button class="pmn-i" data-mt>${ic('bell')}<span>${c.muted?'إلغاء الكتم':'كتم الإشعارات'}</span></button>${o.isGroup?`<button class="pmn-i" data-mb>${ic('users')}<span>الأعضاء</span></button><button class="pmn-i dng" data-lv>${ic('x')}<span>مغادرة المجموعة</span></button>`:''}`);d.querySelector('[data-pn]').onclick=async()=>{await sb.rpc('chat_set',{cid:id,m:!!c.muted,p:!c.pinned});d.remove()};d.querySelector('[data-mt]').onclick=async()=>{await sb.rpc('chat_set',{cid:id,m:!c.muted,p:!!c.pinned});d.remove()};if(o.isGroup){d.querySelector('[data-lv]').onclick=async()=>{if(!confirm('مغادرة المجموعة؟'))return;await sb.rpc('leave_group',{cid:id});d.remove();closeChat();go('chats')};d.querySelector('[data-mb]').onclick=()=>{d.remove();sheetX(`<h4>الأعضاء (${o.members.length})</h4>`+o.members.map(u=>`<div class="mbr">${av(P[u],'s')}<b>${nm(P[u])}</b></div>`).join(''))}}};
 if(o.isGroup&&o.ends_at){const END='<div class="rend">انتهت الغرفة. للقراءة فقط</div>';if(new Date(o.ends_at)<new Date())$('#f').outerHTML=END;else{clearInterval(GT);GT=setInterval(()=>{const t=$('#typs');if(!t||!cur||cur.id!==id){clearInterval(GT);return}if(!t.classList.contains('typ'))t.innerHTML=gSub(o);if(new Date(o.ends_at)<new Date()&&$('#f')){$('#f').outerHTML=END;clearInterval(GT)}},20000)}}
 chan=sb.channel('c'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'conversation_id=eq.'+id},p=>{if(!MS.find(x=>x.id===p.new.id)){MS.push(p.new);paint();if(p.new.sender_id!==me.id)sb.rpc('chat_read',{cid:id})}})
  .on('broadcast',{event:'typing'},p=>{if(p.payload?.u===me.id)return;const t=$('#typs');if(!t)return;t.textContent='يكتب...';t.classList.add('typ');clearTimeout(TYT);TYT=setTimeout(()=>{t.innerHTML=subH(o);t.classList.remove('typ')},3000)})
  .on('postgres_changes',{event:'DELETE',schema:'public',table:'messages'},p=>{MS=MS.filter(x=>x.id!==p.old.id);paint()})
  .on('postgres_changes',{event:'*',schema:'public',table:'message_reactions'},()=>refreshRx()).subscribe()}
const GC={};let GT=null,MP=false;
function goPw(){go('profile');setTimeout(settings,500)}
function pwBanner(){document.querySelector('.pwb')?.remove();document.body.classList.toggle('pw',MP);if(!MP)return;const d=document.createElement('button');d.className='pwb';d.innerHTML=`${ic('lock')}<span>كلمة مرورك ضعيفة. اضغط لتغييرها</span>`;d.onclick=goPw;document.body.appendChild(d)}
function remT(e){const ms=new Date(e)-Date.now();if(ms<=0)return 'انتهت';const m=Math.ceil(ms/60000);if(m<60)return m+' د';const h=Math.ceil(m/60);if(h<48)return h+' س';return Math.ceil(h/24)+' يوم'}
function gSub(o){return `<span class="gsb">${o.members.length} أعضاء${o.ends_at?` · ${new Date(o.ends_at)<new Date()?'انتهت الغرفة':'تنتهي بعد '+remT(o.ends_at)}`:''}</span>`}
function tst(t){document.querySelector('.tst')?.remove();const d=document.createElement('div');d.className='tst';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
async function newGroup(){const{data:fs}=await sb.from('friendships').select('user_low,user_high');const ids=(fs||[]).map(r=>r.user_low===me.id?r.user_high:r.user_low);await ensure(ids);
 if(!ids.length){sheetX('<h4>مجموعة جديدة</h4><div class="pmn-s2">تحتاج أصدقاء أولاً لتبدأ مجموعة</div>');return}
 let hrs=null;const sel=new Set();
 const d=sheetX(`<h4>مجموعة جديدة</h4><input class="fi" id="gtt" maxlength="40" placeholder="اسم المجموعة"><div class="gdur"><button data-h="" class="on">دائمة</button><button data-h="1">ساعة</button><button data-h="6">6 ساعات</button><button data-h="24">يوم</button><button data-h="72">3 أيام</button></div><p class="pmn-p">اختر الأعضاء من أصدقائك. الغرفة المؤقتة تقفل بعد المدة وتنحذف بعد 24 ساعة، والرسائل المحفوظة تبقى عندك.</p><div class="gpick">${ids.map(u=>`<button class="pmn-i" data-u="${u}">${av(P[u],'s')}<span>${esc(P[u]?.display_name||'؟')}</span><i class="gck">${ic('check')}</i></button>`).join('')}</div><button class="btn2 on" id="gmk">إنشاء</button><div class="pmn-e" id="gerr"></div>`);
 d.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hrs=b.dataset.h?+b.dataset.h:null;d.querySelectorAll('[data-h]').forEach(x=>x.classList.toggle('on',x===b))});
 d.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=b.dataset.u;sel.has(u)?sel.delete(u):sel.add(u);b.classList.toggle('sel',sel.has(u))});
 d.querySelector('#gmk').onclick=async()=>{const t=d.querySelector('#gtt').value.trim();const er=d.querySelector('#gerr');if(!t){er.textContent='اكتب اسم المجموعة';return}if(!sel.size){er.textContent='اختر عضواً واحداً على الأقل';return}
  const{data:cid,error}=await sb.rpc('create_group',{t,ids:[...sel],hrs});if(error){er.textContent='تعذر الإنشاء';return}d.remove();await chats();const r=view.querySelector(`[data-open="${cid}"]`);r&&r.click()}}
async function savedMsgs(){const{data}=await sb.from('saved_msgs').select('id,room,body,saved_at').order('saved_at',{ascending:false}).limit(100);
 const d=sheetX(`<h4>رسائلي المحفوظة</h4>${(data||[]).length?(data||[]).map(x=>`<div class="svr"><div><small>${esc(x.room||'')}</small><p>${esc(x.body)}</p></div><button class="ib" data-x="${x.id}" aria-label="حذف">${ic('trash')}</button></div>`).join(''):'<div class="pmn-s2">ما في رسائل محفوظة. اضغط مطولاً على أي رسالة واختر حفظ</div>'}`);
 d.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{await sb.from('saved_msgs').delete().eq('id',+b.dataset.x);b.closest('.svr').remove()})}
function closeChat(){HID=false;clearInterval(PRT);document.querySelector('.chat-wrap')?.remove();chan&&sb.removeChannel(chan);chan=null;cur=null}
boot();

document.addEventListener('click',e=>{if(e.target.closest('#addp')&&me){go('feed',true);setTimeout(()=>{const t=document.querySelector('#pt');t&&(t.scrollIntoView({block:'center'}),t.focus())},700)}});

async function reportsView(){view.dataset.sub=1;view.innerHTML=hd('البلاغات',{back:true})+'<div id="rpl"><div class="empty s">...</div></div>';view.querySelector('[data-back]').onclick=e=>{e.stopPropagation();back()};
 const{data,error}=await sb.rpc('dev_reports');const e=$('#rpl');if(error){e.innerHTML='<div class="empty s">غير مسموح</div>';return}
 if(!data.length){e.innerHTML='<div class="empty s">ما في بلاغات</div>';return}
 const SL={new:'جديد',reviewed:'تمت المراجعة',dismissed:'متجاهل'};
 e.innerHTML=data.map(r=>`<div class="rpc ${r.status}" data-r="${r.id}"><div class="rph"><b>${esc(r.reason)}</b><span class="rps">${SL[r.status]||r.status}</span><small>${ago(r.created_at)}</small></div><div class="rpx">${r.post_id?esc(r.excerpt||''):'<i>المنشور محذوف</i>'}</div><div class="rpm">الكاتب: @${esc(r.author_username||'؟')} · المبلّغ: @${esc(r.reporter_username||'؟')}</div><div class="rpa">${r.status==='new'?`<button class="mini" data-st="reviewed">تمت المراجعة</button><button class="mini" data-st="dismissed">تجاهل</button>`:''}${r.post_id?`<button class="mini dng" data-rm="${r.post_id}">حذف المنشور</button>`:''}</div></div>`).join('');
 e.querySelectorAll('[data-st]').forEach(b=>b.onclick=async()=>{await sb.rpc('dev_report_set',{rid:+b.closest('[data-r]').dataset.r,st:b.dataset.st});reportsView()});
 e.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const d=sheetX(`<h4>حذف المنشور نهائياً؟</h4><button class="pmn-i" data-y>${ic('trash')}<span>نعم، احذف</span></button><button class="pmn-i" data-n><span>إلغاء</span></button>`);d.querySelector('[data-n]').onclick=()=>d.remove();d.querySelector('[data-y]').onclick=async()=>{await sb.rpc('dev_remove_post',{pid:+b.dataset.rm});d.remove();reportsView()}});
}

const SIGN={};async function hydrateImgs(){const l=[...document.querySelectorAll('img[data-im]:not([src]),img[data-ci]:not([src])')];for(const i of l){const k=i.dataset.im||i.dataset.ci;const bk=i.dataset.im?'pimg':'cimg';if(!SIGN[bk+k]){const{data}=await sb.storage.from(bk).createSignedUrl(k,3600);SIGN[bk+k]=data?.signedUrl}if(SIGN[bk+k])i.src=SIGN[bk+k]}}
new MutationObserver(()=>{clearTimeout(hydrateImgs.t);hydrateImgs.t=setTimeout(hydrateImgs,60)}).observe(document.body,{childList:true,subtree:true});

async function loadLamha(){const e=$('#lmh');if(!e)return;
 const{data}=await sb.from('lamhat').select('id,author_id,body,img,created_at').gt('expires_at',new Date().toISOString()).order('created_at');
 const by={};(data||[]).forEach(s=>(by[s.author_id]??=[]).push(s));await ensure(Object.keys(by));
 const mine=by[me.id]||[];const others=Object.keys(by).filter(i=>i!==me.id);
 e.innerHTML=`<div class="lmt"><b>لمحة</b><small>للأصدقاء فقط · تختفي بعد 24 ساعة</small></div><div class="lmr"><button class="lmc" id="lmme"><div class="lmv ${mine.length?'on':''}">${mine.length?av(me,'m'):`<i>${ic('cam')}</i>`}</div><small>${mine.length?'لمحتي':'أضف لمحة'}</small></button>`+others.map(i=>`<button class="lmc" data-lm="${i}"><div class="lmv on">${av(P[i],'m')}</div><small>${esc(P[i]?.display_name||'')}</small></button>`).join('')+'</div>';
 $('#lmme').onclick=()=>mine.length?showLamha(mine,true):newLamha();
 e.querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>showLamha(by[b.dataset.lm],false))}
function newLamha(){let f=null;const o=document.createElement('div');o.className='ovl lmo';
 o.innerHTML=`<div class="lmw"><button class="ib x" id="lmx" aria-label="إغلاق">${ic('x')}</button><h3>لمحة جديدة</h3><label class="lmpick" id="lmpv"><i>${ic('image')}</i><span>اختر صورة (اختياري)</span><input type="file" id="lmf" accept="image/jpeg,image/png,image/webp" hidden></label><input class="fi" id="lmt" maxlength="140" placeholder="سطر واحد (140 حرف)"><div class="err" id="lme"></div><button class="btn" id="lmp">نشر اللمحة</button></div>`;
 document.body.appendChild(o);o.querySelector('#lmx').onclick=()=>o.remove();
 o.querySelector('#lmf').onchange=e=>{const x=e.target.files[0];if(!x)return;if(x.size>1048576){o.querySelector('#lme').textContent='الصورة أكبر من 1MB';e.target.value='';return}f=x;o.querySelector('#lmpv').innerHTML=`<img src="${URL.createObjectURL(x)}" alt="">`};
 o.querySelector('#lmp').onclick=async()=>{const body=o.querySelector('#lmt').value.trim()||null;if(!body&&!f){o.querySelector('#lme').textContent='اكتب سطر أو اختر صورة';return}let img=null;if(f){const ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';img=`${me.id}/${Date.now()}.${ext}`;const{error:ue}=await sb.storage.from('lamha').upload(img,f,{contentType:f.type});if(ue){o.querySelector('#lme').textContent='تعذر رفع الصورة';return}}
  const{error}=await sb.from('lamhat').insert({body,img});if(error){o.querySelector('#lme').textContent='تعذر النشر';return}o.remove();loadLamha()}}
async function showLamha(list,own){let i=0,tmr;const o=document.createElement('div');o.className='ovl lmo';document.body.appendChild(o);const close=()=>{clearTimeout(tmr);o.remove()};
 const draw=async()=>{clearTimeout(tmr);const s=list[i];if(!s)return close();const a=P[s.author_id];let u='';if(s.img){const{data}=await sb.storage.from('lamha').createSignedUrl(s.img,600);u=data?.signedUrl||''}
  o.innerHTML=`<div class="lmw lmview"><div class="bars">${list.map((_,k)=>`<i class="${k<i?'d':k===i?'c':''}"></i>`).join('')}</div><div class="lmh2">${av(a)}<div>${nm(a)}<small>${ago(s.created_at)}</small></div>${own?`<button class="mini dng" id="lmd">حذف</button>`:''}<button class="ib x" id="lmx" aria-label="إغلاق">${ic('x')}</button></div>${u?`<img class="lmimg" src="${esc(u)}" alt="">`:''}${s.body?`<div class="lmtx ${u?'cap':''}">${esc(s.body)}</div>`:''}<div class="tap l" id="tl"></div><div class="tap r" id="tr"></div></div>`;
  o.querySelector('#lmx').onclick=close;o.querySelector('#tr').onclick=()=>{i=Math.max(0,i-1);draw()};o.querySelector('#tl').onclick=()=>{i++;draw()};
  if(own)o.querySelector('#lmd').onclick=async()=>{await sb.from('lamhat').delete().eq('id',s.id);if(s.img)await sb.storage.from('lamha').remove([s.img]);close();loadLamha()};
  tmr=setTimeout(()=>{i++;draw()},6000)};draw()}
