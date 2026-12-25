const key=location.hash.slice(1),host=window.parent!==window?window.parent:window.opener;
let current=null,channel=null,returning=false;
try{if(key)channel=new BroadcastChannel('group-playground-'+key)}catch{}
function reply(type,revision){const msg={type,key,revision};try{if(host&&key)host.postMessage(msg,location.origin)}catch{}try{channel?.postMessage(msg)}catch{}}
function receive(msg){if(returning)return;if(msg?.type!=='group-playground-content'||msg.key!==key||!msg.state)return;const s=msg.state;if(['title','label','text','detail'].every(k=>typeof s[k]==='string')){render(s);reply('group-playground-ack',msg.revision)}}
if(channel)channel.onmessage=e=>receive(e.data);

const by=id=>document.getElementById(id);
function renderTimer(){
 if(returning)return;
 const t=current?.timer, n=t?Math.max(0,t.endsAt?Math.ceil((t.endsAt-Date.now())/1000):t.remaining):0;
 by('display-timer').hidden=!t||!!current?.blank;
 by('display-clock').textContent=t?(n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Time’s up'):'';
}
function render(s){
 current=s;document.body.classList.toggle('blanked',!!s.blank);
 by('display-title').textContent=s.title;
 by('display-label').textContent=s.label;by('display-label').hidden=!s.label;
 by('display-text').textContent=s.text;by('display-text').hidden=!s.text;
 by('display-detail').textContent=s.detail;by('display-detail').hidden=!s.detail;
 const illustrations={perspective:'Two people sharing a room, one with headphones and one with a book.',space:'Two people leaving comfortable space between their chairs.',support:'A fictional web of support with branches.',machine:'An imaginary panel with choices for support.'};const visual=by('display-visual'),alt=Object.hasOwn(illustrations,s.visual)?illustrations[s.visual]:'';const demo=['demo-clap','demo-dolphin','demo-invisible','demo-parachute'].includes(s.visual)?s.visual:'';visual.hidden=!alt&&!demo;visual.className='skill-illustration audience-visual '+(alt?s.visual:demo?'display-comic '+demo:'');visual.setAttribute('aria-label',alt||(demo?'Illustration of the activity setup':''));
 const list=by('display-items'),items=Array.isArray(s.items)?s.items:[];list.replaceChildren();list.hidden=!items.length;
 for(const item of items){const li=document.createElement('li');li.textContent=(item.selected?'✓ ':'')+item.name;li.classList.toggle('chosen',!!item.selected);if(item.selected)li.setAttribute('aria-label',item.name+', selected');list.append(li)}
 by('audience').classList.toggle('has-items',items.length>0);
 by('audience').classList.toggle('long',s.text.length>125||s.detail.length>160);
 renderTimer();
}
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===host)receive(e.data)});
reply('group-playground-ready');
window.addEventListener('pagehide',()=>reply('group-playground-closed'));
setInterval(renderTimer,250);
const full=by('full-screen');
if(!document.fullscreenEnabled||window.parent!==window)full.hidden=true;
full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}});
document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Exit full screen':'Full screen');


function returnHelp(){
 document.body.classList.remove('blanked');
 by('audience').hidden=true;by('display-timer').hidden=true;by('display-footer').hidden=true;
 by('return-help').hidden=false;
 by('back-facilitator').textContent='Close display';
}
function requestReturn(){
 returning=true;
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 returnHelp();
 reply('group-playground-return');
 try{window.opener?.focus()}catch{}
 try{window.close()}catch{}
}
function onReturnAck(msg){if(msg?.type==='group-playground-return-ack'&&msg.key===key&&returning){try{window.close()}catch{}}}
if(channel)channel.onmessage=e=>{if(returning)onReturnAck(e.data);else receive(e.data)};
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===host)onReturnAck(e.data)});
by('back-facilitator').addEventListener('click',requestReturn);
