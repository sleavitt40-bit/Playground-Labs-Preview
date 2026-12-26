'use strict';
/* Existing artwork is displayed unchanged. The two teams are independent. */
const SPECIALISTS={
 doctor:{name:'Morgan',role:'Doctor',personality:'Grounded, caring and protective',assist:'First aid and caring for people.',pos:0,lines:{injury:'Let me check on our researcher. What would help them feel safe enough to move?',storm:'Before we make our next move, who still needs help?'}},
 engineer:{name:'Alex',role:'Engineer',personality:'Inventive, enthusiastic and a little stubborn',assist:'Repairs, tools and inventive solutions.',pos:20,lines:{station:'Give me a broken machine and I’m happy. Let’s work out how these parts connect.',cargo:'Look at those brackets. What could fit without getting jammed?'}},
 teacher:{name:'Sam',role:'Teacher',personality:'Curious, patient and perceptive',assist:'Making sense of information and explaining ideas.',pos:40,lines:{signal:'Let’s ask three people to each notice a different part of the signal. Which settings fit all the evidence?',negotiation:'What does the other crew need? Let’s hear their side before making our offer.'}},
 comedian:{name:'Charlie',role:'Comedian',personality:'Playful, quick-witted and full of surprises',assist:'Quick thinking, improvisation and keeping spirits up.',pos:60,lines:{signal:'If this radio starts speaking in static, I have a backup idea. But let’s see if we can get it right first!',storm:'A giant wave and a broken radio? Terrible comedy venue. What could we use to get their attention?'}},
 guide:{name:'Quinn',role:'Wilderness guide',personality:'Adventurous, practical and independent',assist:'Navigation, terrain and outdoor know-how.',pos:80,lines:{crossing:'The quick route looks tempting, but I can help read the terrain. What are we noticing about the two routes?',lookout:'I can check the landing if you want, but the chart and tide report are worth comparing first.'}},
 scientist:{name:'Taylor',role:'Scientist',personality:'Analytical, observant and inquisitive',assist:'Observation, investigation and scientific reasoning.',pos:100,lines:{cargo:'We have three loads and two trips. Which combinations fail the constraints? Test the possibilities.',lookout:'The chart depth alone isn’t the whole story. What information changes it?',storm:'The warning is valuable evidence. What do you want to protect before this storm hits?'}}
};
const HUDDLES={
 landing:['What should we investigate first, and why?','Ask one person for a benefit and another for a possible downside.'],
 injury:['How do we balance helping someone now and reaching the others?','Invite one person to look at supplies, another at the time window. What would each plan leave us needing?'],
 signal:['What do all the signal clues tell us when combined?','Give different people a clue to inspect. Ask them to compare, not shout a channel name.'],
 crossing:['Which route protects people and preserves the resources we might need later?','Ask two volunteers to explain different routes. Consider a backup before deciding.'],
 station:['Repair the beacon or shelter first? What is the trade-off?','Assign each module a volunteer, or let people point. Ask the crew to explain the order.'],
 cargo:['How can all three items travel in just two trips?','Give each item a spokesperson or point to it. Compare both load totals and the incompatible brackets.'],
 negotiation:['What offer works for our crew AND the fishing crew?','Invite one person to represent each crew. Ask what both sides could agree on.'],
 lookout:['What evidence makes a cove safe for the boat?','Ask someone to check the chart and someone else the tide report. Compare them before choosing.'],
 storm:['What should we protect first, given the resources we actually have?','Invite different priorities: people, time, warning, contact. Combine ideas if possible.'],
 finale:['Which available rescue plan gets everyone home?','Ask someone to check the researchers, someone to check time and route, and someone to check contact and backup.']
};
function specName(k){const s=SPECIALISTS[k];return s?s.name+' · '+s.role:PROS[k][0]+' (original specialist)'}
function specialistPortrait(k){let s=SPECIALISTS[k],p=el('img',null,'specialist-portrait');p.src='../../../visual/art/'+s.name.toLowerCase()+'.webp';p.alt=s.name+' the '+s.role;p.width=160;p.height=160;p.decoding='async';return p}
function specialistRoster(c){
 const d=el('details',null,'specialist-poster');d.append(el('summary','Meet the six specialists'));const grid=el('div',null,'pl-spec-roster');for(const k of Object.keys(SPECIALISTS)){const f=el('figure');f.append(specialistPortrait(k),el('figcaption',specName(k)));grid.append(f)}d.append(grid);c.append(d)
}
function recruitmentCard(g,k,selected,enabled,fn){
 const s=SPECIALISTS[k],b=select(g,s.name+' · '+s.role,s.personality+' · '+s.assist,selected,fn,enabled);b.prepend(specialistPortrait(k));b.classList.add('specialist-select');return b
}
function specialistModel(){return state.team.filter(k=>SPECIALISTS[k]?.lines[state.scene]).map(k=>({key:k,used:state.used.includes(k),quote:SPECIALISTS[k].lines[state.scene]}))}
function specialistDialogue(c,model){
 if(!model?.length)return;
 const section=el('section',null,'specialist-voices');section.append(el('h3','Specialist perspectives'));
 for(const item of model){const s=SPECIALISTS[item.key];if(!s)continue;const row=el('article',null,'specialist-voice'),body=el('div');body.append(el('strong',s.name+' · '+s.role),el('p',item.used?'My assist is used, but I can still listen to the crew’s ideas.':item.quote),el('small',item.used?'Assist used':'Assist available'));row.append(specialistPortrait(item.key),body);section.append(row)}
 c.append(section)
}
function groupMode(){return state.huddleMode!=='solo'}
// The huddle is conversation, not a required series of interactions.
// Old saved huddle stages are harmless and are no longer used to gate choices.
function huddleModel(){return {enabled:groupMode(),prompt:HUDDLES[state.scene]?.[0]||''}}
function huddleReady(){return true}
function renderHuddle(c,m){
 if(!m.huddle?.enabled)return;
 const box=el('section',null,'crew-huddle');
 box.append(el('h3','Crew Huddle'),el('p',m.huddle.prompt,'huddle-prompt'));
 c.append(box)
}
function groupDecisionChoices(c,m,readOnly){
 const g=el('div',null,'choices');
 m.options.forEach((o,i)=>{
  if(readOnly){const b=el('div',null,'choice'+(o.enabled===false?' unavailable':''));b.append(el('strong',o.title));if(o.detail)b.append(el('span',o.detail));g.append(b)}
  else btn(g,o.title,o.detail,()=>commitOption(i),o.enabled!==false);
 });c.append(g)
}
