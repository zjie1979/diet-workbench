'use strict';
const $=s=>document.querySelector(s);
const main=$('main'), viewer=$('#viewer'), modal=$('dialog');
const key='diet-workbench.v1', get=id=>apps.find(a=>a.id===id);
const defaults=['calorie-weight-diary','night-weight-planner','bite-counter','fist-diet-checkin'];
const list=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>get(id)))]:[];
let prefs={},bad=false;
try{ prefs=JSON.parse(localStorage.getItem(key)||'{}')||{} }catch{bad=true}
const state={
 plan:get(prefs.plan)?.id||apps[0].id,
 pins:Array.isArray(prefs.pins)?list(prefs.pins):defaults.slice(),
 recent:list(prefs.recent).slice(0,10)
};
let page=0,group=-1,term='',mode='',timer,slow;
function save(){
 try{
  if(bad)throw Error();
  localStorage.setItem(key,JSON.stringify(state));
 }catch{notify('未能保存入口设置，本次更改仅在当前页面有效。')}
}
function notify(msg){
 const node=$('#notice');
 node.textContent=msg;node.hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>node.hidden=true,2400);
}
const dateLabel=()=>new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
const palette={fire:'coral',scale:'blue',bite:'mint',fist:'gold',plate:'mint',berry:'coral',clock:'blue',loop:'purple',cake:'gold',cup:'blue',calendar:'purple',grid:'gold',book:'mint',bell:'coral'};
function badge(a){
 return '<span class="badge '+palette[a.icon]+'">'+icon(a.icon,25)+'</span>';
}
function section(title,action,label){
 return `<div class="section"><h2>${title}</h2><button data-action="${action}">${label}${icon('next',15)}</button></div>`;
}
function tool(a){
 return `<button class="tool" data-open="${a.id}">${badge(a)}<b>${a.name}</b></button>`;
}
function home(){
 const a=get(state.plan);
 const marks=['plate','scale','calendar','bite'];
 const time=dateLabel().replace('星期','　星期');
 return `<header class="title"><div><div class="date">${icon('sun',16)}<span id="today">${time}</span></div>
 <h1>饮食打卡工作台</h1></div><button class="circle" data-action="search" aria-label="查找应用">${icon('search')}</button></header>
 <div class="dashboard"><div>
 <section aria-label="今日汇总" id="overview">${Today.overview()}</section>
 <article class="hero">
 <img src="./bowl.svg" alt="">
 <div class="intro"><button data-action="pick" class="change">当前计划 <span>${icon('swap',14)} 更换</span></button>
 <h2>${a.name}</h2><p>${a.desc}</p></div>
 <button class="go" data-open="${a.id}">进入打卡 ${icon('arrow',18)}</button></article>
 ${section('常用工具','manage','管理')}
 <div class="tiles">${state.pins.slice(0,4).map(id=>tool(get(id))).join('')}${state.pins.length<4?'<button class="tool" data-action="manage"><span class="badge add">＋</span>添加</button>':''}</div>
 </div><div>
 ${section('按需查找','library','全部 '+apps.length+' 款')}
 <div class="categories">${groups.map((label,i)=>`<button data-group="${i}" class="category c${i}">
 <span>${icon(marks[i],24)}</span><div><b>${label}</b><small>${apps.filter(a=>a.group===i).length} 款应用</small></div>${icon('next',15)}</button>`).join('')}</div>
 ${state.recent.length?section('最近打开','recent','查看全部')+'<div class="recents">'+state.recent.slice(0,4).map(id=>`<button data-open="${id}">${icon(get(id).icon,17)}${get(id).name}</button>`).join('')+'</div>':''}
 </div></div>`;
}
function searchBar(id){
 return `<label class="search">${icon('search',20)}<input type="search" autocomplete="off" id="${id}" placeholder="搜索名称或功能，如体重、三餐" aria-label="搜索应用"></label>`;
}
function match(a,text){
 return text.trim().toLowerCase().split(/\s+/).every(q=>[a.name,a.desc,a.keywords,groups[a.group],a.id].join(' ').toLowerCase().includes(q));
}
function rows(arr,variant='open'){
 return arr.map(a=>{
  const pin=state.pins.includes(a.id);
  const selected=state.plan===a.id;
  const pick=variant==='pick';
  return `<div class="row"><button class="launch" data-${pick?'choose':'open'}="${a.id}">
  ${badge(a)}<span><b>${a.name}</b><small>${a.desc}</small></span>
  ${pick?(selected?icon('check'):icon('next',16)):''}</button>
  ${pick?'':`<button class="favorite" data-pin="${a.id}" aria-pressed="${pin}" aria-label="${pin?'取消收藏':'收藏'}${a.name}">${icon('star',21)}</button>`}</div>`;
 }).join('')||'<p class="empty">没有匹配的应用，试试其他关键词。</p>';
}
function library(){
 return `<header class="title"><h1>应用库</h1><small>共 ${apps.length} 款</small></header>
 <div class="filters">${searchBar('query')}<div class="chips">${['全部',...groups].map((label,i)=>`<button aria-pressed="${group===i-1}" data-filter="${i-1}">${label}</button>`).join('')}</div></div>
 <div id="results"></div>`;
}
function results(){
 const found=apps.filter(a=>(group===-1||group===a.group)&&match(a,term));
 $('#results').innerHTML=found.length?groups.map((name,i)=>{
  const arr=found.filter(a=>a.group===i);
  return arr.length?`<h2 class="label">${name} <small>${arr.length}</small></h2><div class="list">${rows(arr)}</div>`:'';
 }).join(''):'<p class="empty">没有找到应用</p><button data-action="library" class="wide">重置搜索和分类</button>';
}
function mine(){
 return `<header class="title"><h1>我的</h1><small>仅保存在本机</small></header>
 <div class="list mine"><button data-action="pick">当前计划 <span>${get(state.plan).name} ${icon('next',17)}</span></button>
 <button data-action="manage">常用工具 <span>已收藏 ${state.pins.length} 款 ${icon('next',17)}</span></button>
 <button data-action="recent">最近打开 <span>${state.recent.length} 款 ${icon('next',17)}</span></button></div>
 <h2 class="label">使用说明</h2>
 <div class="list mine"><details open><summary>添加到 iPhone 主屏幕</summary><p>在 Safari 中打开工作台，点分享，选择「添加到主屏幕」，再点「添加」。从微信打开时，请先转到 Safari。</p></details>
 <details><summary>怎样调整首页？</summary><p>点「更换」选择当前计划。应用库里的星标用来收藏，前四个显示在首页。在「管理」中点上移箭头，可调整顺序。</p></details>
 <details><summary>汇总怎么计算？</summary><p>按手机本地日期读取。晨重优先用晚秤，公斤换算成斤。热量优先轻记热量，按餐次合计，全天总量不与分餐重复相加。可在「查看明细」调整。轻盈生活与部分独立应用共用记录，只计一次。仅有计时、轮次、计划或预测时不会推算打卡数据。</p></details>
 <details><summary>以前的记录在哪里？</summary><p>每款应用仍在原网址独立保存数据。工作台在本机读取同一浏览环境内的今日记录。原记录保留在各应用中，不自动迁移。主屏幕、Safari 和旧图标可能使用不同的本机存储。看不到旧记录时，请先从原入口查看，保留旧图标和网站数据。</p></details>
 <details><summary>联网与隐私</summary><p>工作台仅在本机保存所选计划、收藏、最近打开的应用和今天的来源选择与补记。汇总结果不会上传。最近打开不代表已打卡。离线可查看已缓存的工作台，打开各应用时建议联网。</p></details></div>
 <p class="foot">各餐单仅供记录和查阅。请按自身情况选择，无需同时执行多个计划。</p>`;
}
function render(){
 main.innerHTML=[home,library,mine][page]();
 $('nav').innerHTML=['工作台','应用库','我的'].map((name,i)=>`<button data-page="${i}" ${page===i?'aria-current="page"':''}>${icon(['home','grid','user'][i],23)}${name}</button>`).join('');
 if(page===1){$('#query').value=term;results()}
}
function go(n,category=-1){
 page=n;group=category;term='';render();window.scrollTo(0,0);
}
function sheet(type){
 mode=type;
 const pick=type==='pick',manage=type==='manage';
 const title=pick?'更换当前计划':manage?'管理常用工具':'最近打开';
 $('#sheet').innerHTML=`<div class="sheetHead"><header><h2>${title}</h2><button data-action="dismiss" aria-label="关闭">${icon('x')}</button></header>
 ${pick?searchBar('chooseQuery'):manage?'<p>前四个显示在首页。点 ↑ 上移，点星标取消收藏。</p>':'<p>显示最近打开的 10 款应用，打开不代表已打卡。</p>'}</div><div id="choices"></div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 if(pick)$('#choices').innerHTML=rows([...apps].sort((a,b)=>(b.id===state.plan)-(a.id===state.plan)),'pick');
 else if(manage)manageRows();
 else $('#choices').innerHTML=state.recent.length?rows(state.recent.map(get))+'<button class="wide" data-action="clear">清空最近打开</button>':'<p class="empty">从工作台打开应用后，会显示在这里。</p>';
}
function manageRows(){
 $('#choices').innerHTML=state.pins.map((id,i)=>`<div class="row pinned">${badge(get(id))}<b>${get(id).name}</b>
 <button data-up="${id}" aria-label="上移${get(id).name}" ${i?'':'disabled'}>↑</button>
 <button class="favorite" data-pin="${id}" aria-pressed="true" aria-label="取消收藏${get(id).name}">${icon('star')}</button></div>`).join('')+'<button class="wide" data-action="library">去应用库添加常用工具 ＋</button>';
}
function updatePins(){
 save();
 if(page===1)results();else render();
 if(modal.open){
  if(mode==='manage')manageRows();
  else if(mode==='recent')sheet('recent');
 }
}
function openApp(id){
 const app=get(id);
 if(!app)return;
 if(modal.open)modal.close();
 viewer.hidden=false;
 $('#viewer b').textContent=app.name;
 $('#outside').href=app.url;
 const frame=document.createElement('iframe');
 frame.title=app.name;
 frame.src=app.url;
 const box=$('#frame');
 box.innerHTML='<div class="opening">正在打开应用…</div>';
 const fallback=()=>{
  frame.hidden=true;
  box.querySelector('.opening').innerHTML='<p>暂时无法加载，请检查网络。</p><button class="wide" data-open="'+app.id+'">重新打开</button><p>也可以点右上角「单独打开」。</p>';
 };
 clearTimeout(slow);
 slow=setTimeout(fallback,15000);
 frame.onload=()=>{
  if(!frame.isConnected)return;
  clearTimeout(slow);
  try{if(!frame.contentDocument?.body?.children.length&&location.hostname==='zjie1979.github.io')return fallback()}catch{return fallback()}
  frame.hidden=false;
  box.querySelector('.opening').hidden=true;
  state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,10);
  save();
 };
 box.append(frame);
 $('#back').focus();
}
function closeApp(){
 clearTimeout(slow);
 $('#frame').replaceChildren();
 viewer.hidden=true;
 const y=window.scrollY;
 render();window.scrollTo(0,y);
}
const actions={
 details(){Today.show()},automatic:Today.automatic,
 search(){go(1);$('#query').focus()},
 manage(){sheet('manage')},pick(){sheet('pick')},recent(){sheet('recent')},
 library(){modal.close();go(1)},dismiss(){modal.close()},close:closeApp,
 clear(){if(confirm('只清空工作台的最近打开列表？各应用的打卡记录会保留。')){state.recent=[];save();modal.close();render()}}
};
modal.addEventListener('close',()=>{if(!modal.open)$('#sheet').replaceChildren()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.summaryMeal!==undefined)Today.show(+d.summaryMeal);
 if(d.action)actions[d.action]();
 if(d.page!==undefined)go(+d.page);
 if(d.group!==undefined)go(1,+d.group);
 if(d.filter!==undefined){
  group=+d.filter;
  document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  results();window.scrollTo(0,0);
 }
 if(d.open)openApp(d.open);
 if(d.choose){state.plan=d.choose;save();modal.close();go(0)}
 if(d.pin){
  const i=state.pins.indexOf(d.pin);
  if(i>=0)state.pins.splice(i,1);else state.pins.push(d.pin);
  updatePins();
  if(!modal.open)notify(i>=0?'已取消收藏':state.pins.length>4?'已收藏，可在「管理」中移到首页':'已添加到首页');
 }
 if(d.up){
  const i=state.pins.indexOf(d.up);
  if(i>0){state.pins.splice(i-1,0,...state.pins.splice(i,1));updatePins()}
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){term=e.target.value;results();window.scrollTo(0,0)}
 if(e.target.id==='chooseQuery')$('#choices').innerHTML=rows(apps.filter(a=>match(a,e.target.value)),'pick');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!viewer.hidden)closeApp()});
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>e.preventDefault(),{passive:false});
function updateDate(){Today.refresh();if($('#today'))$('#today').textContent=dateLabel().replace('星期','　星期')}
document.addEventListener('visibilitychange',updateDate);
setInterval(updateDate,30000);
Today.bind();
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notify('当前仅支持联网使用'));
