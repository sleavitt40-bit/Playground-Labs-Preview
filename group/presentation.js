// Group display shares only explicitly selected, fictional activity content.
// No participant data or session records are sent or stored.
let displayWindow=null, displayKey='', displayChannel=null, popupReady=false, pendingPopup=null, displayRevision=0, lastAck=0;
let displayState={title:'Group Playground',label:'',text:'Ready to play?',detail:'',items:[],timer:null,blank:false};
let displayTimer=null,timerOwner=null,timerShared=false,timerDuration=30,timerSound='silent',timerFinished=false, timerAudio=null,timerSoundError=false;
function prepareTimerAudio(){
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio unavailable');timerAudio=timerAudio||new AC();if(timerAudio.state==='suspended')timerAudio.resume().catch(()=>{timerSoundError=true;updateDisplayTimerLabel()});timerSoundError=false;return true}catch{timerSoundError=true;return false}
}
function playTimerChime(){
 if(!timerAudio||timerAudio.state!=='running'){timerSoundError=true;updateDisplayTimerLabel();return}
 try{const now=timerAudio.currentTime;[523.25,659.25].forEach((freq,i)=>{const osc=timerAudio.createOscillator(),gain=timerAudio.createGain(),t=now+i*.2;osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.20,t+.035);gain.gain.exponentialRampToValueAtTime(.001,t+.28);osc.connect(gain);gain.connect(timerAudio.destination);osc.start(t);osc.stop(t+.3)})}catch{timerSoundError=true;updateDisplayTimerLabel()}
}
function resetTimerForActivity(a){if(timerOwner&&timerOwner!==a?.id)resetTimer()}
function resetTimer(){displayTimer=null;timerOwner=null;timerShared=false;timerFinished=false;timerSoundError=false;displayState={...displayState,timer:null};sendDisplay();updateDisplayTimerLabel()}
function startTimer(a,share){
 if(!a)return;
 timerOwner=a.id;timerFinished=false;timerShared=!!share;timerSoundError=false;
 if(timerSound==='chime')prepareTimerAudio();
 displayTimer={endsAt:Date.now()+timerDuration*1000,remaining:0,sound:timerSound};
 displayState={...displayState,timer:null};sendDisplay();
 if(share)showTimer(a);updateDisplayTimerLabel()
}
function showTimer(a){
 if(!a)return;
 if(!displayTimer||timerOwner!==a.id||timerFinished||displayRemaining()===0){startTimer(a,true);return}
 timerShared=true;showGroupContent(a.title,'Countdown','','');
}
function syncTimer(){displayState={...displayState,timer:timerShared&&active?.id===timerOwner&&displayState.title===active?.title?displayTimer:null};sendDisplay();updateDisplayTimerLabel()}

