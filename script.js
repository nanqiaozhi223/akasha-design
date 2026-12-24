// 空间卡片：[简称, 名称, 成员数, 配色主题, 几何图形]
const spaces=[['A技','ACG-技术分享','1283','blue',0],['AA','AIM-Arch-中台业务','1564','violet',1],['AI','AIM-IT服务','1564','teal',2],['AI','AIM-IT服务-公共文档','1568','cyan',3],['AY','AIM-运维-知识库','982','indigo',0],['产设','产品设计中心','436','orange',1],['算法','算法交付平台','721','blue',2],['前端','前端技术委员会','358','teal',3],['安全','信息安全与合规','1490','slate',1],['新人','新员工入职指南','2031','cyan',0]];
// 轻量抽象几何：线条取卡片主题色（currentColor）
const shapes=[
  `<rect x='20' y='14' width='30' height='40' rx='12' transform='rotate(-35 35 34)'/><rect x='34' y='14' width='30' height='40' rx='12' transform='rotate(-35 49 34)'/><rect x='48' y='14' width='30' height='40' rx='12' transform='rotate(-35 63 34)'/><path d='M80 10l14 8M86 46l-6 10'/>`,
  `<circle cx='70' cy='30' r='26'/><circle cx='70' cy='30' r='16'/><circle cx='70' cy='30' r='6'/><path d='M22 52L58 16'/>`,
  `<path d='M30 56L58 8l28 48z'/><path d='M44 56L58 32l14 24'/><circle cx='24' cy='16' r='3'/><circle cx='34' cy='16' r='3'/><circle cx='24' cy='26' r='3'/>`,
  `<rect x='34' y='10' width='40' height='40' rx='8' transform='rotate(12 54 30)'/><rect x='46' y='20' width='40' height='40' rx='8' transform='rotate(12 66 40)'/><path d='M18 20h12M24 14v12'/>`
];
const cards=document.querySelector('#cards');spaces.forEach(s=>cards.innerHTML+=`<div class='card' data-theme='${s[3]}'><div class='cover'><svg class='cover-art' viewBox='0 0 96 64' aria-hidden='true'>${shapes[s[4]]}</svg><div class='badge'>${s[0]}</div></div><h3 title='${s[1]}'>${s[1]}</h3><p><i class='ph ph-users' aria-hidden='true'></i>${s[2]} 位成员</p></div>`);
// 空间卡片：左右箭头 + 鼠标拖拽滑动（触控板/触屏可直接横滑）
(()=>{
  const wrap=document.createElement('div');wrap.className='cards-wrap';cards.before(wrap);wrap.append(cards);
  const mk=(dir,label,icon)=>{const b=document.createElement('button');b.className='cards-nav '+dir;b.setAttribute('aria-label',label);b.innerHTML=`<i class='ph ${icon}'></i>`;wrap.append(b);return b};
  const prev=mk('prev','向左滚动','ph-caret-left'),next=mk('next','向右滚动','ph-caret-right');
  const step=()=>Math.max(cards.clientWidth*.8,240);
  prev.onclick=()=>cards.scrollBy({left:-step(),behavior:'smooth'});
  next.onclick=()=>cards.scrollBy({left:step(),behavior:'smooth'});
  const sync=()=>{prev.hidden=cards.scrollLeft<=2;next.hidden=cards.scrollLeft+cards.clientWidth>=cards.scrollWidth-2};
  cards.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync();
  let down=null,moved=false;
  cards.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;down={x:e.clientX,l:cards.scrollLeft};moved=false});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x;if(Math.abs(dx)>4){moved=true;cards.classList.add('dragging')}if(moved)cards.scrollLeft=down.l-dx});
  addEventListener('pointerup',()=>{down=null;cards.classList.remove('dragging')});
  cards.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  cards.addEventListener('dragstart',e=>e.preventDefault());
})();
// ---- 我的文档：最近访问 / 我的收藏 / 我创建的（演示数据） ----
const docTabs={
  recent:{col:'访问时间',rows:[['Akasha Wiki 知识库使用指南','AIM-运维','今天 10:07'],['Edgar','AIM-运维','昨天 18:20'],['黎彤','AIM-运维','昨天 18:20'],['徐涛','AIM-运维','昨天 18:20'],['跨云认证：STS Token 使用指南','AIM-运维','昨天 18:20'],['技术文档','AIM-运维','昨天 18:20']]},
  fav:{col:'收藏时间',rows:[['Akasha Wiki 知识库使用指南','AIM-运维','12月10日 14:32'],['跨云认证：STS Token 使用指南','AIM-运维','12月08日 09:15'],['前端组件规范 v2','前端技术委员会','12月02日 17:40']]},
  mine:{col:'创建时间',rows:[['黎彤','AIM-运维','昨天 18:20'],['技术文档','AIM-运维','昨天 18:20'],['产品设计评审记录','产品设计中心','11月26日 11:02']]}
};
function render(tab='recent'){
  const t=docTabs[tab];
  document.querySelector('#doc-time-col').textContent=t.col;
  document.querySelector('#list').innerHTML=t.rows.map(([name,space,time])=>`<div class='row' role='row' tabindex='0'><span class='doc-name' role='cell'><i class='ph ph-file-text' aria-hidden='true'></i><b title='${name}'>${name}</b></span><span class='doc-space' role='cell' title='${space}'>${space}</span><span class='time' role='cell'>${time}</span><span role='cell'><button type='button' class='doc-more' aria-label='更多操作：${name}'><i class='ph ph-dots-three' aria-hidden='true'></i></button></span></div>`).join('');
}
render();
document.querySelectorAll('.recent .tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.recent .tabs button').forEach(x=>{x.classList.remove('selected');x.setAttribute('aria-selected','false')});b.classList.add('selected');b.setAttribute('aria-selected','true');render(b.dataset.tab)});

