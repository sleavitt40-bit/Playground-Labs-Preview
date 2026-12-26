'use strict';
/* Lost Signal story pilot. Existing V8 save key and original gameplay are not touched. */
const GEAR={kit:['First-aid kit','Basic treatment supplies'],rope:['Rope','A sturdy length of rope'],light:['Flashlight','Portable light · reusable'],tarp:['Rain tarp','Waterproof covering'],power:['Power bank','Portable battery charge'],radio:['Two-way radio','Communicate over a distance · reusable'],water:['Water bottles','Drinking water'],snack:['Trail snacks','Food for the crew'],tool:['Multi-tool','Compact repair tools · reusable'],binoculars:['Binoculars','See distant details · reusable'],mirror:['Signal mirror','Reflect light · reusable'],notebook:['Notebook & pencil','Record information · reusable']};
const PROS={doctor:['Doctor','Help treat the researcher'],teacher:['Teacher','Organize clues and communication'],comedian:['Comedian','Save a failed radio retry or help invent a distress message'],engineer:['Engineer','Restore the beacon'],guide:['Wilderness guide','Find a safer crossing or confirm a landing'],mechanic:['Mechanic','Repair a damaged machine'],navigator:['Navigator','Read the tide route'],negotiator:['Negotiator','Arrange boat contact or assistance'],scientist:['Scientist','Recover the weather warning without delay']};
const MODES={easy:['Easy',5,3,8,'Visible clues, generous resources and flexible rescue windows.'],standard:['Standard',4,1,6,'Connect clues and balance time, supplies and trust.'],expert:['Hard / Expert',3,1,5,'Multi-step puzzles, tighter rescue windows and harder trade-offs.']};
const LENGTHS={quick:['Quick Quest','10–15 min'],full:['Full Adventure','20–30 min'],epic:['Epic Expedition','40–60 min']};
const CAST={sue:['Coach Sue',0],jamie:['Jamie',1],james:['James',2],kyle:['Kyle',3],lena:['Lena',4],frankie:['Frankie',5],jordan:['Jordan',6],jade:['Jade',7],river:['River',8],gabe:['Koda',9],zuri:['Zuri',10]};
const SAVE='playgroundLabs.preview.stranded.lostSignal.v13', DISPLAY='playgroundLabs.preview.stranded.display.v13';
const GROUP=new URLSearchParams(location.search).get('group')==='1';
const $=id=>document.getElementById(id);
const variants=[
 {name:'Northern squall',code:37,offset:4,buoy:'Blue',safe:'north',other:'south',cargo:[4,3,2]},
 {name:'Sea fog',code:52,offset:3,buoy:'Amber',safe:'south',other:'north',cargo:[3,4,2]},
 {name:'Rising tide',code:64,offset:5,buoy:'White',safe:'north',other:'south',cargo:[2,4,3]}
];
function fresh(v=Math.floor(Math.random()*variants.length)){return {schema:1,rules:11,edition:13,huddleMode:'group',scene:'setup',step:0,mode:'standard',length:'full',variant:v,pack:[],team:[],spent:[],used:[],time:0,energy:3,helped:false,trust:false,boatAlly:false,contact:false,beacon:false,route:false,log:false,antenna:false,shelter:false,crewSafe:false,history:[],notice:'',hints:[],ending:null}}
let state=fresh(), channel=null, youth=false, pause=false, renderModel=null;
try{channel=new BroadcastChannel(DISPLAY)}catch{}
function load(){try{let s=JSON.parse(localStorage.getItem(SAVE));if(s?.schema===1&&MODES[s.mode]&&LENGTHS[s.length]&&variants[s.variant]&&Array.isArray(s.pack)&&Array.isArray(s.history)&&s.scene!=='setup')return s}catch{}return null}
function store(){if(state.scene==='setup')return;try{localStorage.setItem(SAVE,JSON.stringify(state))}catch{}}
function msg(t){$('message').textContent=t}
function has(k){return state.pack.includes(k)&&!state.spent.includes(k)}
function ready(k){return state.team.includes(k)&&!state.used.includes(k)}
function spend(k){if(!has(k))return false;if(state.rules===11&&DURABLE.has(k))return true;state.spent.push(k);return true}
function use(k){if(!ready(k))return false;state.used.push(k);return true}
function cost(n=1){let before=state.time;state.time+=n;if(state.mode==='expert')state.energy=Math.max(1,state.energy-(Math.floor(state.time/2)-Math.floor(before/2)));}
function exhaust(){state.energy=Math.max(0,state.energy-1)}
function record(t){state.notice=t;state.history.push(t)}
function chapters(s=state){let a=['landing','injury','signal'];if(s.length!=='quick')a.push('crossing');a.push('station');if(s.length==='epic')a.push('cargo','negotiation');a.push('lookout');if(s.length!=='quick')a.push('storm');a.push('finale');return a}
function advance(desc,effect){if(effect)effect();record(desc);afterChapter(state.scene);const a=chapters();state.scene=a[a.indexOf(state.scene)+1]||'finale';pause=false;render(true)}
function end(kind,desc,effect){if(effect)effect();record(desc);state.ending=kind;state.scene='end';render(true)}
const option=(title,detail,desc,effect,enabled=true)=>({title,detail,desc,effect,enabled});
const finish=(title,detail,kind,desc,effect,enabled=true)=>({title,detail,kind,desc,effect,enabled});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const timeBudget=()=>MODES[state.mode][3]+(state.rules===11&&state.length==='epic'?2:0);
const timeLeft=()=>Math.max(0,timeBudget()-state.time);
const canFast=()=>timeLeft()>0&&state.energy>0&&state.route&&state.contact;
const canBeacon=()=>timeLeft()>0&&state.energy>0&&state.beacon&&state.route;
function originalScene(){
 const v=variants[state.variant], hard=state.mode==='expert', easy=state.mode==='easy';
 const base={kind:'Decision',title:'',story:'',task:'',person:'sue',quote:'',hint:'',clues:[],options:[]};
 const make=o=>Object.assign({},base,o);
 switch(state.scene){
 case 'landing':return make({kind:'Mission briefing',title:'A signal from the ghost island',story:'The ferry has vanished into the mist. A distress transmission cuts through the static: “Three researchers trapped. Beacon dark. Last rescue boat before the storm.” On the beach, a flare burns above an abandoned research station. You have one chance to bring the crew home AND recover the missing weather warning before the coast is hit.',task:'Choose a starting route. Have someone volunteer to explain the trade-off in one sentence. You can speak, point, draw or pass.',person:'frankie',quote:'Okay, team. Let’s get a move on! But do we charge straight in, or find out what we’re walking into first?',hint:'The dock saves time but leaves the log exposed; searching costs one time block.',options:[
 option('Head straight for the distress flare','No delay; the weather log is still missing.','You made a fast start toward the researchers.',()=>{}),
 option('Search the old boathouse','Spend 1 time block to recover a map fragment and weather log.','The search uncovered the weather log and a tide-route fragment.',()=>{cost();state.log=true;state.route=true}),
 option('Ask the departing boat crew for help',has('radio')?'Use the radio now to establish contact; it will be spent.':'Requires a two-way radio.', 'The boat crew received your position and promised to listen for updates.',()=>{spend('radio');state.contact=true;state.boatAlly=true},has('radio'))]});
 case 'injury':return make({kind:'Crew dilemma',title:'A voice under the wreckage',story:'Jamie calls from the ruined jetty. A researcher is injured and holding a notebook with a message for the boat. Two others are sheltering at the station. The approaching rain is getting heavier.',task:'Discuss what matters now: move quickly, use a resource, or spend time helping? No acting is required.',person:'jamie',quote:'I found someone! We can help, but let’s make a plan before we lose the tide.',hint:'Helping the researcher builds trust and gives you a useful clue. Leaving them safely sheltered is also a reasonable choice; it costs a later pickup.',options:[
 option('Treat the injury with a kit or Doctor',has('kit')||ready('doctor')?'The crew can travel immediately and shares the log.':'Requires first-aid kit or an available Doctor.','The researcher is mobile and handed you the weather log.',()=>{if(!use('doctor'))spend('kit');state.helped=true;state.trust=true;state.log=true},has('kit')||ready('doctor')),
 option('Make a safe shelter and help them slowly','Spend 1 time block; they share their weather log and can follow.','You took time to help the researcher and earned their trust and weather log.',()=>{cost();state.helped=true;state.log=true;state.trust=true}),
 option('Arrange shelter, then return later','Save time now. The rescue will need to stop at the jetty too.','Jamie stayed with the injured researcher; they still need collecting.',()=>{state.shelter=true})]});
 case 'signal':{
 const channels=[['Alder','short','blue','harbor'],['Birch','long','amber','offshore'],['Cedar','short','amber','offshore'],['Drift','long','blue','harbor'],['Echo','short','blue','offshore'],['Finch','long','amber','harbor']];
 const correct=channels[[0,1,4][state.variant]], [target,pulse,light,band]=correct;
 const feasible=hard?channels:channels.filter(x=>x[0]===target||x[1]===pulse||x[2]===light).slice(0,5);
 const clues=easy?[['Station log','The rescue channel is '+target+'.'],['Radio desk','Match the channel name in the station log.']]:hard?[['Receiver label','Only '+pulse+' pulse messages survive this storm.'],['Boat crew note','Match the '+light+' indicator.'],['Harbor bulletin','The '+band+' band is the only one monitoring rescue.']]:[['Receiver label','Rescue uses a '+pulse+' pulse and '+light+' indicator.'],['Boat note','The boat is listening on the '+band+' band.']];
 return make({kind:'Split-clue challenge',title:'The radio that speaks in fragments',story:state.log?'Your recovered log contains part of the emergency signal. The island radio has power for one brief call.':'The radio desk contains scattered scraps of the old emergency procedure. One call before the backup battery fails.',task:'Give different players different clues. Let them describe what they know, compare the channel labels, then agree on a transmission. Read together if sharing clues is easier.',person:'jade',quote:'Each clue is only part of the picture. Let’s hear everyone’s information before we guess.',hint:'The correct channel is '+target+' ('+pulse+' pulse, '+light+' indicator, '+band+' band). A wrong attempt costs one time block, but the backup procedure still makes contact.',clues,options:feasible.map(([n,p,l,b])=>option('Transmit on '+n,p+' pulse · '+l+' indicator · '+b+' band',n===target?'The rescue boat answered! Your contact is confirmed.':'Static. Jade found the backup channel, but the retry cost a time block.',()=>{state.contact=true;if(n!==target)cost()}))});}
 case 'crossing':return make({kind:'Resource challenge',title:'The washout',story:'A bridge collapses ahead of Frankie. The station is across a flooded gully. A line of old maintenance posts offers a route, but the current is rising.',task:'Sketch or describe how the group would move equipment safely. Then choose how to proceed in this fictional world.',person:'frankie',quote:'We can’t just jump it. Anyone see something we can work with?',hint:'A rope or guide saves time. A detour establishes a known safe route; keep a gear item if it matters later.',options:[
 option('Secure the maintenance crossing',has('rope')?'Spend rope and keep the crew moving.':'Requires rope.','Your rope secured the crossing. It remained behind; the route is marked.',()=>{spend('rope');state.route=true},has('rope')),
 option('Find another way around',ready('guide')?'Use the guide, no delay.':'Spend 1 time block on the marked detour.','Your team marked a stable alternate route to the station.',()=>{if(!use('guide'))cost();state.route=true}),
 option('Wait for the water to drop','Spend 2 time blocks; crew stays safe and keeps equipment.','You waited for the water to recede.',()=>{cost(2);state.route=true})]});
 case 'station':return make({kind:'Creative problem-solving',title:'The station goes dark',story:'The two researchers are in the station. The weather transmitter shows a massive storm approaching the mainland. The beacon battery is dead and the antenna is jammed. You must restore the lamp so the rescue boat can find you.',task:'Build a pretend repair plan from the resources you have. Explain it, draw it or point to your choice. The facilitator need not judge anyone’s performance.',person:'james',quote:'We can fix this, but we might need that power later. What have we got?',hint:'The power bank restores the beacon now. A specialist or tool frees the damaged power circuit. Manual repair costs time. The lighthouse still provides shelter if the beacon cannot be restored.',options:[
 option('Use the power bank',has('power')?'Spend the battery to light the beacon.':'Requires power bank.','The beacon lit. The power bank is now spent.',()=>{spend('power');state.beacon=true;state.crewSafe=true},has('power')),
 option('Repair the circuit',ready('engineer')||ready('mechanic')||has('tool')?'Use a specialist or multi-tool; no time block.':'Requires engineer, mechanic or multi-tool.','The repaired circuit brought the beacon to life.',()=>{if(!use('engineer')&&!use('mechanic'))spend('tool');state.beacon=true;state.crewSafe=true},ready('engineer')||ready('mechanic')||has('tool')),
 option('Search the blackout for the manual',has('light')?'Spend the flashlight; find the spare battery without delay.':'Use a time block and rely on emergency lighting.','You found the spare battery and restored the beacon.',()=>{if(!spend('light'))cost();state.beacon=true;state.crewSafe=true}),
 option('Move the crew into shelter first','Keep supplies and time; the beacon remains dark.','The researchers moved to safe shelter, but the beacon is still dark.',()=>{state.crewSafe=true;state.shelter=true})]});
 case 'cargo':{
 let [a,b,c]=v.cargo;let capacity=Math.max(a,b)+c; 
 return make({kind:'Collaborative logic',title:'The last cargo lift',story:'The station has a small cargo lift. It can take '+capacity+' load units per trip. The research archive weighs '+a+', the emergency battery '+b+', and the passenger shelter '+c+'. Only two trips remain. The archive and battery can’t travel together (their brackets collide).',task:'Assign each teammate a cargo item. Work out two trips that transport all three without exceeding capacity or combining incompatible cargo. Then choose one plan.',person:'jordan',quote:'Let’s move the pieces around before we commit. Two trips. Three items. We can do this.',hint:'Both plans pairing the shelter with one of the other items fit. The archive and battery must not share a trip.',options:[
 option('Archive + shelter; then battery','Trip one '+(a+c)+' units. Trip two '+b+' units.','The archive and battery reached the upper station safely.',()=>{state.log=true;state.beacon=true;state.antenna=true}),
 option('Battery + shelter; then archive','Trip one '+(b+c)+' units. Trip two '+a+' units.','The lift delivered the battery and the weather archive safely.',()=>{state.log=true;state.beacon=true;state.antenna=true}),
 option('Archive + battery; then shelter','The brackets may collide.','The brackets jammed. A safe alternative recovered the archive after a time block.',()=>{cost();state.log=true})]});}
 case 'negotiation':return make({kind:'Negotiation',title:'A boat with one spare trip',story:'Kyle contacts a fishing boat. Its crew can help, but they need reassurance the weather warning will be sent to the mainland. They can collect the injured researcher OR deliver the archive first.',task:'Let volunteers voice the boat crew’s priorities and the expedition team’s priorities. Agree on a proposal or invent your own, then select the matching outcome.',person:'kyle',quote:'We need them on our side. What could we offer that works for both crews?',hint:'Either proposal can work. If you already have the log, sharing it establishes trust. If the injured researcher has not been helped, the extra pickup is valuable.',options:[
 option('Send the weather warning and ask for a pickup',state.log?'Share the recovered warning; earn their help.':'Spend a time block retrieving the warning from the station.','The fishing crew received the warning and agreed to a pickup.',()=>{if(!state.log)cost();state.log=true;state.contact=true;state.boatAlly=true}),
 option('Ask them to collect the injured researcher first','They can collect Jamie’s group and then join the rescue.','The boat collected the researcher. The crew now trusts your team.',()=>{state.helped=true;state.boatAlly=true;state.contact=true}),
 option('Offer a creative deal','Use the negotiator or spend 1 time block arranging a shared route.','Your agreed route won the fishing crew’s support.',()=>{if(!use('negotiator'))cost();state.boatAlly=true;state.contact=true})]}); 
 case 'lookout':{
 const correct=cap(v.safe);return make({kind:'Read the island',title:'Two coves, one safe landing',story:'At the lookout, a rescue boat appears on the horizon. The old chart marks two coves. One is safe at the current tide, the other has a submerged reef.',task:'Cross-check the tide marker with the log. Decide which cove to tell the boat to approach. The color clue is also written in text.',person:'river',quote:'The closest cove isn’t always the best one. What does the tide marker tell us?',clues:easy?[['Chart','The '+v.safe+' cove is clear at this tide.'],['Warning','The '+v.other+' cove has a submerged reef.']]:hard?[['Tide chart','A '+v.buoy+' buoy means the '+v.safe+' cove is accessible only on the falling tide.'],['Clock','The tide is falling now.'],['Old survey','The '+v.other+' cove has a reef at all tides.']]:[['Chart','The '+v.buoy+' buoy marks the safe approach.'],['Lookout','The '+v.buoy+' buoy is in the '+v.safe+' cove.']],hint:'The '+v.safe+' cove is safe. If uncertain, the navigator or binoculars can confirm it.',options:[
 option('Direct the boat to the '+correct+' cove','Use the clues to choose the landing.', 'The boat received the safe approach and avoided the reef.',()=>{state.route=true}),
 option('Direct the boat to the '+cap(v.other)+' cove','Use your own interpretation.','The captain spotted the reef and pulled away; the corrected route cost a time block.',()=>{cost();state.route=true}),
 option('Confirm with equipment or a specialist',has('binoculars')||ready('navigator')?'Use binoculars or navigator. No delay.':'No binoculars or navigator available.','Your crew confirmed the safe landing from the lookout.',()=>{if(!use('navigator'))spend('binoculars');state.route=true},has('binoculars')||ready('navigator'))]});}
 case 'storm':return make({kind:'Plot twist',title:'The storm arrives early',story:'The wind changes. Rain lashes the windows. '+(state.helped?'Jamie and the recovered researcher are with you.':'Jamie is still waiting with the injured researcher near the jetty.')+' The rescue boat is calling for a final plan. You have to decide what to protect before the last crossing.',task:'Choose what to prioritize. Are you protecting the people, the beacon, the archive or the time left? There is no one perfect answer.',person:'sue',quote:'Okay, things just changed. Let’s take a breath. What is our most important job right now?',hint:'Shelter or water preserves energy. A missing researcher can still be collected by an allied boat. The notebook preserves the weather warning without another trip.',options:[
 option('Secure shelter for the crew',has('tarp')?'Spend the tarp; crew stays dry and together.':'Spend one time block getting everyone into the stone shelter.','You protected the crew from the storm and established shelter.',()=>{if(!spend('tarp'))cost();state.shelter=true;state.crewSafe=true}),
 option('Keep everyone moving',has('water')||has('snack')?'Use water or snacks; maintain energy.':'No refreshments left; the exhausted crew loses 1 energy.','You kept moving toward the rescue point.',()=>{if(!spend('water')&&!spend('snack'))exhaust()}),
 option('Protect the weather warning for the mainland',ready('scientist')?'Taylor can recover the warning without delay; uses one assist.':has('notebook')?'Use notebook to copy the warning without delay.':'Spend one time block collecting and securing the warning.','The weather warning is now ready to send to the mainland.',()=>{if(!use('scientist')&&!spend('notebook'))cost();state.log=true}),
 option('Make an improvised distress call',has('radio')||has('mirror')||ready('comedian')||ready('teacher')?'Use a signal tool or specialist to confirm contact.':'Spend 1 time block with an invented signal plan.','Your distress signal re-established the boat’s contact.',()=>{if(!spend('radio')&&!spend('mirror')&&!use('comedian')&&!use('teacher'))cost();state.contact=true})]});
 case 'finale':{
 let missing=!state.helped, ally=state.boatAlly&&state.contact, late=timeLeft()===0, direct=canFast()&&(!missing||ally), lighthouse=canBeacon()&&(!missing||ally);
 return make({kind:'Finale',title:'The last rescue window',story:(late?'The first rescue window has closed. A second wave is approaching. ':'The boat makes its final turn toward the island. ')+(state.beacon?'The beacon is shining. ':'The lighthouse remains dark. ')+(state.log?'The weather warning is secured. ':'The weather warning is still at the station. ')+(missing?'Jamie and the injured researcher need a separate pickup.':'All three researchers are ready to leave.')+' The crew looks to your group for the final call.',task:'Review the status panel. Use what the group has actually earned or saved. Agree on the plan, then see how it plays out.',person:'jade',quote:'Look at what we’ve got left. We made those choices for a reason. What’s our best plan now?',hint:'A fast rescue needs enough energy, a safe route, contact and time. The beacon alternative needs a working beacon. An ally can collect the researcher. A sheltered second rescue is always possible.',options:[
 finish('Meet the rescue boat at the safe cove',direct?'Route and contact confirmed; all researchers can be collected.':'Not available: needs time, crew energy, route, contact and a plan for the injured researcher.',state.log?'rescue':'escape','The rescue boat reached the safe cove and collected everyone.',()=>{state.helped=true;state.crewSafe=true},direct),
 finish('Guide the boat in with the beacon',lighthouse?'The beacon is working. All researchers can be collected.':'Not available: needs time, crew energy, beacon, safe route and a plan for the injured researcher.',state.log?'rescue':'escape','The beacon guided the crew to a successful landing.',()=>{state.helped=true;state.crewSafe=true},lighthouse),
 finish('Send the warning, then shelter for the next rescue',state.log?'The warning reaches the mainland now. Stay safely sheltered until the storm passes.':'Recover the warning before the next rescue; the initial warning is delayed.',state.log?'warning':'shelter','You sent both pickup locations and arranged a sheltered wait for the next rescue instead of risking the storm.',()=>{state.helped=true;state.crewSafe=true;state.shelter=true;state.contact=true}),
 finish('Arrange a coordinated pickup with the fishing crew',ally?'Your earlier cooperation earned a second boat; it can pick up the researcher and relay the warning.':'Requires trust and confirmed boat contact.',state.log?'allies':'escape','The fishing crew and rescue boat coordinated to collect all three researchers.',()=>{state.helped=true;state.crewSafe=true},ally)]});}
 default:return null;
 }
}
function scene(){return upgradeScene(originalScene())}
const ENDINGS={rescue:['Beacon of hope','The boat cuts through the rain, guided by your crew. All three researchers climb aboard. The weather warning reaches the mainland before the storm, and the island’s beacon shines behind you. You didn’t just escape. You helped protect an entire coast.'],escape:['Against the tide','All three researchers and your crew are safe aboard. The weather archive is still on the island, so the mainland sends a second expedition once the storm passes. You made the right call to protect the people, and the mystery remains for another day.'],warning:['The signal heard around the coast','Your warning reaches the mainland in time. As the storm passes, you and the researchers wait in the stone shelter until the second boat arrives. The island is not forgotten. Your decision bought the coast valuable time.'],shelter:['The dawn rescue','The sea is too rough for the first crossing. Your crew settles into shelter and keeps the researchers safe. At sunrise the rescue boat returns. The warning is delayed, but you recovered the team and lived to tell the story.'],allies:['The unlikely rescue fleet','The fishing boat appears beside the rescue vessel. Your earlier cooperation made the difference: every researcher is collected, the weather warning is relayed, and both crews cheer as the beacon fades into the mist.']};
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=text;if(cls)e.className=cls;return e}
function add(parent,...nodes){parent.append(...nodes);return parent}
function btn(parent,title,detail,fn,enabled=true,cls='choice'){let b=el('button',null,cls);b.type='button';b.disabled=!enabled;b.append(el('strong',title));if(detail)b.append(el('span',detail));if(fn)b.addEventListener('click',fn);parent.append(b);return b}
function select(parent,title,detail,selected,fn,enabled=true){let b=btn(parent,title,detail,fn,enabled,'select-card');b.setAttribute('aria-pressed',String(selected));return b}
function heading(c,title){let h=el('h2',title);h.id='scene-title';c.append(h)}
/* Approved cast pose library: presentation is derived from the existing game state. */
const POSES=['thinking','concerned','excited','determined','explaining','encouraging'];
const DOG_POSES=['sitting','lying-down','alert','excited','walking','comfort'];
function poseImage(key,pose,cls='portrait'){
 if(key==='zuri'){return el('span','Zuri',cls+' zuri-text');}
 const name=CAST[key]?.[0]||'Coach Sue', valid=key==='gabe'?DOG_POSES:POSES;
 if(!valid.includes(pose))pose=key==='gabe'?'sitting':'encouraging';
 // Reference-sheet label "explaining" is a broad laugh for several characters.
 // In dialogue, use a restrained attentive expression rather than a generic grin.
 const restrained={sue:{concerned:'thinking',explaining:'determined'},jamie:{explaining:'encouraging',concerned:'determined'},james:{explaining:'encouraging',concerned:'determined'},kyle:{explaining:'encouraging',concerned:'thinking'},lena:{explaining:'encouraging',concerned:'determined'},jordan:{explaining:'encouraging',concerned:'thinking'},river:{explaining:'thinking',concerned:'determined'},frankie:{explaining:'thinking',concerned:'thinking',determined:'encouraging'},jade:{explaining:'thinking',concerned:'thinking',determined:'thinking'}};
 pose=restrained[key]?.[pose]||pose;
 let img=el('img',null,cls);img.src='../../../visual/art/'+(key==='gabe'?'koda':key)+'-'+pose+'.webp';img.alt=name+' — approved character artwork';img.width=512;img.height=512;img.decoding='async';return img;
}
function cast(c,key,quote,pose='explaining',extra=''){
 let card=el('div',null,'cast'+(extra?' '+extra:'')),body=el('div',null,'cast-body');
 body.append(el('strong',CAST[key][0],'cast-name'),el('p',quote));card.append(poseImage(key,pose),body);c.append(card);
}
function leadFor(s){
 const poses={landing:'determined',injury:'concerned',signal:'thinking',crossing:'concerned',station:'determined',cargo:'thinking',negotiation:'explaining',lookout:'thinking',storm:'concerned',finale:'determined'};
 let pose=poses[state.scene]||'explaining',quote=s.quote;
 if(state.scene==='signal'&&state.log){pose='thinking';quote='We recovered the log. Now let’s put the clues together before we use that one call.'}
 if(state.scene==='station'&&state.energy<=1){pose='concerned';quote='We’re running low on energy. Let’s make our next repair count.'}
 if(state.scene==='storm'&&state.helped){pose='determined';quote='We’ve got the researcher with us. Good work! Now what do we need to protect before that boat arrives?'}
 if(state.scene==='finale'&&timeLeft()===0){pose='concerned';quote='Our first window has closed. We still have a safe option. Let’s look at the resources we have.'}
 else if(state.scene==='finale'&&state.contact&&state.route){pose='determined';quote='Contact confirmed, route marked. Look what you’ve put together! Which plan gets everyone home?'}
 return {pose,quote};
}
function lastReaction(){
 if(!state.notice)return null;
 // Only react to recorded actions; no new rewards, costs, clues or rules.
 const previous=chapters()[chapters().indexOf(state.scene)-1],n=state.notice;
 switch(previous){
 case 'landing':return {key:'frankie',pose:state.log||state.contact?'encouraging':'determined',quote:state.log?'Nice find. That log might be just what we need.':state.contact?'The boat knows where we are. Keep that in mind.':'We’re moving! Let’s see who needs us.'};
 case 'injury':return {key:'jamie',pose:state.helped?'encouraging':'concerned',quote:state.helped?'They’re able to travel now. That was worth doing.':'They’re sheltered. Remember, we still need to come back for them.'};
 case 'signal':return {key:'jade',pose:n.startsWith('Static')?'concerned':'excited',quote:n.startsWith('Static')?'The first call didn’t work, but the backup did. We have contact.':'They heard us! That’s one big step closer to rescue.'};
 case 'crossing':return {key:'frankie',pose:'encouraging',quote:'We made it across. Now we have a route we can use again.'};
 case 'station':return {key:'james',pose:state.beacon?'excited':'determined',quote:state.beacon?'There it is! The beacon’s working.':'The crew has shelter. The beacon still needs attention.'};
 case 'cargo':return {key:'jordan',pose:n.includes('jammed')?'concerned':'excited',quote:n.includes('jammed')?'We lost some time, but we recovered the archive. Keep going.':'The lift worked! That was good teamwork.'};
 case 'negotiation':return {key:'kyle',pose:'encouraging',quote:'We have another crew on our side. That could really matter.'};
 case 'lookout':return {key:'river',pose:n.includes('reef')&&n.includes('corrected')?'concerned':'excited',quote:n.includes('corrected route')?'Good thing the captain spotted the reef. We lost time, but the route is marked.':'We have a safe approach. The boat knows where to go.'};
 case 'storm':return {key:'sue',pose:timeLeft()===0?'concerned':'determined',quote:timeLeft()===0?'The time window has closed. Let’s make a safe backup plan.':'We have a plan. Come on, crew, let’s make the final call.'};
 default:return null;
 }
}
const FINALE_ART={
 rescue:{cast:[['frankie','encouraging'],['jade','excited'],['gabe','sitting']],speaker:'jade',pose:'excited',quote:'All three researchers are aboard, and the mainland has the warning! We did it.'},
 escape:{cast:[['jamie','encouraging'],['sue','thinking'],['gabe','comfort']],speaker:'sue',pose:'encouraging',quote:'Everyone is safe. We’ll leave the unfinished mystery for another expedition.'},
 warning:{cast:[['james','encouraging'],['jade','determined'],['gabe','lying-down']],speaker:'jade',pose:'encouraging',quote:'The coast has our warning. We can wait safely now. That was a smart call.'},
 shelter:{cast:[['jamie','encouraging'],['lena','thinking'],['gabe','comfort']],speaker:'jamie',pose:'encouraging',quote:'We stayed safe, and the boat came back. Sometimes adapting is the win.'},
 allies:{cast:[['kyle','excited'],['jordan','encouraging'],['gabe','sitting']],speaker:'kyle',pose:'excited',quote:'Two boats, one rescue! That extra teamwork made the difference.'}
};
function endingArt(c,art){
 if(!art)return;
 const stage=el('div',null,'ending-art');
 art.cast.forEach(([key,pose])=>{const f=el('figure');f.append(poseImage(key,pose,'ending-pose'),el('figcaption',CAST[key][0]));stage.append(f)});c.append(stage);
}

