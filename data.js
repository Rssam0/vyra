const PEOPLE = {
  me:   {name:'سارة', handle:'sara', g1:'#ff7eb3', g2:'#ff5f8f', bio:'أحب الكتب والقهوة والتصميم', streak:12},
  dev:  {name:'حميد', handle:'hamid', g1:'#8a5cff', g2:'#4f7bff', dev:true, bio:'مطوّر فيرا'},
  r:    {name:'ريم', handle:'reem', g1:'#ffb36b', g2:'#ff7a59'},
  n:    {name:'نور', handle:'nour', g1:'#5ad1c4', g2:'#3f8cff'},
  l:    {name:'لينا', handle:'lina', g1:'#c78bff', g2:'#ff7eb3'},
  o:    {name:'عمر', handle:'omar', g1:'#4fc3f7', g2:'#5c6bff'},
  m:    {name:'مها', handle:'maha', g1:'#ff9aa8', g2:'#ffc371'}
};
const POSTS = [
  {u:'dev', t:'قبل ١٥ دقيقة', text:'أهلاً بكم في فيرا. مجتمع صغير وخاص، وبياناتكم الشخصية تبقى لكم فقط.', art:'a1', likes:42, comments:9},
  {u:'r',   t:'قبل ساعة', text:'غروب اليوم من سطح البيت كان يستحق التوقف عنده.', art:'a2', likes:27, comments:4},
  {u:'n',   t:'قبل ٣ ساعات', text:'جرّبت ترتيب مكتبي بألوان هادئة، والتركيز تحسّن فعلاً.', art:'a3', likes:18, comments:6}
];
const CHATS = [
  {u:'r', last:'خلاص نتقابل بكرة بعد المحاضرة', time:'٩:٤٢', unread:2, streak:12, typing:false},
  {u:'n', last:'ترسل لي الملف؟', time:'٨:١٠', unread:1, streak:5, typing:true},
  {u:'l', last:'هههه ما صدقت', time:'أمس', unread:0, streak:31},
  {u:'dev', last:'مرحباً بك في فيرا', time:'أمس', unread:0, streak:0},
  {u:'m', last:'شكراً كتير', time:'السبت', unread:0, streak:2}
];
const MSGS = [
  {id:1, me:false, text:'صباح الخير! جاهزة لمحاضرة اليوم؟', t:'٩:٣٠'},
  {id:2, me:true,  text:'صباح النور. أكتر حاجة خايفة منها المراجعة', t:'٩:٣١', seen:true, re:{heart:['r']}},
  {id:3, me:false, text:'ما تخافي، عندي ملخصات كاملة', t:'٩:٣٣'},
  {id:4, me:false, text:'وكمان حليت أسئلة السنوات السابقة', t:'٩:٣٣', re:{star:['me']}},
  {id:5, me:true,  text:'يا سلام! ممكن تبعتيها؟', t:'٩:٣٥', seen:true, reply:3},
  {id:6, me:false, voice:'0:14', t:'٩:٤٠', text:'رسالة صوتية'},
  {id:7, me:false, text:'خلاص نتقابل بكرة بعد المحاضرة', t:'٩:٤٢', reply:5, re:{flame:['me','r']}}
];
const NOTIFS = [
  {u:'r', k:'like', text:'أعجبها منشورك', t:'قبل ٥ دقائق'},
  {u:'n', k:'comment', text:'علّقت على صورتك: ما شاء الله', t:'قبل ساعة'},
  {u:'l', k:'follow', text:'بدأت متابعتك', t:'قبل ٣ ساعات'},
  {u:'dev', k:'streak', text:'سلسلة محادثتك مع ريم وصلت ١٢ يوماً', t:'اليوم'}
];
