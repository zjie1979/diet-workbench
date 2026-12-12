'use strict';
// Adapters read only known application keys. Never write to another app's storage.
const Today = (() => {
 const meals=['早餐','午餐','晚餐','加餐','未分餐','全天'];
 const en=['breakfast','lunch','dinner','snack'];
 const slots=new Map();
 // In the menu apps the saved checkboxes are indexes, including non-meal steps.
 const layouts={
 "-L-D": [
  "mashu-carb-backload"
 ],
 "--D-": [
  "festival-reset-1",
  "evening-appetite-liquid"
 ],
 "BLD": [
  "festival-reset-2",
  "festival-reset-3",
  "bigmeal-oil",
  "basic-home",
  "morning-liquid",
  "takeout-light-bowl",
  "yb-simple-a",
  "yb-simple-b",
  "seven-day-7-subway",
  "mid-small-1",
  "mid-small-5b",
  "weekend-friday",
  "xhs-sanfu-1",
  "xhs-sanfu-3",
  "xhs-sanfu-4",
  "xhs-beauty-1",
  "xhs-city-1",
  "xhs-city-2",
  "xhs-city-3",
  "xhs-city-4",
  "xhs-city-5",
  "xhs-may-reset-3",
  "xhs-bigmeal-1",
  "xhs-bigmeal-2",
  "xhs-bigmeal-4",
  "xhs-yuanji-1",
  "xhs-yuanji-3",
  "xhs-goldenweek-3"
 ],
 "---D": [
  "white-liquid-stable"
 ],
 "----D": [
  "three-cup-liquid-chicken"
 ],
 "--D": [
  "three-cup-liquid-beef",
  "three-cup-liquid-home"
 ],
 "BLD-": [
  "bigmeal-salt",
  "bigmeal-carb",
  "korean-light",
  "reset-v3-fast",
  "day-3",
  "day-4",
  "day-5",
  "mid-small-7",
  "xhs-sanfu-2",
  "xhs-beauty-2",
  "xhs-beauty-3"
 ],
 "BL-D": [
  "basic-no-fire"
 ],
 "B--D": [
  "bento-mantou",
  "bento-toast"
 ],
 "----D-": [
  "reset-original"
 ],
 "--L-D-": [
  "reset-flex"
 ],
 "---D--": [
  "reset-light"
 ],
 "BL-D-": [
  "reset-v3-two-day",
  "day-2"
 ],
 "B-LD-": [
  "day-1"
 ],
 "BL-": [
  "mid-small-5a"
 ],
 "-D": [
  "weekend-sunday"
 ],
 "BD": [
  "xhs-yuanji-5",
  "xhs-goldenweek-7"
 ],
 "BL": [
  "xhs-goldenweek-4",
  "xhs-goldenweek-5"
 ]
};
 for(const [layout,ids] of Object.entries(layouts))for(const id of ids)slots.set(id,layout);
 const local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const offset=(date,start)=>Math.round((Date.parse(date)-Date.parse(start))/86400000);
 const array=x=>Array.isArray(x)?x:[];
 const number=x=>{
  if(typeof x==='string')x=x.trim().replace(/[，．。,]/g,'.');
  if(typeof x==='string'&&/^(?:\d+\.?\d*|\.\d+)$/.test(x))x=Number(x);
  return Number.isFinite(x)&&x>=0?x:null;
 };
 const round=x=>Math.round(x*10)/10;
 const fmt=x=>String(Math.round(x*100)/100);
 const preferenceKey='diet-workbench.today.v1';
 function collect(storage,now=new Date()){
  const date=local(now),weights=[],buckets=[],warnings=[],unknown=new Set();
  const activity=[];
  const note=text=>activity.push({source,text});
  const records=[new Map(),new Map(),new Map()];
  let prefs={},source='';
  function read(id,key,fn){
   source=id;
   try{
    const raw=storage.getItem(key);
    if(raw!==null){
     const x=JSON.parse(raw);
     if(!x||typeof x!=='object')throw Error();
     fn(x,x.days?.[date]||{});
    }
   }catch{warnings.push(id)}
  }
  read('diet-workbench',preferenceKey,x=>{
   if(x.date===date)prefs={weight:x.weight,manual:array(x.manual),include:x.include||{}};
  });
  function weight(value,factor=1,label='体重'){
   const n=number(value);
   if(n>0&&n*factor<=2000)weights.push({source,value:n*factor,label});
  }
  const slot=key=>en.includes(key)?en.indexOf(key):meals.includes(key)?meals.indexOf(key):4;
  function mark(i,level=3){
   if(records[i])records[i].set(source,Math.max(level,records[i].get(source)||0));
  }
  function checks(m){en.forEach((k,i)=>{if(m?.[k]===true)mark(i)})}
  function calories(kcal,i=4){
   const n=number(kcal);
   if(n===null){unknown.add(source);return}
   const id=source+'#'+i;
   let row=buckets.find(b=>b.id===id);
   if(!row){row={source,id,i,value:0};buckets.push(row)}
   row.value+=n;
  }
  function entry(key,value,level=2){
   const i=slot(key);
   mark(i,level);calories(value,i);
  }
  const onDate=xs=>array(xs).filter(v=>v?.date===date);
  // Prefer a measured morning reading. Plans, target values and forecasts are excluded.
  read('night-weight-planner','night-weight-planner.v1',(x,d)=>weight(d.inputs?.morning,x.unit==='kg'?2:1,'晨重'));
  read('meal-plan-weight-checkin','meal-plan-weight-checkin.v1',x=>{
   const d=x.records?.[date];
   weight(d?.weightKg,2,'晨重');checks(d?.meals);
  });
  read('weight-dinner-guide','weightDinnerGuide.v2.jin.records',x=>weight(onDate(x)[0]?.morning,1,'晨重'));
  read('diet-weight-tracker','diet-weight-tracker-v1',x=>{
   const w=onDate(x.weightLogs)[0];
   if(number(w?.morning)>0)weight(w.morning,1,'晨重');
   else if(number(w?.evening)>0)weight(w.evening,1,'晚重');
   for(const r of onDate(x.records))mark(slot(r.meal),2);
   for(const r of onDate(x.plans))if(r.completed===true)mark(slot(r.meal));
  });
  // Priority within each meal follows the order of these adapters.
  read('calorie-weight-diary','calorieWeight.v1',(x,d)=>{
   weight(d.weight);
   for(const f of array(d.foods))entry(f.meal,f.kcal);
  });
  read('calorie-deficit-tracker','calorie-deficit-tracker.v1',x=>{
   const w=x.weightHistory?.[date];
   weight(w?.weightJin??w);
   const total=x.dailyTotals?.[date];
   if(number(total)!==null)calories(total,5);
   else for(const f of array(x.records?.[date]))calories(f.kcal);
  });
  read('weekly-carb-cycle','weekly-carb-cycle.v1',x=>{
   const d=x.logs?.[date];weight(d?.weight,2);
   if(number(d?.calories)!==null)calories(d.calories,5);
  });
  read('three-day-meal-checkin','threeDayMealCheckin.v1',x=>{
   const d=array(x.cycles).map(c=>c.days?.[offset(date,c.startDate)]).reverse()
    .find(v=>v&&(number(v.weight)>0||v.meals?.length||array(v.waterChecks).some(Boolean)||array(v.checks).some(Boolean)));
   if(!d)return;
   weight(d.weight,2);
   const water=array(d.waterChecks).filter(Boolean).length;
   if(water)note('自制水 '+water+' 杯');
   for(const f of array(d.meals))entry(f.slot,f.kcal);
  });
  read('small-bite-slow-eating','smallBiteSlow.v1',x=>{
   for(const r of onDate(x.records))if(r.portionEaten!==0)entry(r.mealType,r.actualCalories,3);
  });
  read('balanced-dessert-meal','balancedDessertMeal.logs.v1',x=>{
   for(const row of onDate(x))for(const f of array(row.items))if(f.checked!==false)entry(row.slot,f.kcal);
  });
  read('small-base-15-day-checkin','smallBase15.original.v1',x=>{
   const i=offset(date,x.startDate);
   if(!(i>=0&&i<15))return;
   weight(x.weights?.[i]?.kg,2);
   const d=x.days?.[i],c=d?.choices||{};
   const values=[72+({plain:0,soy:83,milk:153}[c.drink]??0),450,
    {banana:71,egg:72,corn:96,mantou:268}[c.dinner]??71,209+({chocolate:60,egg:72}[c.snackExtra]??0)];
   en.forEach((k,j)=>{if(d?.checks?.[k]===true)entry(k,values[j],3)});
  });
  read('fist-diet-checkin','fistDietCheckin.v1',(x,d)=>{
   for(const f of array(d.entries))if(number(f.fists)>0)entry(f.meal,number(f.kcal)||round(f.fists*150));
  });
  read('steady-cycle-checkin','steadyCycleCheckin.v1',(x,d)=>{
   if(d.checked)note('已完成当天打卡');
   if(array(d.ruleChecks).includes('breakfast'))mark(0);
   for(const f of array(d.foods))calories(f.kcal);
  });
  read('eight-fist-diet-checkin','eightFistDietCheckin.v1',(x,d)=>{
   const factors={low:75,protein:160,carb:180,snack:150,fruit:80};
   for(const f of array(d.entries))if(number(f.fists)>0)calories(round(f.fists*factors[f.category]));
  });
  read('shake-moments','shakeMoments.v1',(x,d)=>{
   const p=d.plan,n=Object.keys(d.checks||{}).length;
   if(n)note('已喝 '+n+' 杯');
   if(n)calories(number(p?.kcal)>0&&number(p.count)>0?Math.round(p.kcal*n/p.count):null);
  });
  read('weekly-511-cycle','weekly511.original.v2',x=>{
   const i=(now.getDay()+6)%7,start=new Date(now);
   start.setDate(start.getDate()-i);
   const n=array(x.weeks?.[local(start)]?.days?.[i]).filter(Boolean).length;
   if(n)note('已勾选 '+n+' 项');
   for(const w of Object.values(x.weeks||{}))if(w?.weight?.date===date)weight(w.weight.kg,2);
  });
  read('bite-counter','koukouji.bites.v1',(x,d)=>{
   en.forEach((key,i)=>{const row=d[key];if(number(row?.count)>0)mark(i,row.finished?3:1)});
  });
  read('carb-cycle','carbCycle',x=>{
   for(let i=0;i<3;i++)if(x.checks?.[date+'_'+i]===true)mark(i);
  });
  read('meal-loop-checkin','meal-loop-checkin.v1',x=>{
   for(const row of onDate([x.current,...Object.values(x.records||{})]))checks(row.meals);
  });
  for(const [id,key] of [
   ['strawberry-binge-reset','strawberryBingeReset.v1'],['strawberry-daily-diet-loop','strawberryDailyDietCheckin.v1'],
   ['mashu-diet-loop','mashuDogDailyCheckin.v1'],['yizhibai-diet-loop','yizhibaiDailyCheckin.v1']
  ])read(id,key,x=>{
   for(const [plan,indexes] of Object.entries(x.checked?.[date]||{})){
    const layout=slots.get(plan);
    for(const n of array(indexes))if(Number.isInteger(n)&&layout)mark('BLD'.indexOf(layout[n]));
   }
  });
  // This original app uses a UTC day key, so only use its unambiguous local-day entries.
  if(now.toISOString().slice(0,10)===date)read('mashu-meal-plan','mashu_meal_'+date,x=>{
   [['r21','r31'],['d2','r22','r32'],['d3','r13','r23','r33']].forEach((keys,i)=>{
    if(keys.some(k=>x[k]===1))mark(i);
   });
  });
  read('night-weight-planner/250g-10day','dinner-250-ten-day.v1',x=>{
   weight(onDate(x.history)[0]?.startWeight,1,'晨重');
  });
  read('three-meal-light','three-meal-light-v1',x=>{
   const n=array(x.loop?.events).filter(e=>e?.completedAt&&local(new Date(e.completedAt))===date).length;
   if(n)note('今日完成 '+n+' 轮');
  });
  read('craving-relief-tracker','craving-relief-tracker.v1',x=>{
   const n=onDate(x.events).length;
   if(n)note('已记 '+n+' 次');
  });
  read('daily-anti-snack-reminders','dailyAntiSnackReminders.v1',(x,d)=>{
   const n=array(d.done).length;
   if(n)note('已勾选 '+n+' 项');
  });
  read('daily-six-foods','dailySix.v1',(x,d)=>{
   const n=new Set(array(d.entries).map(e=>e.foodId).filter(Boolean)).size;
   if(n)note('已记 '+n+' 样');
  });
  read('light-fasting-timer','lightFastingTimer.v1',x=>{
   const n=array(x.sessions).filter(s=>s?.endedAt&&local(new Date(s.endedAt))===date).length;
   if(n)note('已结束 '+n+' 次计时');
  });
  source='diet-workbench';
  for(const i of array(prefs.manual))if([0,1,2].includes(i))mark(i);
  weights.sort((a,b)=>Number(a.label==='晚重')-Number(b.label==='晚重'));
  const chosen=weights.find(w=>w.source===prefs.weight)||weights[0];
  const intake=combine(buckets,prefs.include||{});
  return {date,prefs,activity,records,weights,chosen,buckets,intake,unknown:[...unknown],warnings};
 }
 // A day total replaces the breakdown. Unassigned items may overlap another app's meal.
 function combine(rows,overrides){
  const primary=rows.find(b=>b.source==='calorie-weight-diary')||rows.find(b=>b.i===5)||rows.find(b=>b.i<4)||rows[0];
  const auto=new Set();
  if(primary){
   const same=rows.filter(b=>b.source===primary.source);
   for(const b of same)auto.add(b.id);
   if(same.every(b=>b.i<4)){
    for(let i=0;i<4;i++){
     const first=rows.find(b=>b.i===i);
     if(first)auto.add(first.id);
    }
   }
  }
  for(const row of rows){
   row.selected=typeof overrides[row.id]==='boolean'?overrides[row.id]:auto.has(row.id);
  }
  const totalRow=rows.find(b=>b.i===5&&b.selected&&overrides[b.id]===true);
  if(totalRow){for(const b of rows)b.selected=b===totalRow}
  else if(rows.some(b=>b.selected&&b.i!==5)){for(const b of rows)if(b.i===5)b.selected=false}
  const included=rows.filter(b=>b.selected);
  return included.length?round(included.reduce((sum,b)=>sum+b.value,0)):null;
 }
 const names=id=>id==='diet-workbench'?'工作台':get(id)?.name||'原应用';
 const states=['未记录','进行中','已记录','已打卡'];
 const level=r=>Math.max(0,...r.values());
 const openButton=(id,title)=>`<button data-open="${id}">${title} ${icon('next',15)}</button>`;
 function readToday(){
  try{return collect(window.localStorage)}
  catch{
   const x=collect({getItem:()=>null});
   x.warnings.push('diet-workbench');
   return x;
  }
 }
 function overview(x=readToday()){
  const w=x.chosen;
  const chosen=x.buckets.filter(b=>b.selected);
  const count=new Set(chosen.map(b=>b.source)).size;
  const excluded=x.buckets.length-chosen.length;
  const calorieLabel=excluded?'另有 '+excluded+' 项未合计':x.unknown.length?'有热量待填':count>1?count+' 款应用合计':count?names(chosen[0].source):'暂无热量记录';
  const weightLabel=w?names(w.source)+(w.label==='体重'?'':' · '+w.label):'暂无称重记录';
  return `<div class="sumTitle"><h2>今日汇总</h2><button data-action="details">${x.warnings.length?'读取异常 · ':''}查看明细 ${icon('next',15)}</button></div>
   <div class="metrics">
    <button data-action="details" aria-label="查看体重来源"><span>${icon('scale',17)} 今日体重</span><strong>${w?fmt(w.value):'—'} <em>斤</em></strong><small>${weightLabel}</small></button>
    <button data-action="details" aria-label="查看热量明细"><span>${icon('fire',17)} 已记摄入</span><strong>${x.intake===null?'—':x.intake} <em>大卡</em></strong><small class="${excluded||x.unknown.length?'review':''}">${calorieLabel}</small></button>
   </div>
   <div class="mealStatus">${x.records.map((r,i)=>{
    const n=level(r);
    return `<button class="level${n}" data-summary-meal="${i}"><b>${meals[i]}</b><span>${n===3?icon('check',13):''}${states[n]}</span></button>`;
   }).join('')}</div>`;
 }
 function detail(x){
  const custom=x.prefs.weight||Object.keys(x.prefs.include||{}).length;
  const daily=x.buckets.some(r=>r.i===5);
  return `<div class="sheetHead"><header><h2>今日汇总 · ${x.date.slice(5).replace('-',' / ')}</h2><button data-action="dismiss" aria-label="关闭">${icon('x')}</button></header></div>
  <div class="report">
   ${x.warnings.length?`<p class="review">${x.warnings.map(names).join('、')}的记录暂时无法读取，请保留原数据。</p>`:''}
   <header><h3>体重来源</h3>${openButton('night-weight-planner','记体重')}</header>
   ${x.weights.map((w,i)=>`<label><input type="radio" name="reading" data-weight="${i}" ${w===x.chosen?'checked':''}><span>${names(w.source)} · ${w.label}</span><b>${fmt(w.value)} 斤</b></label>`).join('')||'<p>今天暂无实测体重。优先显示「晚秤」晨重，不计目标或预测值。</p>'}
   <header><h3>摄入合计　${x.intake??'—'} 大卡</h3>${openButton('calorie-weight-diary','记热量')}</header>
   ${x.buckets.length?`<p>勾选的项目计入今日合计。同一餐默认优先「轻记热量」，如有不同食物可多选。未分餐的记录可能重复，请核对后再勾选。${daily?'全天总量与分项只能选一种。':''}</p>`:''}
   ${x.buckets.map((b,i)=>`<label><input type="checkbox" data-energy="${i}" ${b.selected?'checked':''}><span>${meals[b.i]} · ${names(b.source)}</span><b>${round(b.value)} 大卡</b></label>`).join('')||'<p>暂无可合计的热量。加餐和饮品也可记录，未填写的热量不按零计算。</p>'}
   ${x.unknown.length?`<p class="review">${x.unknown.map(names).join('、')}有未填热量的记录，合计仅含已知部分。</p>`:''}
   ${custom?'<button class="auto" data-action="automatic">恢复自动选择来源</button>':''}
   <header><h3>三餐打卡</h3>${openButton(state.plan,'当前计划')}</header>
   ${x.records.map((r,i)=>`<div class="mealRow" id="summaryMeal${i}">
    <b>${meals[i]}</b><div>${Array.from(r,([id,v])=>`<span>${names(id)} · ${states[v]}</span>`).join('')||'<span>未记录</span>'}</div>
    ${r.has('diet-workbench')||level(r)<3?`<button data-manual="${i}">${r.has('diet-workbench')?'撤销补记':'补打卡'}</button>`:icon('check',20)}</div>`).join('')}
   <p>有食物记录和完成打卡分开显示。没有标明日期或餐次的记录不会自动推算成三餐。补打卡只改变工作台当天的餐次状态，不增加热量。</p>
   ${x.activity.length?'<h3>其他打卡</h3>'+x.activity.map(a=>`<button class="otherLog" data-open="${a.source}"><b>${names(a.source)}</b><span>${a.text}</span>${icon('next',16)}</button>`).join(''):''}
   <p>热量包含原应用估算值。来源选择仅今天有效，修改不会写回原应用。</p>
  </div>`;
 }
 let snapshot;
 function show(focus){
  mode='summary';
  snapshot=readToday();
  $('#sheet').innerHTML=detail(snapshot);
  if(!modal.open)modal.showModal();
  modal.scrollTop=Number.isInteger(focus)?modal.scrollHeight:0;
 }
 function refresh(){
  const target=$('#overview');
  if(!target&&!modal.open)return;
  const x=readToday();
  if(target)target.innerHTML=overview(x);
  if(modal.open&&mode==='summary'){
   const y=modal.scrollTop;
   snapshot=x;
   $('#sheet').innerHTML=detail(x);
   modal.scrollTop=y;
  }
 }
 function setPreference(edit){
  if(!snapshot||snapshot.date!==local(new Date())){refresh();return}
  const p=snapshot.prefs;
  edit(p,snapshot);
  try{
   localStorage.setItem(preferenceKey,JSON.stringify({date:snapshot.date,...p}));
  }catch{
   refresh();window.alert('无法保存本次选择，请检查本机存储。');return;
  }
  refresh();
 }
 function bind(){
  $('#sheet').addEventListener('change',e=>{
   const t=e.target;
   if(t.dataset.weight!==undefined)setPreference((p,x)=>p.weight=x.weights[+t.dataset.weight].source);
   if(t.dataset.energy!==undefined)setPreference((p,x)=>{
    const item=x.buckets[+t.dataset.energy];
    p.include={...p.include,[item.id]:t.checked};
    if(!t.checked&&item.i===5)for(const b of x.buckets)if(b.i!==5)delete p.include[b.id];
    if(t.checked)for(const b of x.buckets){
     if(item!==b&&(item.i===5||b.i===5))p.include[b.id]=false;
    }
   });
  });
  $('#sheet').addEventListener('click',e=>{
   const b=e.target.closest('[data-manual]');
   if(!b)return;
   const i=+b.dataset.manual;
   setPreference(p=>{
    const set=new Set(p.manual);
    if(set.has(i))set.delete(i);else set.add(i);
    p.manual=[...set];
   });
  });
  let queued;
  function schedule(){
   if(!viewer.hidden||document.hidden)return;
   clearTimeout(queued);queued=setTimeout(refresh,100);
  }
  window.addEventListener('pageshow',schedule);
  window.addEventListener('focus',schedule);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('storage',schedule);
 }
 function automatic(){setPreference(p=>{delete p.weight;delete p.include})}
 return {collect,overview,show,refresh,bind,automatic};
})();
