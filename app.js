const $=s=>document.querySelector(s), view=$('#view'), sheet=$('#sheet');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,c='')=>`<svg class="${c}"><use href="#i-${n}"/></svg>`;
const st={tab:'home',theme:localStorage.vt||'th-rose',chat:localStorage.vc||'ct-aurora',open:null,liked:{}};
const av=(k,sz='m')=>{const p=PEOPLE[k];return `<div class="av ${sz}" style="background:linear-gradient(135deg,${p.g1},${p.g2})">${esc(p.name[0])}</div>`};
const nm=k=>esc(PEOPLE[k].name)+(PEOPLE[k].dev?'<svg class="bdg"><use href="#badge"/></svg>':'');
function applyTheme(){document.body.className=st.theme}
function home(){
 const stories=['me','r','n','l','o','m'].map((k,i)=>`<div class="story"><div class="ring ${i==5?'off':''}">${av(k)}</div>${k=='me'?'قصتك':esc(PEOPLE[k].name)}</div>`).join('');
 const posts=POSTS.map((p,i)=>`<article class="card post fade"><div class="post-h">${av(p.u,'s')}<div><b>${nm(p.u)}</b><small>${p.t}</small></div><span class="icon">${ic('more')}</span></div><p>${esc(p.text)}</p><div class="art ${p.art}"></div><div class="acts"><button class="act ${st.liked[i]?'on':''}" data-like="${i}">${ic('heart')}<span>${p.likes+(st.liked[i]?1:0)}</span></button><button class="act">${ic('comment')}<span>${p.comments}</span></button><button class="act sv">${ic('save')}</button></div></article>`).join('');
 return `<header class="top"><div class="logo">فيرا</div><div class="row"><button class="icon-btn" data-go="chats">${ic('search')}</button></div></header>
 <div class="privacy">${ic('lock')}<span>بريدك الإلكتروني ورقم هاتفك مخفيان عن الجميع دائماً.</span></div>
 <div class="stories">${stories}</div>
 <div class="composer">${av('me','s')}<div class="fake">بماذا تفكرين اليوم؟</div>${ic('image')}</div>${posts}`}
function chats(){
 const l=CHATS.map((c,i)=>`<div class="chat-i" data-open="${i}">${av(c.u)}<div class="mid"><b>${nm(c.u)} ${c.streak>1?`<span class="strk">${ic('flame')}${c.streak}</span>`:''}</b><div class="l ${c.typing?'typing-t':''}">${c.typing?'يكتب الآن...':esc(c.last)}</div></div><div class="meta"><span>${c.time}</span>${c.unread?`<span class="unread">${c.unread}</span>`:''}</div></div>`).join('');
 return `<header class="top"><div class="logo">المحادثات</div><button class="icon-btn" data-sheet="themes">${ic('palette')}</button></header><div class="search">${ic('search')}<span>ابحث في المحادثات والأعضاء</span></div><div class="stories chs">${['r','n','l','o','m'].map(k=>`<div class="story"><div class="ring">${av(k)}</div>${esc(PEOPLE[k].name)}</div>`).join('')}</div>${l}`}
const RX=['heart','laugh','wow','flame','star','like'];
const MS=JSON.parse(JSON.stringify(MSGS));
let replyTo=null;
function reHtml(m){const r=m.re||{};const ks=Object.keys(r).filter(k=>r[k].length);if(!ks.length)return '';
 return `<div class="rx">${ks.map(k=>`<button class="rc ${r[k].includes('me')?'mine':''}" data-rx="${m.id}:${k}"><svg><use href="#r-${k}"/></svg>${r[k].length>1?`<b>${r[k].length}</b>`:''}</button>`).join('')}</div>`}
