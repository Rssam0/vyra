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
 return `<header class="top"><div class="logo">المحادثات</div><button class="icon-btn" data-sheet="themes">${ic('palette')}</button></header><div class="search">${ic('search')}<span>ابحث في المحادثات والأعضاء</span></div>${l}`}
function chatView(i){
 const c=CHATS[i];
 const m=MSGS.map(x=>`<div class="b ${x.me?'me':'th'}">${esc(x.text)}<small>${x.t}${x.me?ic('check'):''}</small></div>`).join('');
 return `<div class="chat-wrap ${st.chat}"><div class="chat-top"><button class="icon-btn back" data-close>${ic('back')}</button>${av(c.u,'s')}<div class="nm"><b>${nm(c.u)}</b><small>متصل الآن</small></div><span class="strk">${ic('flame')}${c.streak||''}</span><button class="icon-btn" data-sheet="themes">${ic('palette')}</button></div>
 <div class="msgs" id="msgs"><span class="day">اليوم</span>${m}<div class="tp" id="tp"><i></i><i></i><i></i></div></div>
 <form class="inp" id="f"><input id="t" placeholder="اكتبي رسالة" autocomplete="off"><button class="send" type="submit">${ic('send')}</button></form></div>`}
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
 const f=$('#f'),m=$('#msgs'),t=$('#tp');m.scrollTop=m.scrollHeight;
 f.onsubmit=e=>{e.preventDefault();const v=$('#t').value.trim();if(!v)return;
  const d=document.createElement('div');d.className='b me';d.innerHTML=esc(v)+'<small>الآن'+ic('check')+'</small>';m.insertBefore(d,t);$('#t').value='';m.scrollTop=m.scrollHeight;}}
function openSheet(kind){
 sheet.hidden=false;
 const th=[['th-rose','وردي','#ff7eb3,#ff5f8f'],['th-night','ليلي','#2b3a8a,#6c8bff']];
 const ct=[['ct-aurora','شفق','#ffd1e6,#cbbcff'],['ct-ember','جمر','#5a1f3a,#ff7a59'],['ct-ocean','محيط','#0d4a73,#2fc4b2'],['ct-mint','نعناع','#d6fff0,#c7ecff']];
 sheet.innerHTML=`<div class="sh"><h4>المظهر</h4><div class="seg">${th.map(x=>`<button class="${st.theme==x[0]?'on':''}" data-th="${x[0]}">${x[1]}</button>`).join('')}</div><h4>خلفية المحادثة</h4><div class="sw">${ct.map(x=>`<button class="${st.chat==x[0]?'on':''}" data-ct="${x[0]}" style="background:linear-gradient(160deg,${x[2]})">${x[1]}</button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{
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