// ---- 视图切换：首页 / AI 问答（AI 问答时侧栏收起为图标栏）----
const $=s=>document.querySelector(s);
// 折叠按钮：首页控制全局侧栏；AI 问答 / 空间页隐藏全局侧栏，改为控制各自的二级侧栏
// 每个视图单独记住是否收起（默认都展开），刷新后保留
const SIDE_KEY='akasha.sideCollapsed.v2';
const sidePref=(()=>{const d={home:false,spaces:false,favorites:false,templates:false,ai:false,space:false};try{return {...d,...JSON.parse(localStorage.getItem(SIDE_KEY)||'{}')}}catch{return d}})();
let currentView='home';
const collapseBtn=document.querySelector('.collapse');
const panelOf={home:'side',spaces:'side',favorites:'side',templates:'side',ai:'qa-panel',space:'sp-panel'};
function applySide(){
  const c=!!sidePref[currentView],home=panelOf[currentView]==='side';   // 首页、空间列表使用全局侧栏
  document.body.classList.toggle('side-collapsed',home&&c);
  document.body.classList.toggle('panel-collapsed',!home&&c);
  const label=c?'展开侧栏':'收起侧栏';
  collapseBtn.setAttribute('aria-expanded',String(!c));collapseBtn.setAttribute('aria-label',label);collapseBtn.title=label+'（Ctrl/⌘ + \\）';
  collapseBtn.setAttribute('aria-controls',panelOf[currentView]);
}
// 顶栏左侧灰底只在全局侧栏收起/展开时做过渡；切换视图时立即到位，避免和下方侧栏错开
let sideAnimT;
function toggleSide(){if(panelOf[currentView]==='side'){document.body.classList.add('side-anim');clearTimeout(sideAnimT);sideAnimT=setTimeout(()=>document.body.classList.remove('side-anim'),260)}
  sidePref[currentView]=!sidePref[currentView];try{localStorage.setItem(SIDE_KEY,JSON.stringify(sidePref))}catch{}applySide()}
document.querySelector('aside').id='side';
collapseBtn.addEventListener('click',toggleSide);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='\\'){e.preventDefault();toggleSide()}});
function setView(v){
  currentView=v;
  document.body.classList.toggle('ai-mode',v==='ai');
  document.body.classList.toggle('space-mode',v==='space');
  document.body.classList.toggle('spaces-mode',v==='spaces');
  document.body.classList.toggle('fav-mode',v==='favorites');
  document.body.classList.toggle('tpl-mode',v==='templates');
  applySide();
  document.querySelectorAll('aside .menu[data-view]').forEach(m=>{const on=m.dataset.view===v;m.classList.toggle('active',on);on?m.setAttribute('aria-current','page'):m.removeAttribute('aria-current')});
  if(v==='ai')$('#qa-input').focus();
}
applySide();
document.querySelectorAll('[data-view]').forEach(el=>{
  el.style.cursor='pointer';
  el.addEventListener('click',()=>setView(el.dataset.view));
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setView(el.dataset.view)}});
});