const WV=[6,12,8,16,10,20,14,9,18,12,7,15,11,19,8,13,17,9,12,6,10,14,8,5];
function voice(m){return `<span class="vn"><button type="button" class="pl">${'<svg viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg>'}</button><span class="wv">${WV.map((h,i)=>`<i style="height:${h}px" class="${i<9?'p':''}"></i>`).join('')}</span><em>${m.voice}</em></span>`}
function bubble(m,i){
 const prev=MS[i-1],next=MS[i+1];
 const first=!prev||prev.me!==m.me,last=!next||next.me!==m.me,grp=!!CHATS[st.open].group;
 const lastMine=m.me&&MS.slice(i+1).every(x=>!x.me);
 const q=m.reply?MS.find(x=>x.id===m.reply):null;
 const qh=q?`<button class="quote" data-jump="${q.id}"><i></i><span><b>${q.me?'أنتِ':esc(PEOPLE[CHATS[st.open].u].name)}</b>${esc(q.text)}</span></button>`:'';
 return `<div class="mrow ${m.me?'me':'th'} ${first?'f':''} ${last?'l':''} ${m.re&&Object.keys(m.re).length?'hasrx':''}" data-id="${m.id}"><span class="swr">${ic('reply')}</span>${grp&&!m.me?(last?`<span class="mav">${av(CHATS[st.open].u,'s')}</span>`:'<span class="mav"></span>'):''}<div class="b ${m.me?'me':'th'}" data-msg="${m.id}">${qh}${m.voice?voice(m):`<span class="tx">${esc(m.text)}</span>`}<small>${m.t}</small>${reHtml(m)}</div></div>${lastMine?`<div class="rcpt">${m.seen?'قُرئت':'تم التسليم'} · ${m.t}</div>`:''}`}
function chatView(i){
 const c=CHATS[i];
 return `<div class="chat-wrap ${st.chat}"><div class="chat-top"><button class="icon-btn back" data-close>${ic('back')}</button><span class="hav">${av(c.u,'s')}<i class="on-d"></i></span><div class="nm"><b>${nm(c.u)}</b><small>متصل الآن</small></div><span class="strk big">${ic('flame')}${c.streak||''}</span><button class="icon-btn" data-sheet="themes" aria-label="المظهر">${ic('palette')}</button></div>
 <div class="msgs" id="msgs"><span class="day">اليوم</span>${MS.map(bubble).join('')}<div class="tp" id="tp"><i></i><i></i><i></i></div></div>
 <div class="rbar" id="rbar" hidden></div>
 <form class="inp" id="f"><button type="button" class="ib" aria-label="إضافة">${ic('plus')}</button><div class="fld"><input id="t" placeholder="اكتبي رسالة" autocomplete="off"><span class="mic">${ic('mic')}</span></div><button class="send" type="submit" aria-label="إرسال">${ic('up')}</button></form></div>`}
function setReply(id){replyTo=id;const rb=$('#rbar');if(id==null){rb.hidden=true;return}const m=MS.find(x=>x.id===id);rb.hidden=false;
 rb.innerHTML=`<i></i><span><b>${m.me?'أنتِ':esc(PEOPLE[CHATS[st.open].u].name)}</b>${esc(m.text)}</span><button type="button" data-cancel-reply>${ic('x')}</button>`;$('#t').focus()}
function closeMenu(){document.querySelectorAll('.cm,.cl').forEach(x=>x.remove());document.querySelector('.cm-bg')?.remove();document.querySelectorAll('.b.sel').forEach(b=>b.classList.remove('sel'))}
function menu(id){
 closeMenu();const el=document.querySelector(`.b[data-msg="${id}"]`);if(!el)return;
 const m=MS.find(x=>x.id===id),w=document.querySelector('.chat-wrap'),wr=w.getBoundingClientRect();
 el.scrollIntoView({block:'center'});
 const r=el.getBoundingClientRect();
 const bg=document.createElement('div');bg.className='cm-bg';w.appendChild(bg);
 const cl=el.cloneNode(true);cl.classList.add('sel','cl');cl.style.cssText=`position:absolute;z-index:12;top:${r.top-wr.top}px;${m.me?'right':'left'}:${m.me?wr.right-r.right:r.left-wr.left}px;width:max-content;max-width:86%`;w.appendChild(cl);
 const rp=document.createElement('div');rp.className='rxp cm';
 rp.innerHTML=RX.map(k=>`<button data-pick="${id}:${k}" class="${(m.re&&m.re[k]||[]).includes('me')?'on':''}"><svg><use href="#r-${k}"/></svg></button>`).join('');
 const ac=document.createElement('div');ac.className='acs cm';
 ac.innerHTML=`<button data-act="reply:${id}">${ic('reply')}<span>رد</span></button><button data-act="copy:${id}">${ic('copy')}<span>نسخ</span></button>${m.me?`<button class="del" data-act="del:${id}">${ic('trash')}<span>حذف</span></button>`:''}`;
 w.appendChild(rp);w.appendChild(ac);
 const side=m.me?'right':'left',off=(m.me?wr.right-r.right:r.left-wr.left);
 rp.style[side]=Math.max(10,off)+'px';ac.style[side]=Math.max(10,off)+'px';
 let rt=r.top-wr.top-58;if(rt<70)rt=70;
 rp.style.top=rt+'px';
 const cr=cl.getBoundingClientRect();const at=cr.bottom-wr.top+10;ac.style.top=Math.min(at,wr.height-170)+'px';
 if(at>wr.height-170){ /* bubble near bottom: lift everything */ cl.style.top=(wr.height-170-10-cr.height)+'px';rp.style.top=(wr.height-170-10-cr.height-58)+'px'}
}
function toggleRx(id,k){const m=MS.find(x=>x.id===id);m.re=m.re||{};const a=m.re[k]=m.re[k]||[];const ix=a.indexOf('me');ix>=0?a.splice(ix,1):a.push('me');
 for(const kk of Object.keys(m.re))if(kk!==k){const b=m.re[kk],j=b.indexOf('me');if(j>=0)b.splice(j,1)}
 refreshMsgs()}