const inlineDialog=()=>document.getElementById('group-display-dialog');
const inlineOpen=()=>inlineDialog().open;
const displayActive=()=>inlineOpen()||popupReady||!!pendingPopup;
function displayStatus(message){document.querySelectorAll('[data-display-status]').forEach(el=>el.textContent=message);const el=document.getElementById('display-notice');if(el){el.textContent=message;el.hidden=!message;clearTimeout(el.hideTimer);el.hideTimer=setTimeout(()=>el.hidden=true,4200)}}
function renderInline(){
 const d=inlineDialog(),s=displayState;
 d.classList.toggle('inline-blank',!!s.blank);
 for(const [id,value] of Object.entries({title:s.title,label:s.label,text:s.text,detail:s.detail})){
  const el=d.querySelector('[data-inline="'+id+'"]');el.textContent=value||'';el.hidden=!value;
 }
 const visual=d.querySelector('[data-inline="visual"]'),v=s.visual?Object.values(skillVisuals).find(x=>x.image===s.visual):null;const demo=['demo-clap','demo-dolphin','demo-invisible','demo-parachute'].includes(s.visual)?s.visual:'';visual.hidden=!v&&!demo;visual.className='skill-illustration audience-visual '+(v?v.image:demo?'display-comic '+demo:'');visual.setAttribute('aria-label',v?.alt||(demo?'Illustration of the activity setup':''));
 const list=d.querySelector('[data-inline="items"]');list.replaceChildren();const items=s.items||[];list.hidden=!items.length;
 for(const item of items){const li=document.createElement('li');li.textContent=(item.selected?'✓ ':'')+item.name;li.classList.toggle('chosen',!!item.selected);list.append(li)}
 d.classList.toggle('inline-long',s.text.length>125||s.detail.length>160||items.length>0);
 renderInlineTimer();
}
function renderInlineTimer(){
 const d=inlineDialog();if(!d.open)return;const t=displayState.timer;const n=t?Math.max(0,t.endsAt?Math.ceil((t.endsAt-Date.now())/1000):t.remaining):0;
 d.querySelector('[data-inline="timer"]').hidden=!t||!!displayState.blank;
 d.querySelector('[data-inline="clock"]').textContent=t?(n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Time’s up'):'';
}
function sendDisplay(){
 if(inlineOpen())renderInline();
 if(!displayKey||(!popupReady&&!pendingPopup))return;
 const msg={type:'group-playground-content',key:displayKey,state:displayState,revision:++displayRevision};
 try{if(displayWindow&&!displayWindow.closed)displayWindow.postMessage(msg,location.origin)}catch{}
 try{displayChannel?.postMessage(msg)}catch{}
}
function disconnectPopup(close=true){
 clearTimeout(pendingPopup);pendingPopup=null;popupReady=false;displayKey='';lastAck=0;
 try{displayChannel?.close()}catch{}displayChannel=null;
 try{if(close&&displayWindow&&!displayWindow.closed)displayWindow.close()}catch{}displayWindow=null;
}
function closeInlineDisplay(){if(inlineOpen())inlineDialog().close()}
function openInlineDisplay(message='Showing on this screen.'){
 // Explicit same-screen mode always works without a new tab or cross-window messaging.
 if(popupReady||pendingPopup){displayState={...displayState,blank:false};disconnectPopup()}
 const d=inlineDialog();if(!d.open)d.showModal();renderInline();displayStatus(message);
}
function popupMessage(msg){
 if(!displayKey||msg?.key!==displayKey)return;
 if(msg.type==='group-playground-ready'){
  const wasReady=popupReady;clearTimeout(pendingPopup);pendingPopup=null;popupReady=true;
  if(!wasReady){if(inlineOpen())closeInlineDisplay();displayStatus('Second screen connected. Move that window to your projector or extended display.');sendDisplay()}
 }else if(msg.type==='group-playground-ack'){lastAck=Math.max(lastAck,Number(msg.revision)||0)}
 else if(msg.type==='group-playground-return'){
  // The facilitator that opened this window makes its own close attempt.
  try{displayWindow?.postMessage({type:'group-playground-return-ack',key:displayKey},location.origin);displayChannel?.postMessage({type:'group-playground-return-ack',key:displayKey})}catch{}
  try{window.focus()}catch{}
  disconnectPopup(true);displayStatus('Returned to facilitator. Your activity and timer are unchanged.');
 }else if(msg.type==='group-playground-closed'){disconnectPopup(false);displayStatus('Second screen closed. Next item will show on this screen.')}
}
function phoneDisplay(){return /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent)||matchMedia('(max-width: 760px) and (pointer: coarse)').matches}
function openSecondScreen(){
 // Mobile browsers cannot reliably close or activate a separate tab. Keep the running guide in the same tab.
 if(phoneDisplay()){openInlineDisplay('Phone display opened here. Back to facilitator returns to your active guide.');return}
 if(popupReady){try{displayWindow?.focus()}catch{}displayStatus('Second screen connected.');sendDisplay();return}
 if(pendingPopup){displayStatus('Connecting to second screen…');return}
 disconnectPopup();
 displayKey=crypto.randomUUID?.()||Math.random().toString(36).slice(2);displayRevision=0;lastAck=0;
 const url=new URL('group-display.html',location.href);url.hash=displayKey;url.searchParams.set('v','26');
 try{displayChannel=new BroadcastChannel('group-playground-'+displayKey);displayChannel.onmessage=e=>popupMessage(e.data)}catch{}
 try{displayWindow=window.open(url.href,'group-playground-'+displayKey,'popup,width=1100,height=760')}catch{}
 if(!displayWindow){disconnectPopup();openInlineDisplay('New window blocked. Showing on this screen instead.');return}
 displayStatus('Connecting to second screen…');
 pendingPopup=setTimeout(()=>{disconnectPopup();openInlineDisplay('Could not connect to the second screen. Showing here instead.')},2400);
 sendDisplay();
}
function showGroupContent(title,label,text,detail='',items=[],forceInline=false,visual=''){
 displayState={title,label,text,detail,items,visual,timer:timerShared&&active?.id===timerOwner&&active?.title===title?displayTimer:null,blank:false};
 if(forceInline||(!popupReady&&!pendingPopup))openInlineDisplay();else{
  sendDisplay();displayStatus(popupReady?'Sent to second screen.':'Connecting to second screen…');
  const rev=displayRevision,key=displayKey;
  if(popupReady)setTimeout(()=>{if(displayKey===key&&popupReady&&lastAck<rev){disconnectPopup();openInlineDisplay('Second screen stopped responding. Showing here instead.')}},1800);
 }
 updateDisplayTimerLabel();
}
function audienceIntro(a){
 const adapted=selectedAdapt(a);if(adapted)return {title:a.title,label:adapted.title,text:adapted.cue,detail:'',items:[],visual:'',timer:timerShared&&timerOwner===a.id?displayTimer:null,blank:false};
 const comic=comics[a.id],showImage=document.getElementById('display-illustration')?.checked;
 const intro=({i1:'Sit or stand in a circle. Send a clap, wave or quiet signal to the next person.',i4:'Choose a volunteer. Agree on a positive signal and use it to guide the volunteer.',ig016:'Mime using an imaginary object. Others may guess, describe or pass.',e007:'Hold the parachute low and still. Together, gently tilt it toward the target.',e010:'Hold the parachute low and still. Guide the soft ball between the targets.'})[a.id]||pilotSteps(a)[0]?.say||'Watch a quick demonstration, then choose how you want to join.';
 const visual=showImage&&comic?'demo-'+comic.sheet:'';
 return {title:a.title,label:'Let’s play',text:intro,detail:'',items:[],visual,timer:timerShared&&timerOwner===a.id?displayTimer:null,blank:false};
}
function showActivity(a){const s=audienceIntro(a);showGroupContent(s.title,s.label,s.text,s.detail,[],false,s.visual)}
function showGroupPrompt(a){const value=gamePromptState[a.id]?.current;if(value)showGroupContent(a.title,gamePrompts[a.id]?.[0]||'Prompt',value)}
function showAdventureContent(a){
 if(!a.adventure||!labState)return;
 const z=a.adventure,l=labState;
 if(z.kind==='theme'){showGroupContent(a.title,l.twist?'Surprise twist':'Mission',l.twist||l.mission,'Location: '+l.location+' · Roles: '+z.roles.join(' · '));return}
}
function displayRemaining(){if(!displayTimer)return 0;return Math.max(0,displayTimer.endsAt?Math.ceil((displayTimer.endsAt-Date.now())/1000):displayTimer.remaining)}
function updateDisplayTimerLabel(){
 const running=!!displayTimer&&timerOwner===active?.id,remaining=running?displayRemaining():0;
 const label=running?(remaining?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'Time’s up'):'Ready';
 document.querySelectorAll('[data-display-clock]').forEach(el=>el.textContent=label);
 document.querySelectorAll('[data-display-action="pause"]').forEach(el=>{el.disabled=!running||!remaining;el.textContent=running&&!displayTimer.endsAt?'Resume':'Pause'});
 document.querySelectorAll('[data-display-action="timer"]').forEach(el=>{el.textContent=running&&remaining?'Restart timer':'Start timer'});
 document.querySelectorAll('[data-display-action="show-timer"]').forEach(el=>el.textContent=running&&remaining?'Show timer on screen':'Start & show timer');
 document.querySelectorAll('[data-display-action="reset"]').forEach(el=>el.disabled=!running);
 const note=document.getElementById('timer-status');if(note){const t=timerSoundError?'Sound unavailable on this device. The visual timer still works.':running?(remaining?(displayTimer.endsAt?'Timer running':'Paused'):'Finished'):'Choose a duration and end sound.';if(note.textContent!==t)note.textContent=t}
}
function timerMarkup(a){
 const running=displayTimer&&timerOwner===a.id;const durations=[[15,'15 seconds'],[30,'30 seconds'],[60,'1 minute'],[120,'2 minutes'],[180,'3 minutes'],[300,'5 minutes'],[600,'10 minutes']];
 return '<details class="presentation-panel timer-panel" '+(running?'open':'')+'><summary>Timer <span class="meta">Optional · <span data-display-clock>Ready</span></span></summary><p>Start a private countdown, or show it to the group. Choose a sound only if everyone is comfortable with it.</p><div class="timer-fields"><div><label for="display-duration">Duration</label><select id="display-duration">'+durations.map(([v,n])=>'<option value="'+v+'" '+(v===timerDuration?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div><label for="timer-sound">End sound</label><select id="timer-sound"><option value="silent" '+(timerSound==='silent'?'selected':'')+'>Silent</option><option value="chime" '+(timerSound==='chime'?'selected':'')+'>Gentle chime</option></select></div></div><button type="button" class="outline timer-preview" data-display-action="preview-sound">Preview chime</button><div class="timer-face" data-display-clock aria-live="off">Ready</div><div class="presentation-actions timer-buttons"><button class="primary" data-display-action="timer">Start timer</button><button class="outline" data-display-action="show-timer">Start &amp; show timer</button><button class="outline" data-display-action="pause" disabled>Pause</button><button class="outline" data-display-action="reset" disabled>Reset</button></div><p class="meta" id="timer-status" role="status">Choose a duration and end sound.</p></details>';
}
function presentationMarkup(a){
 const qs=(a.debrief||[]);return '<details class="presentation-panel"><summary>Group display <span class="meta">Optional</span></summary><p>Show participant-facing instructions or questions. Coach Sue help and facilitator notes stay private. Use an extended display for a projector.</p>'+(phoneDisplay()?'<p class="meta">On phones, the second-screen button opens the display here so you can return safely to your guide. Use a laptop for a separate projector window.</p>':'')+''+(comics[a.id]&&!selectedAdapt(a)?'<label class="display-option"><input type="checkbox" id="display-illustration"> Include setup illustration</label>':'')+'<div class="presentation-actions"><button class="primary" data-display-action="here">Show on this screen</button><button class="outline" data-display-action="second">Open second screen</button><button class="outline" data-display-action="blank">Blank screen</button></div>'+(qs.length?'<label for="display-question">Discussion question</label><div class="presentation-actions"><select id="display-question">'+qs.map((q,i)=>'<option value="'+i+'">'+h(q)+'</option>').join('')+'</select><button class="outline" data-display-action="reflection">Show question</button></div>':'')+'<p class="meta" data-display-status role="status">'+(popupReady?'Second screen connected.':inlineOpen()?'Showing on this screen.':'')+'</p></details>'+timerMarkup(a);
}
document.addEventListener('change',e=>{if(e.target.id==='display-duration')timerDuration=Number(e.target.value)||30;if(e.target.id==='timer-sound'){timerSound=e.target.value;if(timerSound==='chime')prepareTimerAudio();else timerSoundError=false;if(displayTimer&&timerOwner===active?.id&&!timerFinished){displayTimer={...displayTimer,sound:timerSound};syncTimer()}updateDisplayTimerLabel()}});
function sharePromptMarkup(a){return '<button class="outline" data-display-action="prompt" '+(gamePromptState[a.id]?.current?'':'disabled')+'>Show prompt on group display</button><p class="meta">Keep guessing-game answers private until you want to reveal them.</p>'}
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===displayWindow)popupMessage(e.data)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-display-action]');if(!b||b.disabled)return;
 const action=b.dataset.displayAction,a=active;
 switch(action){
 case 'activity':if(a)showActivity(a);break;
 case 'here':if(a){disconnectPopup();displayState=audienceIntro(a);openInlineDisplay()}break;
 case 'second':if(a){displayState=audienceIntro(a);openSecondScreen()}break;
 case 'prompt':if(a)showGroupPrompt(a);break;
 case 'tool':if(a&&toolOutputs[b.dataset.displayTool])showGroupContent(a.title,activityToolNames[b.dataset.displayTool]||'Cue',toolOutputs[b.dataset.displayTool]);break;
 case 'deck':if(promptCurrent)showGroupContent('Prompt deck',$('prompt-category').value,promptCurrent);break;
 case 'adventure':if(a)showAdventureContent(a);break;
 case 'reflection':if(a){let q=a.debrief[Number($('display-question').value)];if(q)showGroupContent(a.title,'Let’s reflect',q,'Share if you wish, or pass.')}break;
 case 'blank':displayState={...displayState,blank:true};if(!displayActive())openInlineDisplay('Display is blank.');else sendDisplay();displayStatus('Display is blank. Select something to show next.');break;
 case 'timer':startTimer(a,false);break;
 case 'show-timer':showTimer(a);break;
 case 'preview-sound':if(prepareTimerAudio()){Promise.resolve(timerAudio.resume()).then(()=>playTimerChime()).catch(()=>{timerSoundError=true;updateDisplayTimerLabel()})}break;
 case 'pause':if(displayTimer&&timerOwner===a?.id&&displayRemaining()){const rem=displayRemaining();displayTimer={...displayTimer,endsAt:displayTimer.endsAt?null:Date.now()+rem*1000,remaining:rem};syncTimer()}break;
 case 'reset':resetTimer();break;
 case 'close-inline':closeInlineDisplay();break;
 }
});
document.getElementById('group-display-dialog').addEventListener('close',()=>displayStatus(popupReady?'Second screen connected.':'Returned to facilitator.'));
setInterval(()=>{if(displayTimer?.endsAt&&displayRemaining()===0&&!timerFinished){timerFinished=true;displayTimer={...displayTimer,endsAt:null,remaining:0};if(displayTimer.sound==='chime')playTimerChime();syncTimer()}updateDisplayTimerLabel();renderInlineTimer();if(popupReady&&!displayChannel&&displayWindow?.closed){disconnectPopup(false);displayStatus('Second screen closed. Next item will show here.')}},500);