function setup(c){
 if(state.step===0){
 heading(c,'The island is sending a distress call.');
 let intro=el('div',null,'setup-intro');intro.append(el('p','Three researchers are stranded. The beacon has failed. A dangerous storm is coming, and their weather warning could save the mainland. Your crew must find them, restore contact and get everyone home.','story'),el('p','You are the rescue crew. Investigate evidence, combine your supplies and agree on decisions. Speak, draw, point, listen or pass. You decide how to get everyone home.'));c.append(intro);cast(c,'sue','Let’s see what this crew can pull off! Choose a difficulty, pack your supplies, then get ready to think on your feet.','determined');
 const old=load();if(old){let resume=el('div',null,'challenge');resume.append(el('strong',old.ending?'Saved ending':'Saved expedition'),el('p',MODES[old.mode][0]+' · '+LENGTHS[old.length][0]));btn(resume,old.ending?'View last ending':'Resume expedition',null,()=>{state=old;render(true)},true,'primary');c.append(resume)}
 c.append(el('h3','Difficulty'));let modes=el('div',null,'mode');Object.entries(MODES).forEach(([k,[n,cap,crew,,desc]])=>select(modes,n,cap+' supplies · '+crew+' specialist'+(crew===1?'':'s')+'. '+desc,state.mode===k,()=>{state.mode=k;state.pack=[];state.team=[];render()}));c.append(modes,el('h3','Adventure length'));let lengths=el('div',null,'mode');Object.entries(LENGTHS).forEach(([k,[n,t]])=>select(lengths,n,t+' · '+({quick:'Essential mission',full:'Extra encounters',epic:'More encounters'}[k]),state.length===k,()=>{state.length=k;render()}));c.append(lengths,el('h3','How are you playing?'));const play=el('div',null,'mode');select(play,'Group expedition','Talk through one question, then choose as a crew.',groupMode(),()=>{state.huddleMode='group';render()});select(play,'Individual expedition','Make your own decisions.',!groupMode(),()=>{state.huddleMode='solo';render()});c.append(play);const a=el('div',null,'actions');btn(a,'Choose equipment',null,()=>{state.step=1;render(true)},true,'primary');c.append(a);
 }else if(state.step===1){
 heading(c,'Pack for the unknown');cast(c,'lena','Let’s pack for the problems we might actually face. Which supplies would you want with you?','thinking');c.append(el('p','Choose '+MODES[state.mode][1]+' supplies. Tools such as binoculars and the multi-tool can be reused. Supplies, battery charges and equipment left behind are used up.','story'),el('p',state.pack.length+' / '+MODES[state.mode][1]+' selected','status'));let g=el('div',null,'grid');Object.entries(GEAR).forEach(([k,[n,d]])=>select(g,n,d,state.pack.includes(k),()=>toggle(state.pack,k,MODES[state.mode][1]),state.pack.includes(k)||state.pack.length<MODES[state.mode][1]));c.append(g);const a=el('div',null,'actions');btn(a,'Back',null,()=>{state.step=0;render(true)},true,'secondary');btn(a,'Recruit specialists',null,()=>{state.step=2;render(true)},state.pack.length===MODES[state.mode][1],'primary');c.append(a);
 }else{
 heading(c,'Who is coming with you?');cast(c,'gabe','Koda is ready to join the crew.','alert');c.append(el('p','Choose '+MODES[state.mode][2]+' specialist'+(MODES[state.mode][2]===1?'':'s')+'. Each specialist brings a different strength and one special assist. Choose who you want on your crew.','story'),el('p',state.team.length+' / '+MODES[state.mode][2]+' selected','status'));specialistRoster(c);let g=el('div',null,'grid specialist-grid');Object.keys(SPECIALISTS).forEach(k=>recruitmentCard(g,k,state.team.includes(k),state.team.includes(k)||state.team.length<MODES[state.mode][2],()=>toggle(state.team,k,MODES[state.mode][2])));c.append(g);let a=el('div',null,'actions');btn(a,'Back',null,()=>{state.step=1;render(true)},true,'secondary');btn(a,'Begin the expedition',null,()=>{if(load()&&!confirm('Start a new story-pilot expedition? Your previous pilot checkpoint will be replaced. The original Version 8 expedition is unaffected.'))return;state.scene='landing';render(true)},state.team.length===MODES[state.mode][2],'primary');c.append(a)
 }
}
function toggle(list,k,limit){if(list.includes(k))list.splice(list.indexOf(k),1);else if(list.length<limit)list.push(k);render()}
function statusData(){
 if(state.scene==='setup')return {setup:true,mode:MODES[state.mode][0],pack:state.pack.map(k=>GEAR[k][0]),team:state.team.map(specName)};
 return {setup:false,mode:MODES[state.mode][0],length:LENGTHS[state.length][0],weather:variants[state.variant].name,time:timeLeft(),max:timeBudget(),energy:state.energy,pack:state.pack.map(k=>GEAR[k][0]+(state.spent.includes(k)?' (spent)':'')),team:state.team.map(k=>specName(k)+(state.used.includes(k)?' (used)':'')),goals:[['Researchers',state.helped&&state.crewSafe?'All three accounted for':state.helped?'Jetty researcher mobile; find station crew':state.crewSafe?'Station crew safe; jetty pickup needed':'Not all located'],['Rescue contact',state.contact?'Confirmed':'Not confirmed'],['Beacon',state.beacon?'Lit':'Dark'],['Safe approach',state.route?'Marked':'Unknown'],['Weather warning',state.log?'Recovered':'Missing'],['Boat support',state.boatAlly?'Fishing crew willing to help':'Not yet secured'],['Researcher trust',state.trust?'Researcher shared the log':'Not yet earned'],['Shelter',state.shelter?'Arranged':'Not yet arranged']]};
}
function originalStatus(c,d){c.replaceChildren();c.append(el('h3',d.setup?'Your expedition':'Crew status'),el('p',d.mode+(d.length?' · '+d.length:''),'muted'));if(!d.setup){c.append(el('p','Storm: '+d.weather,'statusline'),el('strong','Rescue window: '+d.time+' / '+d.max+' time blocks'));let m=el('div',null,'meter'),i=el('i');i.style.width=(d.time/d.max*100)+'%';m.append(i);c.append(m,el('p','Crew energy: '+d.energy+' / 3','statusline'));for(let [k,v] of d.goals)c.append(el('div',k+': '+v,'statusline'))}for(let [n,items] of [['Equipment',d.pack],['Specialists',d.team]]){c.append(el('h3',n));let ul=el('ul');(items.length?items:['None selected']).forEach(item=>ul.append(el('li',item)));c.append(ul)}}
const NUDGES={signal:'Look for a channel that satisfies every clue, not just the most obvious one. Cross out any channel that disagrees with a clue.',lookout:'Match the chart to the marker and check whether the tide changes which approach is available.',cargo:'Try pairing the shelter with one load and leaving the other item for the second trip. Check both limits.',finale:'Check what your crew already has: a marked route, a working beacon, contact and a way to collect everyone.'};
function publicModel(){
 let d=enhancedStatusData(statusData());
 if(state.scene==='setup')return {type:'waiting',status:d};
 if(state.scene==='end')return {type:'end',title:ENDINGS[state.ending][0],story:ENDINGS[state.ending][1],history:state.history.slice(),art:FINALE_ART[state.ending],ending:state.ending,map:mapModel(),status:d};
 let s=scene(),lead=leadFor(s);return {type:'scene',scene:state.scene,map:mapModel(),work:puzzleModel(s),objective:OBJECTIVES[state.scene],advanceCost:travelCost(state.scene),contribution:contributionFor(s),huddle:huddleModel(),specialistVoices:specialistModel(),chapter:'Chapter '+(chapters().indexOf(state.scene)+1)+' of '+chapters().length,kind:s.kind,title:s.title,story:s.story,person:s.person,quote:lead.quote,pose:lead.pose,reaction:lastReaction(),task:s.task,clues:s.clues,notice:state.notice,nudge:(state.hints||[]).includes(state.scene)?NUDGES[state.scene]:null,options:s.options.map((o,i)=>({title:state.scene==='finale'&&i===2&&!state.log?'Shelter and wait for the next rescue':o.title,detail:choiceDetail(state.scene,i,o),enabled:o.enabled})),status:d}
}
function share(m){try{localStorage.setItem(DISPLAY,JSON.stringify(m));channel?.postMessage(m)}catch{}}
function showModel(c,m,readOnly=false){
 c.replaceChildren();c.className='card scene';if(m.type==='waiting'){heading(c,'Waiting for the expedition to begin');c.append(el('p','Your facilitator is choosing the mission and supplies.','story'));return}
 if(m.type==='end'){c.classList.add('scene-ending');c.append(el('div','Expedition complete','eyebrow'));heading(c,m.title);c.append(el('p',m.story,'story'));rescueSequence(c,m);let recap=el('details',null,'end-recap');recap.append(el('summary','How our choices shaped the ending'));let ul=el('ul');m.history.forEach(h=>ul.append(el('li',h)));recap.append(ul);c.append(recap);if(!readOnly){let a=el('div',null,'actions');btn(a,'Play a different expedition',null,()=>{let newVariant=(state.variant+1)%variants.length;state=fresh(newVariant);render(true)},true,'primary');btn(a,'Return to adventures',null,()=>location.assign('../index.html'),true,'secondary');c.append(a)}return}
 c.append(el('div',m.chapter,'chapter'),el('p',m.status.time+' time blocks · '+m.status.energy+' energy · '+m.status.pack.filter(x=>!x.endsWith('(spent)')).length+' supplies left','mobile-status'),el('div',m.kind,'label'));heading(c,m.title);c.append(el('p',m.story,'story'));if(m.kind==='Plot twist')c.classList.add('scene-twist');if(m.kind.includes('clue')||m.kind.includes('logic'))c.classList.add('scene-riddle');
 if(m.notice)c.append(el('p',m.notice,'feedback'));
 if(m.map)renderMap(c,m.map,readOnly);
 cast(c,m.person,m.quote,m.pose||'explaining');
 // Keep illustrations and dialogue available, but do not make every extra card a required scroll.
 if(m.reaction||m.contribution){
  const extra=el('details',null,'crew-perspectives');
  extra.append(el('summary','More from the crew'));
  if(m.reaction)cast(extra,m.reaction.key,m.reaction.quote,m.reaction.pose,'cast-reaction');
  if(m.contribution&&m.contribution.key!==m.person)cast(extra,m.contribution.key,m.contribution.quote,m.contribution.pose,'cast-reaction');
  else if(m.contribution)extra.append(el('p',m.contribution.quote,'crew-note'));
  c.append(extra);
 }
 specialistDialogue(c,m.specialistVoices);
 const task=el('div',null,'mission-brief');task.append(el('strong',m.objective||'Your team’s task'));
 if(m.advanceCost)task.append(el('p','Travel costs '+m.advanceCost+' time block'+(m.advanceCost===1?'':'s')+'.','travel-cost'));
 c.append(task);
 if(!m.work&&m.clues.length){let g=el('div',null,'cluegrid');m.clues.forEach(([n,t])=>{let cl=el('div',null,'clue');cl.append(el('strong',n),el('p',t));g.append(cl)});c.append(g)}
 renderHuddle(c,m);
 if(m.nudge)c.append(el('p','Crew hint: '+m.nudge,'feedback'));
 if(m.work){renderPuzzle(c,m,readOnly)}
 else{if(!m.huddle?.enabled)c.append(el('h3','What will you do?'));groupDecisionChoices(c,m,readOnly)}
 if(!readOnly){let d=el('details',null,'facilitator');d.append(el('summary','Coach Sue · Optional facilitator guidance'));
  cast(d,'sue','Give everyone a moment to think. Invite different ideas and choose when the group is ready. Speaking, pointing, drawing and passing are all fine.','thinking');
  d.append(el('p',HUDDLES[m.scene]?.[1]||'Ask the crew to compare their options.'));
  let hint=el('details',null,'private-hint');hint.append(el('summary','Reveal private solution hint'),el('p',scene().hint));d.append(hint);
  if(NUDGES[state.scene]&&!(state.hints||[]).includes(state.scene)){btn(d,'Offer a crew hint',state.mode==='expert'?'Costs one fictional time block.':'No resource cost.',()=>{state.hints??=[];state.hints.push(state.scene);if(state.mode==='expert')cost();render()},true,'secondary')}
  c.append(d)
 }
}
function render(focus=false){
 if(GROUP)return;
 const c=$('game');const same=renderModel?.scene===state.scene&&state.scene!=='setup';const panelSelectors=['.map-box','.crew-perspectives','.facilitator','.private-hint'];const opened=same?panelSelectors.filter(sel=>c.querySelector(sel)?.open):[];c.replaceChildren();c.className='card scene';
 if(state.scene==='setup')setup(c);else showModel(c,publicModel());
 opened.forEach(sel=>{const panel=c.querySelector(sel);if(panel)panel.open=true});
 status($('side'),enhancedStatusData(statusData()));$('pause').hidden=state.scene==='setup'||state.scene==='end';$('restart').hidden=state.scene==='setup';
 if(pause)msg('Checkpoint saved on this device. You can leave and resume later.');else if(focus)msg('');
 store();renderModel=publicModel();if(state.scene!=='setup'||!load())share(renderModel);
 if(focus){window.scrollTo(0,0);let h=$('scene-title');if(h){h.tabIndex=-1;h.focus({preventScroll:true});if(window.innerWidth<=760)c.scrollIntoView({block:'start'})}}
}
function projectView(m){if(!m||!m.status)return;const changed=renderModel?.scene!==m.scene||renderModel?.type!==m.type;const expanded=[...document.querySelectorAll('#game details')].map(d=>d.open);showModel($('game'),m,true);status($('side'),m.status);if(changed)window.scrollTo(0,0);else [...document.querySelectorAll('#game details')].forEach((d,i)=>{if(expanded[i]!==undefined)d.open=expanded[i]});renderModel=m}
function getDisplay(){try{return JSON.parse(localStorage.getItem(DISPLAY))}catch{return null}}
if(GROUP){
 document.body.classList.add('group-screen');projectView(getDisplay()||{type:'waiting',status:{setup:true,mode:'Waiting',pack:[],team:[]}});
 if(channel)channel.onmessage=e=>projectView(e.data);
 window.addEventListener('storage',e=>{if(e.key===DISPLAY)projectView(getDisplay())});
}else{
 $('project').addEventListener('click',()=>{share(publicModel());let url=new URL(location.href);url.searchParams.set('group','1');let w=window.open(url.href,'lost-signal-group');msg(w?'Group display opened. Drag that window to your projector or second screen. It follows this facilitator in the same browser.':'Popup blocked. Allow popups, then select Open group display again.')});
 $('youth').addEventListener('click',()=>{youth=!youth;document.body.classList.toggle('present',youth);$('youth').textContent=youth?'Back to facilitator':'Youth view'});
 $('pause').addEventListener('click',()=>{pause=true;store();render()});
 $('restart').addEventListener('click',()=>{if(confirm('Return to setup? Your current checkpoint stays available until you begin a new expedition.')){state=fresh((state.variant+1)%variants.length);pause=false;render(true)}});
 render();
}