function refreshMsgs(){const m=$('#msgs'),sc=m.scrollTop,t=$('#tp');[...m.querySelectorAll('.mrow,.rcpt')].forEach(x=>x.remove());t.insertAdjacentHTML('beforebegin',MS.map(bubble).join(''));m.scrollTop=sc}
function notifs(){
 const k={like:'heart',comment:'comment',follow:'user',streak:'flame'};
 return `<header class="top"><div class="logo">الإشعارات</div></header><h3 class="sec">اليوم</h3>`+NOTIFS.map(n=>`<div class="n-i">${av(n.u,'s')}<div><p><b>${nm(n.u)}</b> ${esc(n.text)}</p><small>${n.t}</small></div><span class="ic">${ic(k[n.k])}</span></div>`).join('')}
function profile(){
 return `<div class="prof-h"></div><div class="prof-b">${av('me','l')}<h2>${nm('me')}</h2><div class="hd">@sara</div><p style="margin-top:8px;color:var(--mut);font-size:14px">${PEOPLE.me.bio}</p></div>
 <div class="stats"><div><b>48</b><span>منشور</span></div><div><b>126</b><span>متابع</span></div><div><b>${PEOPLE.me.streak}</b><span>أطول سلسلة</span></div></div>
 <div class="set"><button data-sheet="themes">${ic('palette')}<span>المظهر وثيمات المحادثة</span><em>تغيير</em></button><button>${ic('lock')}<span>الخصوصية: البريد والهاتف مخفيان</span><em>مفعّل</em></button><button>${ic('user')}<span>المحظورون</span><em>٠</em></button></div>`}
