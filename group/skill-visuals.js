// Temporary visual rehearsal tools. No participant names, notes, answers or choices stored.
const skillVisuals={
 ig084:{title:'Two needs can both be real',intro:'Two people are sharing a room. One likes music; the other wants quiet.',cards:[['🎧','Person A','Music helps me get started.'],['📖','Person B','I need quiet to concentrate.'],['💬','Try asking','What would work for both of us?'],['🤝','Try a next step','Headphones, separate spaces or taking turns.']]},
 ig082:{image:'space',alt:'Two people at a table leave comfortable space between their chairs.',title:'Ask, listen, respect',intro:'Someone wants more room. Keep the practice at a comfortable distance.',cards:[['💬','Ask','Could you scoot over a bit?'],['👂','Listen','Yep, no problem.'],['🪑','Act','Give them room.'],['✋','Respect','No explanation is needed.']]},
 ig078:{title:'Notice, wonder, check',intro:'A person is sitting off to the side with a book. We can notice the action without deciding how they feel.',cards:[['👀','Notice','They are sitting off to the side.'],['💭','Consider possibilities','Reading, tired, unsure, or enjoying the quiet.'],['💬','Check','Want to join, or are you good there?'],['👌','Respect the answer','Okay. Leave the choice with them.']]},
 ig077:{title:'Pause, choose, try',intro:'A marker has dried out.',cards:[['🖊️','Notice','That didn’t work.'],['✋','Pause','Give me a second.'],['💭','Choose','Ask for another marker or choose a different colour.'],['🔁','Replay','Try another option and compare.']]},
 ig056:{title:'Replay a misunderstanding',intro:'Both people thought the other was bringing supplies.',cards:[['💬','Start','I thought you were bringing them.'],['✋','Freeze','Pause before blaming.'],['🔁','Change one response','Looks like we both thought that.'],['🤝','Try again','Can we use what’s here?']]},
 ig075:{title:'Weather can change',intro:'Someone is arriving at a new group.',cards:[['🌤️','Possibility','Excited or curious'],['🌫️','Possibility','Unsure or overwhelmed'],['🌦️','New event','Someone offers a choice to watch first.'],['💬','Support','Want to watch or join?']]},
 ig076:{title:'Choose your own intensity',intro:'Use a small wave, sound or gesture at a comfortable level.',cards:[['·','1: Tiny','Small finger movement'],['··','2: Small','Small hand gesture'],['···','3: Medium','A comfortable wider gesture'],['✋','Stop or stay','Keep your level, pause or pass.']]},
 ig081:{title:'Same start, different endings',intro:'Two people want to choose the next game.',cards:[['🔀','Take turns','One chooses now, one later.'],['💡','New option','Choose a different game together.'],['⏸️','Pause','Take a break or choose separate roles.'],['💬','Compare','What worked for each person?']]},
 ig083:{title:'Notice an action',intro:'Someone explains a confusing rule.',cards:[['👀','Notice','They explained one rule differently.'],['💬','Say it naturally','Thanks, that makes more sense now.'],['👌','Accept','A nod, thanks or no response are fine.']]},
 ig031:{title:'Connect without pressure',intro:'Ask about a neutral interest.',cards:[['🎨','Ask','Anyone like drawing?'],['👋','Choose','Yes, no, not sure or pass.'],['💬','Follow up','What kinds of things do you like making?'],['🤝','Respect','People can like different things.']]},
 ig093:{title:'Find a Plan B',intro:'A group planned a picnic but it starts raining.',cards:[['🧺','Original plan','Picnic outside'],['🌧️','Change','It starts raining.'],['💭','Options','Move inside, wait or choose another day.'],['🤝','Decide','Find a next step or take a pause.']]},
 ig089:{title:'Agree on a shared budget',intro:'A group has ten imaginary tokens for activities.',cards:[['🎵','Music','4 tokens'],['🎨','Art booth','3 tokens'],['🪑','Quiet corner','2 tokens'],['🤝','Compare','9 tokens total; check everyone’s priorities.']]},
 ig091:{title:'Ask before advising',intro:'The explorer is stuck on a model.',cards:[['💬','Describe','I can’t tell which piece goes next.'],['👂','Ask','Want a hint or a demonstration?'],['💡','Offer','Try one useful suggestion.'],['👌','Check','Did that help, or try something different?']]},
 e013:{title:'Strengths are actions',intro:'The team needs to put together a game.',cards:[['👀','Noticing details','Find a missing piece.'],['💡','Creativity','Think of a different way.'],['🤝','Including others','Offer another role.'],['🔁','Persistence','Try again without blame.']]},
 e021:{title:'Put values into action',intro:'A group wants to play, and someone needs a quieter option.',cards:[['🎲','Fun','Find a game the group enjoys.'],['🪑','Respect','Give a choice of how to join.'],['💬','Both can matter','What would work for you?']]},
 e017:{title:'What does support look like?',intro:'Alex is new to a group. What could make it easier to join?'},
 ig080:{title:'What might help?',intro:'Choose an option that could help the character. Other ideas and passing are welcome.'}
};
const supportChoices=[
 {icon:'🤝',name:'People',what:'Someone who can listen, explain, help with a task, advocate or connect you with the right resource.',examples:'A trusted friend or family member, teacher, staff member, coworker, counsellor or community worker, if appropriate and available.',say:'“I’m not sure how to start. Can you show me the first step?”',do:'Alex asks the group leader for one clear instruction.'},
 {icon:'🪑',name:'Places',what:'A setting that makes something easier or offers room to pause.',examples:'A quieter seat, an approved break area, a library, a classroom support space or another accessible comfortable place.',say:'“Is there somewhere quieter I can sit?”',do:'Alex chooses a seat where watching the group is easier.'},
 {icon:'📋',name:'Things',what:'A tool or resource that makes a task, communication or environment more manageable.',examples:'A visual schedule, written instructions, a checklist, accessible communication tool or approved headphones.',say:'“Could I have the instructions written down?”',do:'Alex uses a printed schedule to see what comes next.'},
 {icon:'💬',name:'Actions',what:'Something you or another person can do to make the next step more manageable.',examples:'Ask a question, break a task into steps, take a break, offer help, listen, or arrange a check-in.',say:'“Can we go through one step at a time?”',do:'Alex pauses and asks one question before joining.'}
];
const calmChoices=['Find a quieter spot','Move or stretch','Take a break','Ask for help getting started','Ask someone to sit with you','Another idea or pass'];
let visualChoice={};
const visualDeck=id=>id==='e017'?supportChoices:null;
function visualChoiceBody(id,index){
 const c=visualDeck(id)?.[index];if(!c)return '<p>Select any card to see what it means and how to practise it. There is no correct answer.</p>';
 return '<h4>'+h(c.name)+'</h4><p>'+h(c.what)+'</p><p><b>Examples:</b> '+h(c.examples)+'</p><div class="visual-dialogue"><b>What someone might say</b><p>'+h(c.say)+'</p><b>What happens next</b><p>'+h(c.do)+'</p></div><button type="button" class="outline" data-visual-share-choice="'+index+'">Show this choice on screen</button>';
}
function visualPracticeMarkup(a,open=false){
 const v=skillVisuals[a.id];if(!v)return '';
 if(a.id==='ig080')return '<div class="calm-share"><button type="button" class="outline" data-visual-share-overview>Show choices on screen</button></div>';
 const deck=visualDeck(a.id),selected=visualChoice[a.id];
 const illustration=v.image?'<div class="skill-illustration '+h(v.image)+'" role="img" aria-label="'+h(v.alt)+'"></div>':'';
 const content=deck?'<div class="visual-map"><div class="map-centre">'+(a.id==='e017'?'Alex needs support':'What might help right now?')+'</div><div class="visual-choice-grid" role="group" aria-label="'+(a.id==='e017'?'Kinds of support':'Calm machine buttons')+'">'+deck.map((c,i)=>'<button type="button" class="visual-choice outline" data-visual-choice="'+i+'" aria-pressed="'+(selected===i)+'">'+h(c.name)+'</button>').join('')+'</div></div><div class="visual-choice-result" id="visual-choice-result" aria-live="polite">'+visualChoiceBody(a.id,selected)+'</div>':
 '<div class="visual-flow">'+v.cards.map(([icon,title,body])=>'<div class="visual-step"><div><b>'+h(title)+'</b><p>'+h(body)+'</p></div></div>').join('')+'</div>';
 return '<details class="extra-panel skill-demo" '+(open?'open':'')+'><summary>See how · '+(deck?'Support map':'Worked example')+'</summary><h3>'+h(v.title)+'</h3>'+illustration+'<p>'+h(v.intro)+'</p>'+content+'<button type="button" class="outline" data-visual-share-overview>Show '+(deck?'choices':'example')+' on screen</button></details>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||!active||!skillVisuals[active.id])return;
 const id=active.id,v=skillVisuals[id],deck=visualDeck(id);
 if(b.dataset.visualChoice!==undefined&&deck){
  const index=Number(b.dataset.visualChoice);if(!deck[index])return;visualChoice[id]=index;
  document.querySelectorAll('[data-visual-choice]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.visualChoice)===index)));
  document.getElementById('visual-choice-result').innerHTML=visualChoiceBody(id,index);
 }
 if(b.hasAttribute('data-visual-share-overview'))showGroupContent(active.title,v.title,v.intro,'',id==='ig080'?calmChoices.map(name=>({name,selected:false})):deck?deck.map(c=>({name:c.name,selected:false})):v.cards.map(([icon,title,body])=>({name:title+': '+body,selected:false})),false,v.image||'');
 if(b.dataset.visualShareChoice!==undefined&&deck){const c=deck[Number(b.dataset.visualShareChoice)];if(c)showGroupContent(active.title,c.name,c.what,c.say+'\n'+c.do,[],false,'')}
});