// ---- AI 问答：问题记录 ----
const qaList=[];let qaActive=null;
const fmtTime=d=>`今天 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
function renderQa(){
  const kw=$('#qa-search').value.trim().toLowerCase();
  const items=qaList.filter(x=>x.text.toLowerCase().includes(kw));
  const ul=$('#qa-history');ul.replaceChildren();
  items.forEach(x=>{
    const li=document.createElement('li'),b=document.createElement('button'),t=document.createElement('span'),m=document.createElement('small');
    t.textContent=x.text;m.textContent=fmtTime(x.time);b.append(t,m);b.title=x.text;
    if(x.id===qaActive)b.classList.add('active');
    b.onclick=()=>{qaActive=x.id;renderQa()};
    li.append(b);ul.append(li);
  });
  const empty=$('#qa-empty');empty.hidden=items.length>0;
  empty.querySelector('b').textContent=qaList.length?'没有匹配的问题':'暂无问题';
  empty.querySelector('span').textContent=qaList.length?'换个关键词试试。':'向知识库提问后，记录会显示在这里。';
}
function ask(text){const id=Date.now();qaList.unshift({id,text,time:new Date()});qaActive=id;$('#qa-search').value='';renderQa()}
function submitFrom(ta,toAi){const v=ta.value.trim();if(!v)return;ta.value='';if(toAi)setView('ai');ask(v)}
$('#qa-send').onclick=()=>submitFrom($('#qa-input'));
$('#send').onclick=()=>submitFrom($('#view-home textarea'),true);
[['#qa-input',false],['#view-home textarea',true]].forEach(([s,toAi])=>$(s).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submitFrom(e.target,toAi)}}));
$('#qa-search').addEventListener('input',renderQa);
$('#qa-new').onclick=()=>{qaActive=null;renderQa();const i=$('#qa-input');i.value='';i.focus()};
renderQa();

// ---- 当前空间：首页与 AI 问答提问框共用 ----
let currentSpace='所有空间';
const pickerRenders=[];   // 每个提问框里的空间选择器各自注册刷新函数
function setSpace(name){
  currentSpace=name;
  pickerRenders.forEach(f=>f());
}

// ---- 提问框：左下角知识空间选择（首页与 AI 问答共用） ----
document.querySelectorAll('#view-home .prompt, #view-ai .qa-center .prompt').forEach(prompt=>{
  const themeFg={blue:'#126FFD',indigo:'#4F5BD5',violet:'#7B4FD6',teal:'#0F8F84',cyan:'#0B93B8',orange:'#D46A12',slate:'#475569'};
  const esc=t=>t.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const box=document.createElement('div');box.className='ps';
  box.innerHTML=`<button type='button' class='ps-btn' aria-haspopup='listbox' aria-expanded='false'><i class='ph ph-buildings' aria-hidden='true'></i><span>空间: <em class='ps-label'>所有空间</em></span><i class='ph ph-caret-down' aria-hidden='true'></i></button>
  <div class='ps-pop' hidden><label class='ps-search'><i class='ph ph-magnifying-glass' aria-hidden='true'></i><input type='search' placeholder='查找空间' aria-label='查找空间'></label><ul class='ps-list' role='listbox' aria-label='选择知识空间'></ul></div>`;
  prompt.append(box);
  const btn=box.querySelector('.ps-btn'),pop=box.querySelector('.ps-pop'),list=box.querySelector('.ps-list'),input=box.querySelector('input');
  const item=(name,abbr,color,sub)=>`<li role='option' tabindex='-1' data-name='${esc(name)}' aria-selected='${name===currentSpace}'><span class='ps-ava' style='background:${color}'>${esc(abbr)}</span><span class='ps-txt'><b>${esc(name)}</b>${sub?`<small>${sub}</small>`:''}</span><i class='ph ph-check ps-check' aria-hidden='true'></i></li>`;
  const render=function(){
    box.querySelector('.ps-label').textContent=currentSpace;
    const q=input.value.trim().toLowerCase();
    const hits=spaces.filter(s=>!q||s[1].toLowerCase().includes(q));
    let html='';
    if(!q||'所有空间'.includes(q))html+=item('所有空间','所有','#4F5BD5','在您的所有空间中搜索')+(hits.length?`<li class='ps-sep' role='separator'></li>`:'');
    html+=hits.map(s=>item(s[1],s[0].slice(0,2),themeFg[s[3]]||'#126FFD')).join('');
    list.innerHTML=html||`<li class='ps-empty'>没有匹配的空间</li>`;
  };
  const opts=()=>[...list.querySelectorAll('li[role=option]')];
  const open=()=>{input.value='';render();pop.hidden=false;btn.setAttribute('aria-expanded','true');input.focus()};
  const close=(refocus)=>{if(pop.hidden)return;pop.hidden=true;btn.setAttribute('aria-expanded','false');if(refocus)btn.focus()};
  const pick=li=>{setSpace(li.dataset.name);close(true)};
  btn.addEventListener('click',e=>{e.stopPropagation();pop.hidden?open():close()});
  input.addEventListener('input',render);
  list.addEventListener('click',e=>{const li=e.target.closest('li[role=option]');if(li)pick(li)});
  pop.addEventListener('keydown',e=>{
    const o=opts(),i=o.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(o[i+1]||o[0])?.focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();i<=0?input.focus():o[i-1].focus()}
    else if(e.key==='Enter'){e.preventDefault();const li=i>=0?o[i]:o[0];if(li)pick(li)}
    else if(e.key==='Escape'){e.preventDefault();close(true)}
  });
  document.addEventListener('click',e=>{if(!box.contains(e.target))close()});
  pickerRenders.push(render);
  render();
});

// 收起后只剩图标，用 title 作为无障碍名称
document.querySelectorAll('aside [title]').forEach(el=>el.setAttribute('aria-label',el.title));

// ---- 发送按钮：输入框有内容时变为主题色 ----
;[['#view-home textarea','#send'],['#qa-input','#qa-send']].forEach(([ta,btn])=>{
  const t=document.querySelector(ta),b=document.querySelector(btn);if(!t||!b)return;
  const sync=()=>b.classList.toggle('is-ready',t.value.trim().length>0);
  t.addEventListener('input',sync);
  b.addEventListener('click',()=>setTimeout(sync));
  sync();
});

// ---- 空间视图：左侧空间导航 + 模板 + 文档列表（演示数据）----
;(()=>{
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fg={blue:'#126FFD',indigo:'#4F5BD5',violet:'#7B4FD6',teal:'#0F8F84',cyan:'#0B93B8',orange:'#D46A12',slate:'#475569'};
  let cur=spaces[0];
  // 页面树：[名称, 子页面]；无子页面即叶子
  const tree=[['Home',null],['Go语言',['并发模型','错误处理规范']],['OpenResty',['Lua-resty-limit-traffic','限流策略']],['入职指引',['开发环境配置','代码提交流程']],['其他',['常用工具清单']],['前端',['组件规范','构建与发布']],['安全',['OIDC（OpenID Connect）协议']],['容器与微服务',['服务注册与发现']],['开发相关',['Commit msg 规范标准','Pre-Commit 使用']],['数据库',['达梦数据库适配','golang-migrate 工具']],['架构',['限流算法简介']],['运维',null]];
  const tpls=[
    ['周报','用一张进展表同步本周结果、关键风险与下周计划','ph-calendar-blank','blue'],
    ['待办清单','按优先级分三栏记下要做的事，完成后逐项勾选','ph-check-square','green'],
    ['任务看板','待办、进行中、受阻、已完成四栏跟踪任务状态','ph-clipboard-text','sky'],
    ['流程图','从一张示例审批流程开始，双击节点即可编辑','ph-compass','peach']];
  const docs={
    recent:[['Commit msg 规范标准','2024-01-29 15:10'],['Pre-Commit 使用','2024-01-29 15:07'],['达梦数据库适配','2024-01-26 17:32'],['golang-migrate 工具','2022-08-17 09:50'],['OIDC（OpenID Connect）协议','2022-08-17 09:45'],['限流算法简介','2022-03-25 11:10'],['限流策略','2022-03-21 17:37'],['Lua-resty-limit-traffic','2022-03-21 17:37']],
    fav:[['限流算法简介','2022-03-25 11:10'],['OIDC（OpenID Connect）协议','2022-08-17 09:45']],
    mine:[['Commit msg 规范标准','2024-01-29 15:10'],['Pre-Commit 使用','2024-01-29 15:07']]};
  const open=new Set();

  const renderHead=()=>{
    const a=$('#sp-ava');a.textContent=cur[0].slice(0,1);a.style.background=fg[cur[3]]||'#126FFD';
    $('#sp-name').textContent=cur[1];$('#sp-switch').title=cur[1];
    $('#sp-list').innerHTML=spaces.map(s=>`<li role='option' tabindex='-1' data-name='${esc(s[1])}' aria-selected='${s===cur}'><span class='ps-ava' style='background:${fg[s[3]]||'#126FFD'}'>${esc(s[0].slice(0,2))}</span><span class='ps-txt'><b>${esc(s[1])}</b></span><i class='ph ph-check ps-check' aria-hidden='true'></i></li>`).join('');
  };
  const renderTree=()=>{
    $('#sp-tree').innerHTML=tree.map(([name,kids],i)=>{
      const label=i===0?`${cur[1]} Home`:name,isOpen=open.has(i);
      const lead=kids?`<button type='button' class='sp-caret' data-i='${i}' aria-label='${isOpen?'收起':'展开'} ${esc(label)}'><i class='ph ph-caret-right'></i></button>`:`<span class='sp-dot' aria-hidden='true'></span>`;
      const sub=kids&&isOpen?`<ul role='group'>${kids.map(k=>`<li role='treeitem'><a href='#' class='sp-node sp-child'><span class='sp-dot' aria-hidden='true'></span><i class='ph ph-file-text'></i><span>${esc(k)}</span></a></li>`).join('')}</ul>`:'';
      return `<li role='treeitem' ${kids?`aria-expanded='${isOpen}'`:''}><div class='sp-node'>${lead}<a href='#' class='sp-node-link'><i class='ph ph-file-text'></i><span>${esc(label)}</span></a></div>${sub}</li>`;
    }).join('');
  };
  const renderTpls=()=>{
    $('#sp-tpls').innerHTML=tpls.map(([t,d,ic,tone])=>`<a href='#' class='sp-tpl' data-tone='${tone}'><div class='sp-tpl-art'><span class='sp-tpl-badge'><i class='ph ${ic}'></i>${t}</span><span class='sp-tpl-sheet'><i></i><i></i><i></i></span></div><div class='sp-tpl-body'><b>${t}</b><small title='${d}'>${d}</small></div></a>`).join('');
  };
  const renderDocs=tab=>{
    $('#sp-docs').innerHTML=docs[tab].map(([n,t])=>`<li><a href='#' class='sp-doc'><i class='ph ph-file-text' aria-hidden='true'></i><span title='${esc(n)}'>${esc(n)}</span><time>${t}</time></a></li>`).join('');
  };
  // 记住从哪里进入空间（首页 / 空间列表），返回按钮回到原处
  let origin='home';
  const backBtn=$('#sp-back');
  function openSpace(s){
    if(currentView!=='space')origin=currentView==='spaces'?'spaces':'home';
    const label=origin==='spaces'?'返回空间列表':'返回首页';backBtn.setAttribute('aria-label',label);backBtn.title=label;
    cur=s||cur;open.clear();renderHead();renderTree();setView('space');scrollTo(0,0);
  }
  backBtn.addEventListener('click',()=>setView(origin));
  window.openSpace=openSpace;

  // 页面树展开/收起
  $('#sp-tree').addEventListener('click',e=>{const b=e.target.closest('.sp-caret');if(b){const i=+b.dataset.i;open.has(i)?open.delete(i):open.add(i);renderTree();$(`#sp-tree .sp-caret[data-i='${i}']`)?.focus()}if(e.target.closest('a'))e.preventDefault()});
  // 空间切换
  const sw=$('#sp-switch'),pop=$('#sp-pop');
  const closePop=()=>{pop.hidden=true;sw.setAttribute('aria-expanded','false')};
  sw.addEventListener('click',e=>{e.stopPropagation();const o=pop.hidden;pop.hidden=!o;sw.setAttribute('aria-expanded',String(o));if(o)$('#sp-list li[aria-selected=true]')?.focus()});
  $('#sp-list').addEventListener('click',e=>{const li=e.target.closest('li[role=option]');if(!li)return;cur=spaces.find(s=>s[1]===li.dataset.name)||cur;open.clear();renderHead();renderTree();closePop();sw.focus()});
  pop.addEventListener('keydown',e=>{const o=[...pop.querySelectorAll('li[role=option]')],i=o.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(o[i+1]||o[0]).focus()}else if(e.key==='ArrowUp'){e.preventDefault();(o[i-1]||o[o.length-1]).focus()}
    else if(e.key==='Enter'&&i>=0){e.preventDefault();o[i].click()}else if(e.key==='Escape'){closePop();sw.focus()}});
  document.addEventListener('click',e=>{if(!pop.hidden&&!pop.contains(e.target))closePop()});
  // 文档标签
  document.querySelectorAll('.sp-tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.sp-tabs button').forEach(x=>{const on=x===b;x.classList.toggle('selected',on);x.setAttribute('aria-selected',String(on))});renderDocs(b.dataset.sptab)});
  document.querySelector('#view-space').addEventListener('click',e=>{if(e.target.closest('.sp-main a'))e.preventDefault()});
  // 首页空间卡片 → 进入对应空间
  document.querySelectorAll('#cards .card').forEach((c,i)=>{c.tabIndex=0;c.setAttribute('role','link');c.setAttribute('aria-label',`进入空间：${spaces[i][1]}`);
    const go=()=>openSpace(spaces[i]);   // 拖动卡片时的点击已在捕获阶段拦截
    c.addEventListener('click',go);c.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})});

  renderHead();renderTree();renderTpls();renderDocs('recent');
})();