function render(){
 applyTheme();
 view.innerHTML=({home,chats,notifs,profile}[st.tab]||home)();
 document.querySelectorAll('#tabs [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===st.tab));
 if(st.open!==null){const w=document.createElement('div');w.innerHTML=chatView(st.open);document.body.appendChild(w.firstElementChild);bindChat()}
}
function bindChat(){
 const f=$('#f'),m=$('#msgs');m.scrollTop=m.scrollHeight;
 f.onsubmit=e=>{e.preventDefault();const v=$('#t').value.trim();if(!v)return;
  const n={id:Date.now(),me:true,text:v,t:'الآن',seen:false};if(replyTo!=null)n.reply=replyTo;MS.push(n);setReply(null);$('#t').value='';refreshMsgs();m.scrollTop=m.scrollHeight;}
 let sx=0,sy=0,tm=null,row=null,dx=0,moved=false;
 m.addEventListener('pointerdown',e=>{const b=e.target.closest('.b');if(!b||e.target.closest('.rc,.quote'))return;row=b.parentElement;sx=e.clientX;sy=e.clientY;dx=0;moved=false;
  tm=setTimeout(()=>{if(!moved){menu(+b.dataset.msg);row=null;navigator.vibrate&&navigator.vibrate(12)}},420)});
 m.addEventListener('pointermove',e=>{if(!row)return;const x=e.clientX-sx,y=e.clientY-sy;if(Math.abs(y)>10&&Math.abs(y)>Math.abs(x)){clearTimeout(tm);row=null;return}
  const isMe=row.classList.contains('me');const dir=isMe?1:-1;/* RTL: me on right swipes toward center (left) */
  dx=Math.max(0,Math.min(70,(isMe?-x:x)*1));if(dx>6){moved=true;clearTimeout(tm)}
  row.querySelector('.b').style.transform=`translateX(${isMe?-dx:dx}px)`;row.style.setProperty('--sw',Math.min(1,dx/60))});
 const end=()=>{clearTimeout(tm);if(!row)return;const b=row.querySelector('.b');b.style.transform='';const id=+row.dataset.id;row.style.setProperty('--sw',0);if(dx>=60){setReply(id)}row=null;dx=0};
 m.addEventListener('pointerup',end);m.addEventListener('pointercancel',end);
 m.addEventListener('contextmenu',e=>e.preventDefault());
}
function openSheet(kind){
 sheet.hidden=false;
 const th=[['th-rose','وردي','#ff7eb3,#ff5f8f'],['th-night','ليلي','#2b3a8a,#6c8bff']];
 const ct=[['ct-aurora','شفق','#ffd1e6,#cbbcff'],['ct-ember','جمر','#5a1f3a,#ff7a59'],['ct-ocean','محيط','#0d4a73,#2fc4b2'],['ct-mint','نعناع','#d6fff0,#c7ecff']];
 sheet.innerHTML=`<div class="sh"><h4>المظهر</h4><div class="seg">${th.map(x=>`<button class="${st.theme==x[0]?'on':''}" data-th="${x[0]}">${x[1]}</button>`).join('')}</div><h4>خلفية المحادثة</h4><div class="sw">${ct.map(x=>`<button class="${st.chat==x[0]?'on':''}" data-ct="${x[0]}" style="background:linear-gradient(160deg,${x[2]})">${x[1]}</button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{
 if(e.target.closest('.chat-wrap')){
  const rc=e.target.closest('[data-rx]');if(rc){const [id,k]=rc.dataset.rx.split(':');toggleRx(+id,k);return}
  const pk=e.target.closest('[data-pick]');if(pk){const [id,k]=pk.dataset.pick.split(':');closeMenu();toggleRx(+id,k);return}
  const ac=e.target.closest('[data-act]');if(ac){const [a,id]=ac.dataset.act.split(':');closeMenu();if(a==='reply')setReply(+id);if(a==='copy'){try{navigator.clipboard.writeText(MS.find(x=>x.id==id).text)}catch(_){}}if(a==='del'){const ix=MS.findIndex(x=>x.id==id);MS.splice(ix,1);refreshMsgs()}return}
  if(e.target.closest('[data-cancel-reply]')){setReply(null);return}
  const j=e.target.closest('[data-jump]');if(j){const el=document.querySelector(`.b[data-msg="${j.dataset.jump}"]`);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1400)}return}
  if(e.target.closest('.cm-bg')){closeMenu();return}
 }
 const g=e.target.closest('[data-go]');if(g){const k=g.dataset.go;if(k==='compose'){sheet.hidden=false;sheet.innerHTML='<div class="sh"><h4>منشور جديد</h4><div class="composer" style="margin:0"><div class="fake">اكتبي شيئاً...</div></div></div>';return}st.tab=k;render();scrollTo(0,0);return}
 if(e.target.closest('[data-like]')){const i=e.target.closest('[data-like]').dataset.like;st.liked[i]=!st.liked[i];render();return}
 const o=e.target.closest('[data-open]');if(o){st.open=+o.dataset.open;render();return}
 if(e.target.closest('[data-close]')){st.open=null;document.querySelector('.chat-wrap')?.remove();render();return}
 const s=e.target.closest('[data-sheet]');if(s){openSheet(s.dataset.sheet);return}
 const a=e.target.closest('[data-th]');if(a){st.theme=a.dataset.th;localStorage.vt=st.theme;applyTheme();openSheet();return}
 const b=e.target.closest('[data-ct]');if(b){st.chat=b.dataset.ct;localStorage.vc=st.chat;document.querySelector('.chat-wrap')?.classList.remove('ct-aurora','ct-ember','ct-ocean','ct-mint');document.querySelector('.chat-wrap')?.classList.add(st.chat);openSheet();return}
 if(e.target===sheet){sheet.hidden=true}
});
const q=new URLSearchParams(location.search);if(q.get('t'))st.theme=q.get('t');if(q.get('tab'))st.tab=q.get('tab');if(q.get('c'))st.chat=q.get('c');if(q.get('open'))st.open=+q.get('open');
render();

if(q.get('menu')){setTimeout(()=>menu(+q.get('menu')),200)}
if(q.get('reply')){setTimeout(()=>setReply(+q.get('reply')),100)}
