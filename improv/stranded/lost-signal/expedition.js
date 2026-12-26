'use strict';
/* V11 display and gameplay enhancements. Old checkpoints retain their clock and consumed items. */
const DURABLE=new Set(['radio','light','tool','binoculars','mirror','notebook']);
const OBJECTIVES={
 landing:'Mission · Find the missing crew',injury:'Objective · Get the injured researcher to safety',
 signal:'Objective · Contact the rescue boat',crossing:'Objective · Get the crew and equipment across',
 station:'Objective · Restore the beacon or secure the crew',cargo:'Objective · Move all three loads in two trips',
 negotiation:'Objective · Win the fishing crew’s help',lookout:'Objective · Find a landing with enough clearance',
 storm:'Objective · Protect your most important resource',finale:'Objective · Put your rescue plan into action'
};
const PLACES=[
 ['landing','Beach',16,78,'The flare burns near the beach. Your search starts here.'],
 ['injury','Jetty',25,58,'Jamie found a researcher by the ruined jetty.'],
 ['signal','Radio hut',33,29,'The hut contains the emergency radio and scraps of its instructions.'],
 ['crossing','Washout',49,59,'The flooded gully separates the beach from the station.'],
 ['station','Beacon',67,27,'The station is the island’s main beacon and shelter.'],
 ['cargo','Cargo lift',70,49,'A lift moves supplies up to the station.'],
 ['negotiation','Fishing boat',87,64,'The fishing crew can make one spare trip.'],
 ['lookout','Lookout',74,73,'The lookout overlooks the north and south coves.'],
 ['storm','Shelter',55,41,'The stone shelter protects the crew from the coming storm.'],
 ['finale','Rescue point',91,87,'The last crossing depends on the resources you secure.']
];
function travelCost(k){
 if(state.rules!==11)return 0;
 if(state.mode==='easy')return k==='storm'?1:0;
 if(k==='landing'||k==='crossing'||k==='lookout'||k==='storm'||k==='negotiation')return 1;
 return 0;
}
function afterChapter(k){
 const n=travelCost(k);
 if(n){cost(n);state.history.push('Travel: '+n+' time block passed as the storm moved closer.');state.notice+=' Travel used '+n+' time block as the storm moved closer.';}
 if(state.rules!==11)return;
 if(k==='landing'&&state.log&&!state.pack.includes('water')){
  state.pack.push('water');const surprise='Discovery! Koda sniffed out a sealed bottle of water in the boathouse.';
  state.history.push(surprise);state.notice+=' '+surprise;
 }
 if(k==='injury'&&state.trust){state.signalCard=true;const surprise='The researcher gives Jade a spare signal code card.';state.history.push(surprise);state.notice+=' '+surprise;}
}
function upgradeScene(s){
 if(!s)return s;
 const k=state.scene, v=variants[state.variant], revised=state.rules===11;
 const tasks={
 landing:'Decide whether to follow the flare, investigate the boathouse for clues, or ask the boat for help. Each route has a trade-off.',
 injury:'Choose how to help the researcher. A kit or Doctor can get them mobile quickly. If you leave them in shelter, arrange a later pickup.',
 signal:'Open the evidence cards to learn which settings the boat can receive. Select a channel on the radio, compare its three settings, then transmit. A wrong transmission costs time; Jade can retry using backup power.',
 crossing:'Study the crossing and choose a route. Compare the time and equipment each plan requires. A rope left at the crossing cannot be taken with you.',
 station:'Choose a repair or shelter plan. For a repair, use the fictional beacon diagram to restore its three modules in the correct order.',
 cargo:'Assign each cargo item to trip A or B. Keep both loads within the lift limit. The archive and battery cannot travel together. Submit your loading plan.',
 negotiation:'Decide what to offer the fishing crew in return for another pickup. Consider whether you have the warning and whether the injured researcher still needs collecting.',
 lookout:'Inspect the two coves and the tide report. Choose a route with enough water beneath the boat, or use a navigation assist to confirm the landing.',
 storm:'Choose what matters most right now: keeping the crew safe, saving energy, preserving the warning or restoring contact. Your remaining resources will determine what the rescue boat can do.',
 finale:'Check the available rescue plans against your remaining time and supplies. Choose the plan that gets the crew out safely. You can always wait for another rescue window.'
 };s.task=tasks[k]||s.task;
 if(k==='signal'&&revised){
  const target=[['short','blue','harbor'],['long','amber','offshore'],['short','blue','offshore']][state.variant];
  const [pulse,light,band]=target;
  if(state.mode==='standard')s.clues=[['Jade’s receiver note',pulse==='short'?'A one-beat flash gets through.':'Three beats get through; the one-beat flash is too short.'],['Research log','The lamp must be '+light+'.'],['Boat message',band==='harbor'?'The boat is monitoring the sheltered harbor frequency.':'The boat is outside the harbor: use the offshore frequency.']];
  if(state.mode==='expert')s.clues=[['Station code card','A = 1 beat, B = 3 beats; triangle = amber, circle = blue.'],['Damaged receiver strip',(pulse==='short'?'A':'B')+' / '+(light==='amber'?'triangle':'circle')+' / '+(band==='harbor'?'H':'O')],['Boat frequency label','H = harbor (near shore); O = offshore (open water).']];
  if(state.signalCard)s.clues.push(['Researcher’s spare card','The indicator is '+light+'; check the pulse and band on the other cards.']);
  if(ready('comedian')){
   s.options.forEach(o=>{if(o.desc.startsWith('Static.')){o.desc='Static! Your Comedian improvised a memorable retry cue; the backup channel connected without delay.';o.effect=()=>{use('comedian');state.contact=true};}});
   s.task+=' Your Comedian can save one failed transmission from costing time.';
  }

 }
 if(k==='lookout'){
  const safe=v.safe, other=v.other, hard=state.mode==='expert', easy=state.mode==='easy';
  if(revised){
   const tide=state.variant===1?1:2;
   const depths={[safe]:hard?4:5,[other]:hard?2:1};
   const minimum=hard?5:4;
   s.clues=easy?[['Captain’s instruction','The '+safe+' cove is clear. Avoid the other cove.']]:
     [['Captain’s instruction','The boat needs '+minimum+' depth units including clearance.'],['Tide report','Add '+tide+' depth unit'+(tide===1?'':'s')+' to each chart depth.'],['Survey card','North: '+depths.north+' chart units. South: '+depths.south+' chart units. '+(hard?'Choose the deeper route; the shallower channel narrows at its reef.':'The shallower channel has a reef.')]];
   s.chart={north:depths.north,south:depths.south,tide,minimum,hard,easy};
   s.hint='Add '+tide+' to both chart depths and choose '+safe+'. The other route has a reef.';
  }
  if(revised&&(ready('guide')||ready('scientist'))&&!ready('navigator')&&!has('binoculars')){s.options[2].enabled=true;s.options[2].effect=()=>{if(!use('guide'))use('scientist');state.route=true};}
  if(revised&&s.options[2].enabled)s.options[2].detail=ready('navigator')?'Navigator confirms the safe route; uses their assist.':has('binoculars')?'Check with binoculars. They remain in your pack.':ready('guide')?'Quinn confirms the safe route; uses one assist.':'Taylor validates the tide and chart; uses one assist.';
 }
 if(revised){
  if(k==='landing'&&has('radio'))s.options[2].detail='Use the reusable radio to establish contact. Keep the radio.';
  if(k==='landing'&&!has('radio')&&ready('negotiator')){s.options[2].enabled=true;s.options[2].detail='Use the Negotiator to arrange boat contact before it leaves.';s.options[2].effect=()=>{use('negotiator');state.contact=true;state.boatAlly=true};}
  if(k==='landing'&&has('radio'))s.options[2].desc='The boat crew received your position and promised to listen for updates.';
  if(k==='station'){
   if(has('power'))s.options[0].detail='Drain the power bank charge to power the beacon.';
   if(has('light'))s.options[2].detail='Use the flashlight to find the spare battery. Keep the flashlight.';
   if(has('tool'))s.options[1].detail='Use a specialist or reusable multi-tool; no repair delay.';
  }
  if(k==='storm'&&has('notebook')&&!ready('scientist'))s.options[2].detail='Copy the warning into your reusable notebook without delay.';
  if(k==='signal'&&ready('teacher'))s.teacher=true;
  if(k==='injury'&&ready('doctor'))s.options[0].title='Ask Morgan to help the injured researcher';
  if(k==='crossing'&&ready('guide'))s.options[1].detail='Quinn finds a dry detour; uses one assist, no delay.';
  if(k==='station'&&ready('engineer'))s.options[1].detail='Alex repairs the circuit; uses one assist, no repair delay.';
  if(k==='storm'&&ready('scientist'))s.options[2].detail='Taylor recovers the warning; uses one assist, no extra delay.';
 }
 return s;
}
function choiceDetail(k,i,o){
 if(!o.enabled){
  if(k==='finale'){
   const missing=[];
   if(i===3){if(!state.boatAlly)missing.push('fishing crew support');if(!state.contact)missing.push('boat contact')}
   else {if(timeLeft()===0)missing.push('time');if(state.energy===0)missing.push('crew energy');if(!state.route)missing.push('safe route');if(i===0&&!state.contact)missing.push('boat contact');if(i===1&&!state.beacon)missing.push('working beacon');if(!state.helped&&!(state.boatAlly&&state.contact))missing.push('a separate pickup plan')}
   return 'Unavailable: '+missing.join(', ')+'.';
  }
  return o.detail;
 } // Current prerequisites remain readable.
 const details={
  landing:[null,'Costs 1 time block.',has('radio')?'Use your radio.':null],
  injury:[ready('doctor')?'Use Morgan’s assist.':'Use the first-aid kit.','Costs 1 time block.',null],
  crossing:['Leave the rope at the crossing.',ready('guide')?'Use Quinn’s assist.':'Costs 1 time block.','Costs 2 time blocks.'],
  station:['Use the battery charge.',ready('engineer')||ready('mechanic')?'Use a specialist assist.':'Use the multi-tool.',has('light')?'Use the flashlight.':'Costs 1 time block.',null],
  negotiation:[state.log?null:'Costs 1 time block to retrieve the warning.',null,ready('negotiator')?'Use specialist assist.':'Costs 1 time block.'],
  lookout:[null,null,ready('navigator')?'Use specialist assist.':has('binoculars')?'Use binoculars.':ready('guide')?'Use Quinn’s assist.':'Use Taylor’s assist.'],
  storm:[has('tarp')?'Use rain tarp.':'Costs 1 time block.',has('water')||has('snack')?'Use refreshments.':'Costs 1 energy.',ready('scientist')?'Use Taylor’s assist.':has('notebook')?'Use the notebook.':'Costs 1 time block.',(has('radio')||has('mirror')||ready('comedian')||ready('teacher'))?'Use available signal equipment or a specialist.':'Costs 1 time block.'],
  finale:[null,null,null,null]
 };
 return details[k]?details[k][i]||'':o.detail;
}
function mapModel(){
 const ordered=chapters(), current=state.scene==='end'?ordered.length:ordered.indexOf(state.scene);
 return PLACES.filter(([k])=>ordered.includes(k)).map(([k,name,x,y,info])=>({key:k,name,x,y,info,stage:ordered.indexOf(k)<current?'visited':ordered.indexOf(k)===current?'current':'unknown'}));
}
function renderMap(c,model,readOnly=false){
 const wrap=el('details',null,'map-box');
 const current=model.find(m=>m.stage==='current');wrap.open=false;
 wrap.append(el('summary',current?'Island map · '+current.name:'Island map · Expedition route'));
 let art=el('div',null,'island-map');art.setAttribute('aria-label','Illustrated island map showing discovered and current locations');
 const info=el('p',current?current.info:'All chapters completed.','map-info');info.setAttribute('aria-live','polite');
 model.forEach((m,i)=>{
   if(m.stage==='unknown')return;
   const b=el(readOnly?'span':'button',String(i+1),'map-pin '+m.stage);b.style.left=m.x+'%';b.style.top=m.y+'%';
   b.setAttribute('aria-label',m.name+(m.stage==='current'?' (current location)':' (visited)'));
   if(!readOnly){b.type='button';b.addEventListener('click',()=>{info.textContent=m.name+': '+m.info})}
   art.append(b);
 });
 const route=el('div',null,'route-list');model.forEach((m,i)=>{let n=el(m.stage==='unknown'||readOnly?'span':'button',m.stage==='unknown'?'?':(i+1)+' '+m.name,'route-item '+m.stage);if(m.stage==='unknown')n.setAttribute('aria-label','Unexplored location');else if(!readOnly){n.type='button';n.addEventListener('click',()=>{info.textContent=m.name+': '+m.info});}route.append(n)});
 wrap.append(art,route,info);c.append(wrap);
}
function contributionFor(s){
 const k=state.scene;
 if(k==='landing')return {key:'zuri',pose:'thinking',quote:'Let’s hear a plan from someone we haven’t heard from yet. The first idea doesn’t have to be the final idea.'};
 if(k==='crossing')return {key:'river',pose:'thinking',quote:has('rope')?'We have rope. If we leave it here, the crossing stays marked.':'We can look for a dry detour rather than risk the flooded route.'};
 if(k==='station')return {key:'jade',pose:'thinking',quote:'The horn has a different job. Which parts connect energy to the lamp? Let’s trace the diagram.'};
 if(k==='cargo')return {key:'jordan',pose:'explaining',quote:'I’ll keep track of both loads. Put each item in trip A or trip B, then check totals against the limit.'};
 if(k==='lookout')return {key:'river',pose:'explaining',quote:'Chart depth is the water at the reference tide. Add the tide rise to get today’s depth. Compare it with the boat’s required clearance.'};
 if(k==='finale'&&state.boatAlly)return {key:'kyle',pose:'encouraging',quote:'The fishing crew kept their promise. Their extra boat can change our rescue plan.'};
 return null;
}
function enhancedStatusData(d){
 return {...d,gear:state.pack.map(k=>({name:GEAR[k][0],detail:GEAR[k][1],key:k,spent:state.spent.includes(k),durable:state.rules===11&&DURABLE.has(k)})),specialists:state.team.map(k=>({name:specName(k),detail:SPECIALISTS[k]?.assist||'Original crew specialist',used:state.used.includes(k)})),flags:{people:state.helped&&state.crewSafe,contact:state.contact,route:state.route,log:state.log,beacon:state.beacon,boat:state.boatAlly,shelter:state.shelter,trust:state.trust},phase:state.scene};
}
const GEAR_ICON={kit:'✚',rope:'➰',light:'🔦',tarp:'⛺',power:'🔋',radio:'📻',water:'💧',snack:'🍎',tool:'🔧',binoculars:'🔭',mirror:'◈',notebook:'▤'};
function status(c,d){
 if(!d.flags){originalStatus(c,d);return}
 c.replaceChildren();c.append(el('h3',d.setup?'Your expedition':'Mission status'),el('p',d.mode+(d.length?' · '+d.length:''),'muted'));
 if(!d.setup){
  const urgent=d.time<=Math.ceil(d.max/3);
  c.append(el('p',d.weather,'weather-label'),el('strong',d.phase==='end'?'Expedition complete':d.time===0?'First rescue window closed':urgent?'Storm approaching fast · '+d.time+' blocks left':'Rescue window: '+d.time+' blocks left',urgent?'urgent':''));
  const meter=el('div',null,'time-blocks');meter.setAttribute('aria-label',d.time+' of '+d.max+' time blocks left');for(let i=0;i<d.max;i++)meter.append(el('span',null,i<d.time?'filled':''));
  c.append(meter,el('p','Energy: '+d.energy+' / 3','statusline'));
  const goals=el('div',null,'mission-goals');
  for(const [key,name] of [['people','3 researchers located'],['contact','Boat contacted'],['route','Safe route marked'],['log','Warning recovered']]){
   const item=el('div',null,'goal'+(d.flags[key]?' done':''));item.append(el('span',d.flags[key]?'✓':'○'),el('span',name));goals.append(item);
  }c.append(goals);
  const other=el('details',null,'other-status');other.append(el('summary','Other crew advantages'));
  for(const [k,title] of [['beacon','Beacon lit'],['boat','Fishing crew ally'],['shelter','Shelter arranged'],['trust','Researcher trust']])other.append(el('p',(d.flags[k]?'✓ ':'○ ')+title,'statusline'));c.append(other);
 }
 let equipment=el('details',null,'inventory');equipment.open=d.setup;equipment.append(el('summary','Equipment · '+d.gear.filter(x=>!x.spent).length+' ready'));
 if(!d.gear.length)equipment.append(el('p','None selected','muted'));
 d.gear.forEach(g=>{let details=el('details',null,'item'+(g.spent?' spent':''));details.append(el('summary',(GEAR_ICON[g.key]||'•')+' '+g.name+(g.spent?' · used':'')),el('p',g.detail+(g.durable?' · reusable tool':g.spent?' · no longer available':''),'muted'));equipment.append(details)});c.append(equipment);
 const crew=el('details',null,'inventory');crew.open=d.setup;crew.append(el('summary','Specialists'));if(!d.specialists.length)crew.append(el('p','None selected','muted'));d.specialists.forEach(g=>{const d=el('details',null,'item');d.append(el('summary',g.name+(g.used?' · assist used':' · ready')),el('p',g.detail,'muted'));crew.append(d)});c.append(crew);
}
function puzzleModel(s){
 if(!['signal','crossing','station','cargo','lookout'].includes(state.scene))return null;
 const work=state.work?.scene===state.scene?state.work:{scene:state.scene,revealed:[],choice:-1,modules:[],loads:[-1,-1,-1]};
 return {...work,clues:s.clues,teacher:s.teacher,chart:s.chart,mode:state.mode,variant:state.variant,cargo:variants[state.variant].cargo,assist:state.teacherClue||null};
}
function changeWork(f){
 if(!state.work||state.work.scene!==state.scene)state.work={scene:state.scene,revealed:[],choice:-1,modules:[],loads:[-1,-1,-1]};
 const focused=document.activeElement?.dataset?.workId;
 f(state.work);render();
 if(focused){let target=[...document.querySelectorAll('[data-work-id]')].find(e=>e.dataset.workId===focused);if(target&&!target.disabled)target.focus({preventScroll:true});}
}
function workButton(parent,title,detail,active,enabled,fn,readOnly,id,cls='tile'){
 let b;
 if(readOnly){b=el('div',null,cls+(active?' active':'')+(!enabled?' unavailable':''));b.append(el('strong',title));if(detail)b.append(el('span',detail));parent.append(b);}
 else{b=btn(parent,title,detail,fn,enabled,cls+(active?' active':''));b.dataset.workId=id;if(active!==null)b.setAttribute('aria-pressed',String(!!active));}
 return b;
}
function commitOption(i,extra=0){
 const actual=scene().options[i];if(!actual?.enabled)return;
 if(extra)cost(extra);
 const desc=actual.desc+(extra?' James corrected the module order; this took one extra time block.':'');
 if(actual.kind)end(actual.kind,desc,actual.effect);else advance(desc,actual.effect);
}
function evidence(c,w,readOnly){
 if(!w.clues?.length)return;
 let g=el('div',null,'evidence-grid');w.clues.forEach(([name,content],i)=>{
  const visible=w.revealed.includes(i);
  workButton(g,name,visible?content:'Inspect clue',visible,true,()=>changeWork(x=>{if(!x.revealed.includes(i))x.revealed.push(i);}),readOnly,'clue-'+i,'evidence');
 });c.append(g);
}
function choiceTiles(c,m,w,readOnly,indices=null){
 const g=el('div',null,'puzzle-grid');(indices||m.options.map((_,i)=>i)).forEach(i=>{let o=m.options[i];workButton(g,o.title,o.detail,w.choice===i,o.enabled!==false,()=>m.scene==='station'&&i===3?commitOption(i):changeWork(x=>x.choice=i),readOnly,'option-'+i)});c.append(g);
}
function commitButton(c,label,enabled,fn,readOnly){
 if(readOnly){c.append(el('p',enabled?'Ready for the crew’s decision.':'Explore the evidence with your crew.','puzzle-note'));return}
 let b=btn(c,label,null,fn,enabled,'primary commit');b.dataset.workId='commit';
}
function renderPuzzle(c,m,readOnly){
 const w=m.work, k=m.scene;let p=el('section',null,'puzzle '+k);p.append(el('h3',({signal:'Emergency radio',station:'Beacon repair board',crossing:'Crossing plans',cargo:'Cargo loading board',lookout:'Cove survey'})[k]));
 if(k==='signal'){
   p.append(el('p','Inspect evidence, then tune the radio. A pulse is the length of a signal; the indicator is its lamp colour; the band is which part of the coast is listening.','puzzle-note'));evidence(p,w,readOnly);
   if(w.teacher&&!readOnly){let b=btn(p,'Ask Sam for a clue','Uses one specialist assist, no time cost.',()=>{if(!ready('teacher'))return;use('teacher');const target=[['short','blue','harbor'],['long','amber','offshore'],['short','blue','offshore']][state.variant];state.teacherClue=state.edition>=12?'Sam: The receiver needs a '+target[0]+' pulse. Cross-check the other two settings with the evidence.':'Sam organized the settings: '+target[0]+' pulse, '+target[1]+' lamp, '+target[2]+' band.';render()},true,'secondary');b.dataset.workId='teacher'}
   if(w.assist)p.append(el('p',w.assist,'feedback'));
   let dial=el('div',null,'radio-screen'),selected=m.options[w.choice];dial.append(el('span','CHANNEL · '+(selected?selected.title.replace('Transmit on ','').toUpperCase():'NOT TUNED'),'radio-label'),el('strong',selected?selected.detail:'Select a channel below','radio-readout'));p.append(dial);
   let g=el('div',null,'channel-grid');m.options.forEach((o,i)=>{
    const match=o.detail.match(/(short|long) pulse · (blue|amber) indicator · (harbor|offshore) band/), pulse=match?.[1],color=match?.[2],band=match?.[3];
    let b=workButton(g,o.title.replace('Transmit on ',''), (pulse==='long'?'3 beats':'1 beat')+' · '+color+' · '+band,w.choice===i,true,()=>changeWork(x=>x.choice=i),readOnly,'channel-'+i,'channel');
    let symbols=el('span',null,'signal-symbols');symbols.setAttribute('aria-hidden','true');symbols.append(el('i',pulse==='long'?'▮ ▮ ▮':'▮','pulse-icon'),el('i',null,'lamp '+color),el('i',band==='harbor'?'H':'O','band-icon'));b.prepend(symbols);
   });p.append(g);
   commitButton(p,'Transmit selected channel',w.choice>=0,()=>commitOption(w.choice),readOnly);
 }
 if(k==='crossing'){
  const views=el('div',null,'route-visual');['🌉','🥾','🌧'].forEach((icon,i)=>workButton(views,['Maintenance posts','Dry detour','Wait for lower water'][i],m.options[i].detail,null,m.options[i].enabled,()=>commitOption(i),readOnly,'route-'+i,'route-choice').prepend(el('span',icon,'route-icon')));p.append(views);

 }
 if(k==='station'){
   p.append(el('p','Choose how you will power or repair the beacon. If you repair it, activate the three modules in the order the signal must travel. Use the module labels to work out the order.','puzzle-note'));
   choiceTiles(p,m,w,readOnly);
   if(w.choice>=0&&w.choice!==3){
    const parts=[['lamp','Lamp','Produces light'],['horn','Horn','Produces sound'],['power','Power','Supplies energy'],['controller','Controller','Directs energy to the lamp']];
    let chain=el('div',null,'module-chain');for(let i=0;i<3;i++)chain.append(el('span',w.modules[i]?parts.find(x=>x[0]===w.modules[i])?.[1]||'?':'Empty slot','module-slot'));p.append(chain);
    const g=el('div',null,'puzzle-grid');parts.forEach(([key,name,desc])=>workButton(g,name,desc,w.modules.includes(key),w.modules.length<3&&!w.modules.includes(key),()=>changeWork(x=>x.modules.push(key)),readOnly,'module-'+key,'tile'));p.append(g);
    if(!readOnly)workButton(p,'Reset module order',null,null,w.modules.length>0,()=>changeWork(x=>x.modules=[]),false,'reset-modules','secondary');

   }
   commitButton(p,w.choice===3?'Move into shelter':'Activate the beacon',w.choice>=0&&(w.choice===3||w.modules.length===3),()=>{
    const wrong=w.choice!==3&&w.modules.join(',')!=='power,controller,lamp';commitOption(w.choice,wrong&&state.rules===11?1:0)
   },readOnly);
 }
 if(k==='cargo'){
   const [a,b,d]=w.cargo, capacity=Math.max(a,b)+d, labels=['Research archive','Emergency battery','Passenger shelter'],weights=[a,b,d];let g=el('div',null,'cargo-grid');
   for(let trip=0;trip<2;trip++){
    let box=el('div',null,'cargo-trip'),sum=weights.reduce((n,x,i)=>n+(w.loads[i]===trip?x:0),0);
    box.append(el('strong','Trip '+(trip===0?'A':'B')),el('p',sum+' / '+capacity+' load units',sum>capacity?'urgent':'status'));
    let bar=el('div',null,'meter');let fill=el('i');fill.style.width=Math.min(100,sum/capacity*100)+'%';bar.append(fill);box.append(bar);
    labels.forEach((label,i)=>workButton(box,label,weights[i]+' units',w.loads[i]===trip,true,()=>changeWork(x=>x.loads[i]=trip),readOnly,'load-'+trip+'-'+i,'cargo-item'));g.append(box);
   }p.append(g);p.append(el('p','Assigned: '+w.loads.filter(x=>x>=0).length+' of 3. Tap an item in the other trip to move it.','puzzle-note'));
   commitButton(p,'Send the loads',w.loads.every(x=>x>=0)&&new Set(w.loads).size===2,()=>{
    const i=w.loads[0]===w.loads[1]?2:w.loads[0]===w.loads[2]?0:1;commitOption(i);
   },readOnly);
 }
 if(k==='lookout'){
  evidence(p,w,readOnly);const chart=w.chart;
  if(chart){
   let g=el('div',null,'cove-grid');['north','south'].forEach(name=>{
    const i=m.options.findIndex(o=>o.title.toLowerCase().includes(name+' cove')),o=m.options[i];
    const b=workButton(g,cap(name)+' cove','Chart depth: '+chart[name]+' units',w.choice===i,true,()=>commitOption(i),readOnly,'cove-'+name,'cove');
    let water=el('span',null,'water-depth');water.style.setProperty('--depth',Math.min(95,chart[name]*14)+'%');water.setAttribute('aria-hidden','true');b.prepend(water);
   });p.append(g);p.append(el('p','Compare the chart depths with the tide report and the boat’s required depth.','puzzle-note'));
   if(m.options[2]){let o=m.options[2];workButton(p,o.title,o.detail,null,o.enabled!==false,()=>commitOption(2),readOnly,'confirm-cove')}
  }else choiceTiles(p,m,w,readOnly);
  if(!chart)commitButton(p,'Send landing instructions',w.choice>=0,()=>commitOption(w.choice),readOnly);
 }
 c.append(p);
}
const END_SEQUENCE={
 rescue:[['The beacon guides the rescue','The boat finds the marked approach.','james','determined'],['Everyone aboard','All three researchers are counted and the warning is sent.','jade','excited'],['The coast is safer','Your crew watches the island fall behind them.','frankie','encouraging']],
 escape:[['The boat reaches the island','The crew follows the safe rescue route.','river','encouraging'],['Everyone aboard','The people are safe; the weather archive remains behind.','jamie','encouraging'],['Another expedition awaits','The mainland plans a return once the storm passes.','sue','thinking']],
 warning:[['Warning transmitted','The mainland receives the storm warning.','jade','determined'],['Shelter through the storm','The crew waits for the next rescue window.','gabe','comfort'],['A second boat arrives','The crew can finally leave the island safely.','james','encouraging']],
 shelter:[['Retreat to shelter','The first crossing is unsafe. The crew regroups.','lena','determined'],['The night passes','Everyone waits together until the sea calms.','gabe','comfort'],['Dawn rescue','The rescue crew returns and takes everyone home.','jamie','encouraging']],
 allies:[['A familiar boat appears','The fishing crew returns because of your earlier cooperation.','kyle','excited'],['Two crews join forces','Both boats coordinate the researcher pickup and warning.','jordan','thinking'],['Everyone reaches safety','The crews celebrate together as the island fades behind them.','gabe','excited']]
};
function rescueSequence(c,m){
 if(!m.ending||!END_SEQUENCE[m.ending]){endingArt(c,m.art);if(m.art)cast(c,m.art.speaker,m.art.quote,m.art.pose);return}
 let list=el('div',null,'rescue-sequence');
 END_SEQUENCE[m.ending].forEach(([title,desc,key,pose],i)=>{
   let panel=el('article',null,'rescue-panel stage-'+i),sceneArt=el('div',null,'rescue-scene');
   let image=poseImage(key,pose,'scene-character');sceneArt.append(el('div',null,i===0?'rescue-island':i===1?'rescue-deck':'rescue-horizon'),image);
   if(i===2&&m.art?.cast?.length){const [extra,extraPose]=m.art.cast.find(x=>x[0]!==key)||m.art.cast[0];sceneArt.append(poseImage(extra,extraPose,'scene-character secondary-character'))}
   panel.append(sceneArt,el('h3',title),el('p',desc));list.append(panel)
 });c.append(list);
 if(m.art)cast(c,m.art.speaker,m.art.quote,m.art.pose,'cast-reaction');
}
