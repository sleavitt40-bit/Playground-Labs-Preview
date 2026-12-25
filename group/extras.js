// Activity-specific extras. All running-session state is temporary and contains no free text.
let labState=null, promptCurrent='', toolOutputs={}, ricePage=0;
const pickFrom=a=>a[Math.floor(Math.random()*a.length)];
const shuffled=a=>[...a].sort(()=>Math.random()-.5);
function resetExtras(){visualChoice={};labState=null;toolOutputs={};ricePage=0;comicPage=0;resetTimerForActivity(active)}
function toolMarkup(a){
 const tools=(a.tools||[]).filter(t=>activityToolDecks[t]?.length);
 if(!tools.length)return '';
 return '<details class="extra-panel" open><summary>Activity tools</summary>'+tools.map(t=>'<div class="tool-line"><div><b>'+h(activityToolNames[t]||t)+'</b><p aria-live="polite">'+h(toolOutputs[t]||'Ready when you are.')+'</p></div><button class="outline" data-draw-tool="'+h(t)+'">Draw cue</button><button class="outline" data-display-action="tool" data-display-tool="'+h(t)+'" '+(toolOutputs[t]?'':'disabled')+'>Show cue</button></div>').join('')+'</details>';
}
function adventureMarkup(a){if(!a.adventure)return '';const z=a.adventure;if(!labState)return '<div class="extra-panel"><h3>Play this adventure</h3><p>Draw a fresh fictional mission. Choose together; nothing is recorded in your toolkit except the activity if you save it.</p><button class="primary" id="adventure-start">Start adventure</button></div>';
 const l=labState;
 if(z.kind==='theme')return '<div class="extra-panel"><h3>Adventure mission</h3><p class="meta">Location</p><p>'+h(l.location)+'</p><p class="meta">Suggested roles</p><p>'+h(z.roles.join(' · '))+'</p><p class="meta">Optional imaginary props</p><p>'+h(z.props.join(' · '))+'</p><p class="meta">Mission</p><p class="adventure-event">'+h(l.mission)+'</p><p class="meta">Surprise twist</p><p>'+h(l.twist||'Reveal only if your group is ready.')+'</p><div class="item-actions"><button class="outline" id="adventure-mission">Draw mission</button><button class="outline" id="adventure-twist">Reveal twist</button><button class="outline" id="adventure-start">New setup</button><button class="outline" data-display-action="adventure">Show mission on group display</button></div></div>';
}
function startAdventure(){const z=active?.adventure;if(!z)return;if(z.kind!=='theme')return;labState={location:pickFrom(z.locations),mission:pickFrom(z.missions),twist:''};renderDetail()}
const riceCaptions=[
 ['Gather materials','Use a shallow bowl of rice, 20 clips and a collection cup only with program approval. Otherwise use large soft tokens hidden in fabric. Set a stable tabletop partition.','setup','0% 0%'],
 ['Arrange the roles','Seat the guide where they can see the tray, and the finder where the partition hides it. Eyes stay open. Agree on a stop signal and practise one object.','setup','100% 0%'],
 ['Round 1: Rushed','Staff model a brief neutral rushed cue: “Try the left. Quickly.” No insults, shouting or forced participation.','rounds','100% 0%'],
 ['Round 2: Vague','Model “Maybe somewhere over there?” Let the finder pause or ask for clarification.','rounds','0% 100%'],
 ['Round 3: Clear and respectful','Model “Try near the front edge of the bowl. Take your time. Would another clue help?” Give one direction at a time.','setup','0% 100%'],
 ['Debrief','Collect all materials. Compare how the clues worked, not how the people performed. Invite a reflection or pass.','setup','100% 100%']
];
function demoMarkup(a){if(comics[a.id])return comicMarkup(a);if(!a.demo)return '';if(a.demo==='illustrated'){const x=riceCaptions[ricePage];return '<details class="extra-panel" open><summary>See how: Coach Sue illustrated guide</summary><p class="meta">Step '+(ricePage+1)+' of '+riceCaptions.length+'</p><h3>'+h(x[0])+'</h3><div class="rice-panel" role="img" aria-label="'+h(x[1])+'" style="background-image:url(images/communication-sue-'+x[2]+'.webp);background-position:'+x[3]+'"></div><p>'+h(x[1])+'</p><div class="step-buttons"><button class="outline" id="rice-back" '+(!ricePage?'disabled':'')+'>Back</button><button class="primary" id="rice-next" '+(ricePage===riceCaptions.length-1?'disabled':'')+'>Next illustration</button></div></details>'}return '<p class="meta">Use the activity instructions above to demonstrate the steps.</p>'}
function renderPrompts(){const k=$('prompt-category')?.value||Object.keys(promptDecks)[0];if(!promptCurrent)promptCurrent=pickFrom(promptDecks[k]);$('prompt-result').textContent=promptCurrent}
