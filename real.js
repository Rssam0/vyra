const sb=supabase.createClient('https://ukhxchjudvzwjbfrldsj.supabase.co','sb_publishable_JWEddVNl1Qz3eAudaXlMaQ_MXhp1TGg');
const $=s=>document.querySelector(s),view=$('#view');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg><use href="#i-${n}"/></svg>`;
const RX=['heart','laugh','wow','flame','star','like'];
let me=null,tab='feed',P={},chan=null,cur=null,MS=[],RXS=[],replyTo=null;
const col=n=>['#ff7aa8','#9a7bff','#ffa24c','#3fc7b0','#5b9bff'][[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%5];
const av=(p,s='s')=>`<div class="av ${s}" style="background:${col(p?.username||'x')}">${esc((p?.display_name||'?')[0])}</div>`;
const tm=d=>new Date(d).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'});
function setTheme(){document.body.className=me?.theme==='night'?'th-night':'th-rose'}
async function loadProfiles(){const{data}=await sb.from('profiles').select('id,username,display_name,gender,bio,theme,is_dev');P={};(data||[]).forEach(p=>P[p.id]=p)}
async function boot(){const{data:{session}}=await sb.auth.getSession();if(!session){authView();return}
 await loadProfiles();me=P[session.user.id];if(!me){await sb.auth.signOut();authView();return}
 setTheme();$('#tabs').hidden=false;go('feed')}
function authView(mode='in',err=''){$('#tabs').hidden=true;let g='female';document.body.className=mode==='up'?'th-rose':'th-neutral';
 view.innerHTML=`<div class="auth"><h1>فيرا</h1><p>${mode==='in'?'ادخل بحسابك':'التسجيل بدعوة فقط'}</p>
 ${mode==='up'?`<input id="inv" placeholder="كود الدعوة" autocomplete="off"><input id="un" placeholder="اسم المستخدم (إنجليزي صغير)" autocomplete="off"><input id="dn" placeholder="الاسم الظاهر"><div class="seg2"><button data-g="female" class="on">بنت</button><button data-g="male">ولد</button></div>`:''}
 <input id="em" type="email" placeholder="الإيميل" autocomplete="email"><input id="pw" type="password" placeholder="كلمة المرور (8 أحرف على الأقل)" autocomplete="${mode==='in'?'current-password':'new-password'}">
 <div class="err">${esc(err)}</div><button class="btn" id="go">${mode==='in'?'دخول':'إنشاء حساب'}</button>
 <a class="lnk" id="sw">${mode==='in'?'عندي دعوة عاوز/ة اسجل':'عندي حساب'}</a></div>`;
 view.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;view.querySelectorAll('[data-g]').forEach(x=>x.classList.toggle('on',x===b));document.body.className=g==='male'?'th-night':'th-rose'});
 $('#sw').onclick=()=>authView(mode==='in'?'up':'in');
 $('#go').onclick=async()=>{const email=$('#em').value.trim(),password=$('#pw').value;let r;
  if(mode==='in')r=await sb.auth.signInWithPassword({email,password});
  else{const username=$('#un').value.trim().toLowerCase();if(!/^[a-z0-9_]{3,20}$/.test(username))return authView(mode,'اسم المستخدم: حروف إنجليزية صغيرة وأرقام و _ فقط (3 إلى 20)');
   r=await sb.auth.signUp({email,password,options:{data:{invite:$('#inv').value.trim(),username,display_name:$('#dn').value.trim()||username,gender:g}}})}
  if(r.error)return authView(mode,r.error.message.includes('invalid invite')||r.error.message.includes('Database error')?'كود الدعوة غير صحيح أو مستخدم':'تعذر: '+r.error.message);
  boot()}}
const BADGE='<svg class="vb" viewBox="0 0 24 24"><path d="m12 2 2.4 2 3.100-.3 1 3 2.800 1.400-.9 3 .9 3-2.800 1.400-1 3-3.100-.3L12 22l-2.400-2-3.100.3-1-3-2.800-1.400.9-3-.9-3L5.500 5.700l1-3 3.100.3z" fill="var(--ac)"/><path d="m8.500 12 2.600 2.600 4.600-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
async function profile(){view.innerHTML=`<header class="top"><div class="logo">حسابي</div></header><div class="pf">${av(me,'l')}<h2 class="nm2"><span>${esc(me.display_name)}</span>${me.is_dev?BADGE:''}</h2><small><bdi dir="ltr">@${esc(me.username)}</bdi></small>
 <div class="seg2"><button data-t="rose" class="${me.theme==='night'?'':'on'}">وردي</button><button data-t="night" class="${me.theme==='night'?'on':''}">ليلي</button></div>
 <button class="btn" id="so">تسجيل الخروج</button></div>`;
 view.querySelectorAll('[data-t]').forEach(b=>b.onclick=async()=>{await sb.from('profiles').update({theme:b.dataset.t}).eq('id',me.id);me.theme=b.dataset.t;setTheme();profile()});
 $('#so').onclick=async()=>{await sb.auth.signOut();me=null;authView()}}
function go(t){tab=t;cur&&closeChat();({feed,chats,people,profile}[t])();document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.go===t))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&me)go(b.dataset.go)});
async function feed(){view.innerHTML=`<header class="top"><div class="logo">فيرا</div><button class="mini" id="so">خروج</button></header><div class="cmp"><input id="pt" placeholder="شنو في بالك؟" maxlength="1000"><button id="pb">نشر</button></div><div id="ps"></div>`;
 $('#so').onclick=async()=>{await sb.auth.signOut();me=null;authView()};
 $('#pb').onclick=async()=>{const body=$('#pt').value.trim();if(!body)return;await sb.from('posts').insert({body});feed()};
 const{data:ps}=await sb.from('posts').select('id,author_id,body,created_at').order('created_at',{ascending:false}).limit(50);
 const{data:ls}=await sb.from('likes').select('post_id,user_id');const{data:cs}=await sb.from('comments').select('post_id');
 $('#ps').innerHTML=(ps||[]).map(p=>{const l=(ls||[]).filter(x=>x.post_id===p.id),mine=l.some(x=>x.user_id===me.id),n=(cs||[]).filter(x=>x.post_id===p.id).length;
  return `<article class="card post"><div class="post-h">${av(P[p.author_id])}<div><b>${esc(P[p.author_id]?.display_name)}</b><small>${tm(p.created_at)}</small></div></div><p>${esc(p.body)}</p><div class="acts"><button class="act ${mine?'on':''}" data-lk="${p.id}">${ic('heart')}<span>${l.length}</span></button><button class="act" data-cm="${p.id}">${ic('chat')}<span>${n}</span></button></div><div class="cms" id="cm${p.id}" hidden></div></article>`}).join('')||'<div class="empty">ما في منشورات بعد. كن أول واحد.</div>';
 view.querySelectorAll('[data-cm]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.cm,bx=$('#cm'+id);if(!bx.hidden){bx.hidden=true;return}bx.hidden=false;
  const draw=async()=>{const{data}=await sb.from('comments').select('author_id,body,created_at').eq('post_id',id).order('created_at');
   bx.innerHTML=(data||[]).map(c=>`<div class="cmt"><b>${esc(P[c.author_id]?.display_name)}</b><span>${esc(c.body)}</span></div>`).join('')+`<form class="cmf"><input maxlength="500" placeholder="اكتب تعليق"><button>${ic('up')}</button></form>`;
   bx.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=bx.querySelector('input').value.trim();if(!v)return;await sb.from('comments').insert({post_id:id,body:v});draw()}};draw()});
 view.querySelectorAll('[data-lk]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.lk;b.classList.contains('on')?await sb.from('likes').delete().eq('post_id',id).eq('user_id',me.id):await sb.from('likes').insert({post_id:id});feed()})}
async function people(){const others=Object.values(P).filter(p=>p.id!==me.id);
 view.innerHTML=`<header class="top"><div class="logo">الأعضاء</div></header>`+(others.map(p=>`<div class="pc"><div class="row2">${av(p)}<div style="flex:1"><b>${esc(p.display_name)}${p.is_dev?BADGE:''}</b><small><bdi dir="ltr">@${esc(p.username)}</bdi></small></div><button class="mini" data-dm="${p.id}">مراسلة</button></div></div>`).join('')||'<div class="empty">ما في أعضاء غيرك بعد.</div>');
 view.querySelectorAll('[data-dm]').forEach(b=>b.onclick=async()=>{const{data:id,error}=await sb.rpc('start_dm',{other:b.dataset.dm});if(!error)openChat(id,P[b.dataset.dm])})}
async function chats(){view.innerHTML=`<header class="top"><div class="logo">المحادثات</div></header><div id="cl"></div>`;
 const{data:cm}=await sb.from('conversation_members').select('conversation_id,user_id');const by={};(cm||[]).forEach(r=>{(by[r.conversation_id]??=[]).push(r.user_id)});
 const ids=Object.keys(by);let h='';
 for(const id of ids){const o=P[by[id].find(u=>u!==me.id)];if(!o)continue;const{data:m}=await sb.from('messages').select('body,created_at').eq('conversation_id',id).order('created_at',{ascending:false}).limit(1);
  h+=`<div class="chat-i" data-open="${id}" data-u="${o.id}">${av(o,'m')}<div class="mid"><b>${esc(o.display_name)}</b><div class="l">${esc(m?.[0]?.body||'ابدأ المحادثة')}</div></div><div class="meta"><span>${m?.[0]?tm(m[0].created_at):''}</span></div></div>`}
 $('#cl').innerHTML=h||'<div class="empty">ما عندك محادثات. افتح الأعضاء وابدأ مراسلة.</div>';
 view.querySelectorAll('[data-open]').forEach(r=>r.onclick=()=>openChat(+r.dataset.open,P[r.dataset.u]))}
function rowHtml(m,i){const prev=MS[i-1],next=MS[i+1],mine=m.sender_id===me.id,first=!prev||prev.sender_id!==m.sender_id,last=!next||next.sender_id!==m.sender_id;
 const q=m.reply_to?MS.find(x=>x.id===m.reply_to):null;
 const qh=q?`<button class="quote" data-jump="${q.id}"><i></i><span><b>${q.sender_id===me.id?'أنت':esc(cur.o.display_name)}</b>${esc(q.body)}</span></button>`:'';
 const rs=RXS.filter(r=>r.message_id===m.id),by={};rs.forEach(r=>(by[r.emoji]??=[]).push(r.user_id));
 const rx=Object.keys(by).length?`<div class="rx">${Object.keys(by).map(k=>`<button class="rc ${by[k].includes(me.id)?'mine':''}" data-rx="${m.id}:${k}"><svg><use href="#r-${k}"/></svg>${by[k].length>1?`<b>${by[k].length}</b>`:''}</button>`).join('')}</div>`:'';
 return `<div class="mrow ${mine?'me':'th'} ${first?'f':''} ${last?'l':''} ${rx?'hasrx':''}" data-id="${m.id}"><div class="b ${mine?'me':'th'}" data-msg="${m.id}">${qh}<span class="tx">${esc(m.body)}</span><small>${tm(m.created_at)}</small>${rx}</div></div>`}
function paint(){const el=$('#msgs'),near=el.scrollHeight-el.scrollTop-el.clientHeight<80;el.innerHTML=MS.map(rowHtml).join('');if(near)el.scrollTop=el.scrollHeight;
 el.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>react(...b.dataset.rx.split(':')));
 el.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{const t=el.querySelector(`[data-msg="${b.dataset.jump}"]`);t?.scrollIntoView({block:'center',behavior:'smooth'});t?.classList.add('flash');setTimeout(()=>t?.classList.remove('flash'),1300)});
 el.querySelectorAll('.b').forEach(b=>{let t;b.onpointerdown=()=>{t=setTimeout(()=>menu(+b.dataset.msg),450)};['pointerup','pointerleave','pointermove'].forEach(v=>b['on'+v]=()=>clearTimeout(t))})}
async function react(id,emoji){id=+id;const ex=RXS.find(r=>r.message_id===id&&r.user_id===me.id);
 if(ex&&ex.emoji===emoji)await sb.from('message_reactions').delete().eq('message_id',id).eq('user_id',me.id);
 else if(ex)await sb.from('message_reactions').update({emoji}).eq('message_id',id).eq('user_id',me.id);
 else await sb.from('message_reactions').insert({message_id:id,emoji});await refreshRx()}
async function refreshRx(){const ids=MS.map(m=>m.id);if(!ids.length)return;const{data}=await sb.from('message_reactions').select('message_id,user_id,emoji').in('message_id',ids);RXS=data||[];paint()}
function menu(id){const m=MS.find(x=>x.id===id);const w=$('.chat-wrap');const d=document.createElement('div');d.className='cm-bg';
 d.innerHTML=`<div class="cm" style="top:30%;right:16px;left:16px"><div class="rxp">${RX.map(k=>`<button data-k="${k}"><svg><use href="#r-${k}"/></svg></button>`).join('')}</div><div class="acs" style="margin-top:10px"><button data-a="reply">${ic('reply')}<span>رد</span></button>${m.sender_id===me.id?`<button class="del" data-a="del">${ic('trash')}<span>حذف</span></button>`:''}</div></div>`;
 w.appendChild(d);d.onclick=async e=>{const k=e.target.closest('[data-k]'),a=e.target.closest('[data-a]');
  if(k){d.remove();await react(id,k.dataset.k)}else if(a){d.remove();if(a.dataset.a==='reply')setReply(id);else{await sb.from('messages').delete().eq('id',id);MS=MS.filter(x=>x.id!==id);paint()}}else if(e.target===d)d.remove()}}
function setReply(id){replyTo=id;const rb=$('#rbar');if(id==null){rb.hidden=true;return}const m=MS.find(x=>x.id===id);rb.hidden=false;rb.innerHTML=`<i></i><span><b>${m.sender_id===me.id?'أنت':esc(cur.o.display_name)}</b>${esc(m.body)}</span><button type="button" data-cr>${ic('x')}</button>`;rb.querySelector('[data-cr]').onclick=()=>setReply(null);$('#t').focus()}
async function openChat(id,o){cur={id,o};MS=[];RXS=[];replyTo=null;const w=document.createElement('div');
 w.innerHTML=`<div class="chat-wrap ct-aurora"><div class="chat-top"><button class="icon-btn back" id="bk">${ic('back')}</button><span class="hav">${av(o)}</span><div class="nm"><b>${esc(o.display_name)}</b><small><bdi dir="ltr">@${esc(o.username)}</bdi></small></div></div><div class="msgs" id="msgs"></div><div class="rbar" id="rbar" hidden></div><form class="inp" id="f"><div class="fld"><input id="t" placeholder="اكتب رسالة" autocomplete="off" maxlength="2000"></div><button class="send" type="submit" aria-label="إرسال">${ic('up')}</button></form></div>`;
 document.body.appendChild(w.firstElementChild);$('#bk').onclick=()=>{closeChat();go('chats')};
 $('#f').onsubmit=async e=>{e.preventDefault();const body=$('#t').value.trim();if(!body)return;$('#t').value='';const row={conversation_id:id,body};if(replyTo)row.reply_to=replyTo;setReply(null);const{data}=await sb.from('messages').insert(row).select().single();if(data&&!MS.find(x=>x.id===data.id)){MS.push(data);paint()}};
 const{data}=await sb.from('messages').select('*').eq('conversation_id',id).order('created_at');MS=data||[];paint();$('#msgs').scrollTop=1e6;await refreshRx();
 chan=sb.channel('c'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'conversation_id=eq.'+id},p=>{if(!MS.find(x=>x.id===p.new.id)){MS.push(p.new);paint()}})
  .on('postgres_changes',{event:'DELETE',schema:'public',table:'messages'},p=>{MS=MS.filter(x=>x.id!==p.old.id);paint()})
  .on('postgres_changes',{event:'*',schema:'public',table:'message_reactions'},()=>refreshRx()).subscribe()}
function closeChat(){document.querySelector('.chat-wrap')?.remove();chan&&sb.removeChannel(chan);chan=null;cur=null}
boot();