// ---- 空间列表：侧栏“空间”/“查看所有空间”进入；点击具体空间进入空间详情（演示数据）----
;(()=>{
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fg={blue:'#126FFD',indigo:'#4F5BD5',violet:'#7B4FD6',teal:'#0F8F84',cyan:'#0B93B8',orange:'#D46A12',slate:'#475569'};
  // 每个空间的类型与我的权限：[public|private, admin|edit|read]；“我的空间”= 我管理的空间
  const meta=[['public','edit'],['public','read'],['public','read'],['public','read'],['public','admin'],['private','admin'],['private','edit'],['public','read'],['public','read'],['public','read']];
  const st={scope:'all',q:'',type:'',role:'',mode:'card'};
  const fav=new Set(),watch=new Set();
  const typeTag=t=>t==='private'?`<span class='sl-type is-private'><i class='ph ph-lock-simple' aria-hidden='true'></i>私有空间</span>`:`<span class='sl-type'><i class='ph ph-users' aria-hidden='true'></i>公共空间</span>`;
  const acts=(i,name)=>`<div class='sl-acts'>
    <button type='button' class='sl-act${fav.has(i)?' on':''}' data-act='fav' data-i='${i}' aria-pressed='${fav.has(i)}' aria-label='${fav.has(i)?'取消收藏':'收藏'}：${esc(name)}' title='${fav.has(i)?'取消收藏':'收藏'}'><i class='ph${fav.has(i)?'-fill':''} ph-star'></i></button>
    <button type='button' class='sl-act${watch.has(i)?' on':''}' data-act='watch' data-i='${i}' aria-pressed='${watch.has(i)}' aria-label='${watch.has(i)?'取消关注':'关注'}：${esc(name)}' title='${watch.has(i)?'取消关注':'关注更新'}'><i class='ph${watch.has(i)?'-fill':''} ph-eye'></i></button>
    <button type='button' class='sl-act' data-act='more' aria-label='更多操作：${esc(name)}' title='更多'><i class='ph ph-dots-three'></i></button></div>`;
  function list(){
    const q=st.q.trim().toLowerCase();
    return spaces.map((s,i)=>({s,i,m:meta[i]})).filter(({s,m})=>
      (st.scope==='all'||(st.scope==='public'?m[0]==='public':m[1]==='admin'))&&
      (!q||s[1].toLowerCase().includes(q))&&(!st.type||m[0]===st.type)&&(!st.role||m[1]===st.role));
  }
  function render(){
    const rows=list(),body=$('#sl-body');
    if(!rows.length){body.innerHTML=`<div class='sl-empty'><i class='ph ph-squares-four' aria-hidden='true'></i><b>没有匹配的空间</b><span>换个关键词或筛选条件试试。</span></div>`;return}
    if(st.mode==='list'){
      body.innerHTML=`<table class='sl-table'><thead><tr><th scope='col'>空间</th><th scope='col'>类型</th><th scope='col'>成员</th><th scope='col'><span class='sr-only'>操作</span></th></tr></thead><tbody>${rows.map(({s,i,m})=>`<tr data-i='${i}'>
        <td><button type='button' class='sl-name' data-open='${i}'><span class='sl-ava' style='background:${fg[s[3]]||'#126FFD'}'>${esc(s[0])}</span><span title='${esc(s[1])}'>${esc(s[1])}</span></button></td>
        <td>${typeTag(m[0])}</td><td class='sl-num'>${s[2]} 成员</td><td>${acts(i,s[1])}</td></tr>`).join('')}</tbody></table>`;
    }else{
      body.innerHTML=`<div class='sl-cards'>${rows.map(({s,i,m})=>`<div class='card sl-card' data-theme='${s[3]}' data-open='${i}' role='link' tabindex='0' aria-label='进入空间：${esc(s[1])}'><div class='cover'><svg class='cover-art' viewBox='0 0 96 64' aria-hidden='true'>${shapes[s[4]]}</svg><div class='badge'>${esc(s[0])}</div></div><h3 title='${esc(s[1])}'>${esc(s[1])}</h3><p><i class='ph ph-users' aria-hidden='true'></i>${s[2]} 位成员</p><div class='sl-card-foot'>${typeTag(m[0])}${acts(i,s[1])}</div></div>`).join('')}</div>`;
    }
  }
  const body=$('#sl-body');
  body.addEventListener('click',e=>{
    const a=e.target.closest('.sl-act');
    if(a){e.stopPropagation();const i=+a.dataset.i,set=a.dataset.act==='fav'?fav:a.dataset.act==='watch'?watch:null;
      if(set){set.has(i)?set.delete(i):set.add(i);render();body.querySelector(`.sl-act[data-act='${a.dataset.act}'][data-i='${i}']`)?.focus()}return}
    const o=e.target.closest('[data-open]')||e.target.closest('tr[data-i]');
    if(o)openSpace(spaces[+(o.dataset.open??o.dataset.i)]);
  });
  body.addEventListener('keydown',e=>{const c=e.target.closest('.sl-card');if(c&&e.target===c&&e.key==='Enter'){e.preventDefault();openSpace(spaces[+c.dataset.open])}});
  document.querySelectorAll('.sl-tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.sl-tabs button').forEach(x=>{const on=x===b;x.classList.toggle('selected',on);x.setAttribute('aria-selected',String(on))});st.scope=b.dataset.scope;render()});
  $('#sl-q').addEventListener('input',e=>{st.q=e.target.value;render()});
  // 自定义下拉筛选（替代原生 select 在 macOS 上的系统菜单样式）
  const ddRoots=[...document.querySelectorAll('.sl-select')];
  const closeDD=except=>ddRoots.forEach(r=>{if(r!==except){r.querySelector('.sl-dd-list').hidden=true;r.querySelector('.sl-dd-btn').setAttribute('aria-expanded','false')}});
  const setupDD=(id,onPick)=>{
    const root=document.getElementById(id),btn=root.querySelector('.sl-dd-btn'),list=root.querySelector('.sl-dd-list'),label=root.querySelector('.sl-dd-label');
    btn.addEventListener('click',e=>{
      e.stopPropagation();const willOpen=list.hidden;closeDD(root);
      list.hidden=!willOpen;btn.setAttribute('aria-expanded',String(willOpen));
      if(willOpen){const sel=list.querySelector('[aria-selected="true"]');(sel||list.querySelector('.sl-dd-opt'))?.focus()}
    });
    list.addEventListener('click',e=>{
      const o=e.target.closest('.sl-dd-opt');if(!o)return;
      const v=o.dataset.value;label.textContent=o.textContent.trim();
      root.classList.toggle('has-value',!!v);
      list.querySelectorAll('.sl-dd-opt').forEach(x=>x.setAttribute('aria-selected',String(x===o)));
      list.hidden=true;btn.setAttribute('aria-expanded','false');btn.focus();onPick(v);
    });
    list.addEventListener('keydown',e=>{
      if(e.key==='Escape'){list.hidden=true;btn.setAttribute('aria-expanded','false');btn.focus();}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const os=[...list.querySelectorAll('.sl-dd-opt')],i=os.indexOf(document.activeElement);os[(i+(e.key==='ArrowDown'?1:os.length-1))%os.length]?.focus()}
    });
  };
  setupDD('sl-type-dd',v=>{st.type=v;render()});
  setupDD('sl-role-dd',v=>{st.role=v;render()});
  document.addEventListener('click',e=>{if(!e.target.closest('.sl-select'))closeDD()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=ddRoots.find(r=>!r.querySelector('.sl-dd-list').hidden);if(open){closeDD();open.querySelector('.sl-dd-btn').focus()}}});
  document.querySelectorAll('.sl-mode button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.sl-mode button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));st.mode=b.dataset.mode;render()});
  render();
})();

// ---- 账户菜单：点击右上角头像展开/收起 ----
(()=>{
  const btn=document.querySelector('.user-menu'),pop=document.getElementById('user-pop');
  if(!btn||!pop)return;
  const setOpen=open=>{pop.hidden=!open;btn.setAttribute('aria-expanded',String(open));};
  btn.addEventListener('click',e=>{e.stopPropagation();setOpen(pop.hidden);});
  document.addEventListener('click',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!btn.contains(e.target))setOpen(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){setOpen(false);btn.focus();}});
  pop.querySelectorAll('.up-item').forEach(b=>b.addEventListener('click',()=>setOpen(false)));
})();

// ---- 空间二级侧栏：点击切换选中项 ----
(()=>{
  const nav=document.querySelector('.sp-nav');if(!nav)return;
  nav.addEventListener('click',e=>{
    const b=e.target.closest('.sp-item');if(!b)return;
    nav.querySelectorAll('.sp-item').forEach(x=>{const on=x===b;x.classList.toggle('active',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current');});
  });
})();

// ---- 模板页：列表、搜索、范围筛选 ----
(()=>{
  const grid=document.getElementById('tp-grid');if(!grid)return;
  const TPL=[
    {t:'周报',d:'用一张进展表同步本周结果、关键风险与下周计划',ic:'ph-calendar-blank',tone:'blue',kind:'report'},
    {t:'待办清单',d:'按优先级分三栏记下要做的事，完成后逐项勾选',ic:'ph-check-square',tone:'amber',kind:'todo'},
    {t:'任务看板',d:'待办、进行中、受阻、已完成四栏跟踪任务状态',ic:'ph-clipboard-text',tone:'blue',kind:'kanban'},
    {t:'流程图',d:'从一张示例审批流程开始，双击节点即可编辑',ic:'ph-compass',tone:'amber',kind:'flow'},
    {t:'操作手册',d:'把常用操作整理成步骤清晰的说明文档',ic:'ph-book-open',tone:'blue',kind:'manual'},
    {t:'技术方案',d:'用统一的结构说明背景、方案、风险与排期',ic:'ph-cpu',tone:'violet',kind:'tech'},
    {t:'项目计划',d:'用里程碑和任务排期规划项目从启动到交付',ic:'ph-flag',tone:'blue',kind:'plan'}
  ];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const docMock=kind=>{
    const h="<span class='td-h'></span>";
    if(kind==='report')return h+"<div class='td-grid'><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>";
    if(kind==='todo')return h+"<div class='td-todo'><div class='td-row'><b></b><i></i></div><div class='td-row'><b></b><i></i></div><div class='td-row'><b></b><i></i></div><div class='td-row'><b></b><i></i></div></div>";
    if(kind==='kanban')return h+"<div class='td-kanban'><div><i></i><i></i><i></i></div><div><i></i><i></i></div><div><i></i><i></i></div></div>";
    if(kind==='flow')return h+"<div class='td-flow'><i></i><em></em><i></i><em></em><i></i></div>";
    if(kind==='manual')return h+"<div class='td-steps'><div class='td-step'><b>1</b><i></i></div><div class='td-step'><b>2</b><i></i></div><div class='td-step'><b>3</b><i></i></div></div>";
    if(kind==='tech')return h+"<div class='td-bars'><i></i><i></i><i></i><i></i><i></i></div>";
    return h+"<div class='td-gantt'><div class='td-track'><i></i></div><div class='td-track'><i></i></div><div class='td-track'><i></i></div><div class='td-track'><i></i></div></div>";
  };
  const q=document.getElementById('tp-q'),count=document.getElementById('tp-count'),secTitle=document.getElementById('tp-sec-title'),empty=document.getElementById('tp-empty');
  const fbtn=document.getElementById('tp-filter-btn'),flist=document.getElementById('tp-filter-list'),flabel=document.getElementById('tp-filter-label');
  let scope='all';
  if(!empty){const e=document.createElement('div');e.className='sl-empty';e.id='tp-empty';e.innerHTML="<i class='ph ph-layout' aria-hidden='true'></i><b></b><span></span>";grid.after(e);}
  const emptyEl=document.getElementById('tp-empty');
  const render=()=>{
    const kw=q.value.trim().toLowerCase();
    const pool=scope==='mine'?[]:TPL;
    const list=pool.filter(x=>!kw||x.t.toLowerCase().includes(kw)||x.d.toLowerCase().includes(kw));
    secTitle.textContent=scope==='mine'?'我的模板':'公共模板';
    count.textContent=String(list.length);
    grid.innerHTML=list.map(x=>`<article class='tp-card' data-tone='${x.tone}'><div class='tp-art'><div class='tp-tag'><span class='tp-ic'><i class='ph ${x.ic}' aria-hidden='true'></i></span><span class='tp-name'>${esc(x.t)}</span></div><div class='tp-doc' aria-hidden='true'>${docMock(x.kind)}</div></div><div class='tp-body'><b>${esc(x.t)}</b><small>${esc(x.d)}</small><div class='tp-foot'><span class='tp-kind'><i class='ph ph-sparkle' aria-hidden='true'></i>公共模板</span><span class='tp-scope'>所有空间</span></div></div></article>`).join('');
    emptyEl.hidden=list.length>0;
    if(!list.length){
      const b=emptyEl.querySelector('b'),sp=emptyEl.querySelector('span');
      if(scope==='mine'){b.textContent='还没有自己创建的模板';sp.textContent='点击右上角「新建模板」，把常用结构沉淀下来。';}
      else {b.textContent='没有匹配的模板';sp.textContent='换个关键词或筛选条件试试。';}
    }
  };
  q.addEventListener('input',render);
  const setOpen=o=>{flist.hidden=!o;fbtn.setAttribute('aria-expanded',String(o));};
  fbtn.addEventListener('click',e=>{e.stopPropagation();setOpen(flist.hidden);});
  flist.addEventListener('click',e=>{
    const b=e.target.closest('.tp-opt');if(!b)return;
    scope=b.dataset.tpf;flabel.textContent=b.textContent;
    flist.querySelectorAll('.tp-opt').forEach(x=>{const on=x===b;x.classList.toggle('selected',on);x.setAttribute('aria-selected',String(on));});
    setOpen(false);render();
  });
  document.addEventListener('click',e=>{if(!flist.hidden&&!flist.contains(e.target)&&!fbtn.contains(e.target))setOpen(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!flist.hidden){setOpen(false);fbtn.focus();}});
  render();
})();

// ---- AI 问答空状态：点击示例问题填入提问框 ----
(()=>{
  const sugs=document.querySelector('.qa-sugs'),ta=document.getElementById('qa-input');
  if(!sugs||!ta)return;
  sugs.addEventListener('click',e=>{
    const b=e.target.closest('.qa-sug');if(!b)return;
    const ask={ '总结一份文档':'请帮我总结这份文档的核心要点', '对比多个方案':'请对比这几个方案的优缺点，并给出建议', '梳理会议要点':'请帮我梳理这次会议的要点和待办事项' };
    ta.value=ask[b.textContent.trim()]||b.textContent.trim();
    ta.dispatchEvent(new Event('input',{bubbles:true}));
    ta.focus();
  });
})();
