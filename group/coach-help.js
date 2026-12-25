// Coach Sue's in-the-moment facilitation help. No participant input or history is stored.
const coachSituations=[
 {key:'quiet',label:'Nobody wants to join',say:'“You can watch, help, join later or pass. I’ll show you one way to start.”',base:'Model one low-pressure turn with a willing partner or by yourself. Offer a way to watch without being singled out. If nobody joins, change the activity or close without treating it as a failure.'},
 {key:'silly',label:'The group is getting too silly',say:'“I love the energy. Let’s pause and try one slower round together.”',base:'Keep the playfulness but interrupt unsafe or disruptive actions. Bring back one clear rule and an agreed start/stop cue. If it is not workable, switch to a familiar, quieter activity.'},
 {key:'overwhelmed',label:'Someone seems overwhelmed',say:'“We can pause. You don’t have to keep playing.”',base:'Pause or stop. Reduce demands, noise and movement where possible. Use fewer words, offer one choice at a time, allow processing time and do not require an immediate response or explanation. Follow your setting’s support and safety procedures. If there is an immediate safety concern, stop the activity and get appropriate staff help.'},
 {key:'confused',label:'The instructions aren’t landing',say:'“Let me show you instead. We’ll try just one part together.”',base:'Stop explaining the whole game. Model one complete, short round and use concrete language or a visual cue. Invite a practice round; do not put someone on the spot to prove they understood.'},
 {key:'finished',label:'We finished sooner than expected',say:'“That worked! Would you rather try one small change, play something familiar, or finish here?”',base:'A short successful group is still worthwhile. Offer one variation, repeat a familiar activity or move to the closing ritual instead of filling every minute.'},
 {key:'debrief',label:'Nobody answers the debrief',say:'“You don’t need to talk about it. You can point, show me, think quietly, or pass.”',base:'Wait a moment. Ask about the activity rather than personal experiences. Offer an optional concrete choice, gesture, or example; accept silence and close warmly.'},
 {key:'conflict',label:'Someone is being mocked or excluded',say:'“Let’s stop for a moment. We can laugh with each other, not at someone. Everyone gets a choice here.”',base:'Interrupt mocking, blaming or exclusion without making the targeted person explain themselves. Name the harmful behaviour, set a clear boundary, and check in privately if appropriate. Offer participation choices to everyone; do not ask the targeted person to leave or change roles to solve the problem. If the behaviour continues, pause or end the activity and follow program procedures.'}
];
// Each profile contains seven practical responses in the situation order above.
// Game-specific profiles override collection-level coaching for commonly used or distinctive activities.
const coachProfiles={
 supportWeb:[
 'Use Alex as a fictional character. Show the People and Things cards and invite a choice or a pass.',
 'Return to the four branches. Pick just one fictional problem and compare two kinds of help.',
 'Pause; no one needs to disclose a real support network or explain why help is hard to access.',
 'Open See how, choose People, read the sample request and model the response. Then choose another branch together.',
 'Try a backup: the first helpful person is busy. Who or what else might help Alex?',
 'Ask which branch matched Alex’s situation. Participants can point, offer a reason or pass.',
 'Stop any comments about someone’s actual support network. Use fictional examples only and respect each person’s choices.'
 ],
 calmMachine:[
 'Model choosing one option for a fictional character. Invite pointing, watching or passing rather than sharing feelings.',
 'Pause and return to one simple situation. Try one choice at a time without making anyone perform.',
 'Stop the activity; offer space or a break. Do not demand that someone use a strategy or report a feeling.',
 'Read the example in the instructions and model both roles before drawing a situation.',
 'Try a different fictional situation or explore what happens if a first option is not available.',
 'Ask which choice might fit the character and why. There is no universal answer, and passing is fine.',
 'Stop anyone insisting that another person should use a particular strategy. The person asking for help chooses.'
 ],
 perspectivePractice:[
 'Offer fictional roles, or read both sides of the example yourself. Participants may watch or pass.',
 'Pause the role-play, assign one short turn per role, and keep the discussion about the scenario.',
 'End the scene if needed. Do not reenact real personal conflicts or ask learners to defend a viewpoint.',
 'Model each viewpoint from the visual example, then practise asking a question without assuming the answer.',
 'Draw a different shared-space situation and try a different next step.',
 'Ask which question helped each person understand the other; understanding does not require agreement.',
 'Stop insults or pressure to compromise on a boundary. Look for options that respect both people’s safety and choice.'
 ],
 boundaries:[
 'Play both roles with two objects. Let the group choose a line or watch. Do not ask anyone to demonstrate their own boundaries.',
 'Pause. Remind the group that when someone says stop, we stop. Return to using objects or talking through a scenario.',
 'Give actual space immediately. Let the person step out or watch. Do not ask them to explain why.',
 'Model: “Can you scoot over a bit?” “Yep, no problem.” Then show the movement away with objects. Ask participants to try their own wording.',
 'Draw another everyday situation, or practise responding when someone changes their mind.',
 'Ask what the second person did after the request. A gesture or pointing to an answer counts.',
 'Stop any real crowding or ridicule at once. Restore space and offer a different role or end the activity. Never make someone prove their discomfort.'
 ],
 scenes:[
 'Offer to play both sides of a short fictional scene, then invite a narrator or prompt chooser.',
 'Pause the scene. Remove extra twists; give the actors one ordinary task and a short turn.',
 'End the scene without requiring a final line. Offer a narrator, observer or quiet break later if wanted.',
 'Show a two-line scene with a clear location, character and goal. Restart with only those three details.',
 'Replay the same scene with one new fictional goal, or use a fresh scene prompt.',
 'Ask “Was it easier with a clear setting or an open one?” A gesture or pass is enough.',
 'Stop the scene if characters become imitations of real participants. Use fictional characters and neutral situations.'
 ],
 warmup:[
 'Start the first turn yourself. Let people join the sequence later or observe from the edge.',
 'Restart with one slow, predictable cue. Keep it cooperative, not a contest for speed.',
 'Stop the sequence and allow quiet observation. Do not require eye contact, speaking or movement.',
 'Show the cue and its response with a willing staff partner before inviting the group.',
 'Repeat the same warm-up or offer one change in direction or pace, only if the group wants it.',
 'Ask “Which cue made it easier to follow?” Model one example or accept a pass.',
 'Remove elimination or spotlight pressure. Reset the whole group together without pointing out mistakes.'
 ],
 story:[
 'Begin the fictional story yourself; invite one word, a written idea or a choice between two prompts.',
 'Slow the turn order. Keep each contribution short and bring the story back to its current situation.',
 'Pause the story; let someone observe, write privately or skip their turn without explanation.',
 'Model the first two turns so the next player knows exactly how to build on the previous idea.',
 'Give the story one optional extra chapter or draw a new opening. A completed story can simply end.',
 'Ask “Which detail helped our story grow?” Offer an example from the story, not from anyone’s life.',
 'Redirect jokes about real people into fictional characters or objects. Reinforce building on ideas without judging people.'
 ],
 props:[
 'Offer two safe props or imaginary objects. Staff model a short example; watching counts.',
 'Put spare props aside, keep one item in use, and make the next turn a short demonstration.',
 'Set props down in a clear area. Offer a non-touch or observer role instead of asking someone to continue.',
 'Demonstrate how to use one item from start to finish before offering another choice.',
 'Give the same prop a new fictional purpose, or invite one final short turn.',
 'Ask “Which object sparked an idea?” Participants can point to it or pass.',
 'Use props as fictional objects, not as a way to imitate or tease someone. Offer alternate roles.'
 ],
 movement:[
 'Demonstrate one small seated gesture. Offer standing, seated, describing or watching.',
 'Stop the movement briefly. Return to personal space, small gestures and a predictable cue.',
 'Stop moving and make room. Offer stillness, a quiet break or observation without drawing attention.',
 'Show one move slowly, then model the response. Offer a visual cue instead of extra verbal instructions.',
 'Repeat the movement at a different comfortable speed or let someone volunteer to choose a new one.',
 'Ask “Which movement was easier to follow?” Demonstrating or pointing is enough.',
 'Keep movements self-directed; stop mock imitation, contact or crowding. Give everyone comfortable personal space.'
 ],
 expression:[
 'Use a fictional character or neutral sound instead of asking anyone to show a real feeling.',
 'Reduce the volume, speed and number of cues. Keep expressions fictional and playful.',
 'Stop the expressive activity. Do not ask for a feeling label or personal disclosure; offer quiet space.',
 'Show one fictional example and offer a choice of gesture, drawing or description.',
 'Try a different fictional emotion only by choice, or finish with a familiar quiet transition.',
 'Ask “Which version of the fictional expression felt easier to play?” Passing is fine.',
 'Avoid interpreting or commenting on another person’s real emotions. Keep discussion focused on fictional examples.'
 ],
 teamwork:[
 'Model the first step. Offer planner, materials helper, tester or observer roles without requiring everyone to build.',
 'Pause and put materials down. Agree on one small shared target and one next turn before restarting.',
 'Stop the challenge and set materials safely aside. Offer a quieter alternative or a break, without asking someone to explain.',
 'Show a small test version with one or two materials. Explain the goal in a single sentence and demonstrate a turn.',
 'Offer a change in the plan or repeat the task with a smaller challenge, without introducing a time pressure unless everyone wants it.',
 'Ask “What made our shared plan work?” Invite a choice such as clear cues, patience or trying a new idea.',
 'Stop blaming for a failed attempt. Separate the task from the person, invite roles by choice and reset with a cooperative goal.'
 ],
 communication:[
 'Demonstrate both roles with another staff member. Offer guide, receiver, observer or clarification helper by choice.',
 'Pause the exchange, reduce the number of speakers and give one clear instruction at a time.',
 'Stop the exchange. Remove any partition if requested; offer a quiet pause and no further role-play.',
 'Model a single message, then show a possible response or clarification question before restarting.',
 'Try one new communication method or swap roles only if participants want to.',
 'Ask “Which cue was clearer?” Let the group choose between two example phrases rather than share private experiences.',
 'Pause any personal criticism. Compare the clarity of messages rather than the ability or personality of a participant.'
 ],
 rhythm:[
 'Begin with one quiet repeating signal; invite people to join at their own pace or watch.',
 'Stop on the agreed cue. Restart with a smaller, quieter rhythm and no speed challenge.',
 'Stop the sounds and movement. Allow silence or a quiet break instead of asking the person to match the rhythm.',
 'Model two cycles of the same pattern. Add only one cue at a time, with a visual or silent alternative.',
 'Repeat a familiar pattern or invite a willing rhythm leader to choose a single new signal.',
 'Ask “What helped us stay together?” Let people show a cue or choose between slow and fast.',
 'Do not call out people who miss the beat. Reset the rhythm together and let anyone pause or pass.'
 ],
 reflection:[
 'Offer a fictional character or general example. No one has to disclose a personal story or value.',
 'Return to one neutral example and shorter turns. Keep discussion focused on ideas instead of individuals.',
 'Pause the reflection. Do not ask for disclosures or try to interpret the person’s response. Offer a different role or close.',
 'Model using a pretend character. Give two example responses and let people choose, draw or pass.',
 'Offer a second fictional scenario or end with an optional single word or gesture.',
 'Ask a neutral choice question about the fictional example. Accept private reflection, silence or passing.',
 'Stop judgments about someone’s values, identity or experiences. Return to the fictional example or end the discussion.'
 ],
 art:[
 'Offer a sample first mark or two colours. Participants can make their own piece, help arrange materials or watch.',
 'Pause passing materials; simplify to one mark, line or shape at a time and leave space for others.',
 'Set materials down if needed. Offer a quiet break, personal workspace or the option to stop without showing the work.',
 'Demonstrate one small mark or fold on a separate practice page, then invite the first optional step.',
 'Offer a new pattern or an optional detail. It is fine to leave artwork unfinished or private.',
 'Ask “Was there a colour or shape you enjoyed using?” No artwork has to be shown.',
 'Stop comparisons or comments about artistic skill. Let everyone keep their work private or choose a new role.'
 ],
 solo:[
 'Model a brief fictional example. Offer drawing, speaking quietly, writing for oneself or observing instead.',
 'Shorten the task to one prompt and a short optional response. Make space for quiet individual work.',
 'Let the person put the task aside. Do not require recording or sharing anything personal.',
 'Provide one sample response and one easy starting cue. Invite an alternative way to respond.',
 'Draw a different fictional prompt or finish the existing idea without adding a performance demand.',
 'Ask “Which prompt was easier to start?” A private answer or pass is fine.',
 'Keep sharing optional; no rating voices, drawings or performances. Use fictional rather than personal content.'
 ],
 adventure:[
 'Introduce the mission in one sentence. Offer a choice of two actions, with staff reading or narrating the story.',
 'Pause the imaginary story, skip extra twists and agree on one next action. Avoid turning it into a competition.',
 'Pause or end the fictional mission; remove intense twists. Offer a quieter activity or a break.',
 'Read only the current scene and model what choosing a route looks like. Save future complications for later.',
 'Play an optional epilogue or draw a new mission. Do not add a setback just to use up time.',
 'Ask “Which choice changed the story?” Let people point to a fictional supply or say pass.',
 'Stop personal insults or pressure to agree. Invite alternative fictional choices and combine ideas where possible.'
 ],
 parachute:[
 'Staff demonstrate small, slow fabric movements. Invite a stationary signal keeper or observer role.',
 'Use the agreed stop cue, lower the fabric safely and wait. Remove extra foam pieces. Restart only with stationary positions and comfortable small movements.',
 'Stop the game, lower the fabric safely and leave a clear path away from the group. No one goes underneath the fabric. Offer a quiet pause.',
 'Show a single low wave with no objects. Demonstrate the stop cue and the agreed target before adding equipment.',
 'Repeat one gentle round or choose a familiar quiet closing. Do not add speed, extra objects or people underneath.',
 'Ask “Did a slower wave or clearer signal help?” Participants can demonstrate with hands or pass.',
 'Stop the activity if anyone crowds, pulls or aims objects at others. Lower equipment safely and reset roles or switch activities.'
 ],
 rice:[
 'Staff model the guide and finder roles with one approved object. Offer the observer, guide or finder role by choice.',
 'Pause the search, put the materials down and return to one finder, one guide and one calm cue. No shouting or rushing participants.',
 'Stop the search, offer to move the tabletop partition away and allow a quiet pause. Keep eyes open and participation optional. Staff can demonstrate instead.',
 'Show the setup openly before putting the partition in place. Demonstrate one object and one clear direction, then let the finder ask a question.',
 'Try one brief clear-communication round or swap roles only by agreement. Do not extend the rushed or vague demonstration.',
 'Compare “Maybe over there?” with “Near the front edge.” Ask which instruction was clearer; do not compare people or their scores.',
 'Interrupt personal criticism immediately. Staff model communication styles without insults or directed pressure. Focus on the wording, not anyone’s competence.'
 ],
 yesand:[
 'Start: “We opened a bakery on Mars.” Add “Our first customer is a robot.” Offer the next person the choice of a word, gesture, written idea or pass.',
 'Keep each turn to one idea. Restart from the last shared detail and invite “Yes, and…” without extra interruptions.',
 'Pause the story. Offer watching, writing or passing. Accept the last fictional idea as a perfectly good ending.',
 'Model both lines: “Our first customer is a robot.” “Yes, and it wants a cake made of bolts.” Explain that we add to the idea instead of replacing it.',
 'Generate a different opening line and play a short round, or give the current story one last sentence.',
 'Ask “Which addition helped us keep the story going?” Offer two details from the story as choices.',
 'Stop comments that dismiss or mock a player. Model accepting the fictional idea, not having to agree with a real person’s boundary or opinion.'
 ],
 count:[
 'Start with a target of five and model two turns with staff. Let others join when they choose.',
 'Pause and start slowly at one. Remind the group that the goal is to listen, not reach the number fastest.',
 'Stop counting. Offer a quiet pause or observation and do not require spoken participation.',
 'Demonstrate two people counting in order without a set turn order. Explain the gentle restart rule before trying again.',
 'Repeat to five or ten, or invite a different agreed target. No need to raise the challenge.',
 'Ask “What helped us leave space for the next voice?” Offer waiting or listening as examples.',
 'Do not blame the person who spoke at the same time. Restart together, or simply continue the number.'
 ],
 clap:[
 'Start the familiar signal yourself. Invite a knee pat, finger rub, wave, watching or a pass as alternatives to clapping.',
 'Pause together and restart with one quiet signal at a comfortable pace. Keep the same direction.',
 'Stop the claps. Invite silence, a smaller gesture or simply watching. Do not require everyone to make sound.',
 'Show one pass to a willing neighbour, who passes it on. Use a clear gesture to mark the direction.',
 'Repeat the same cycle once or finish with a shared quiet pause. Keep the opening familiar for recurring groups.',
 'Ask “What helped us find the same rhythm?” Show a quiet cue as an option instead of requiring an answer.',
 'Stop teasing about a missed clap. Restart the rhythm together without blame. Offer observing or passing to everyone; the targeted person can stay in their chosen role.'
 ],
 zip:[
 'Model Zip, Zap and Zop with staff. Invite slower gestures or the role of observing the sequence.',
 'Pause and repeat Zip, Zap, Zop slowly; remove speed challenges and keep turns clear.',
 'Stop the calls and gestures. Offer a quieter cue, observing or a break.',
 'Show the three words in order with their passes, then practice just one cycle. Use names or pointing if agreed, without requiring eye contact.',
 'Try a comfortable new pace only by agreement, or finish on one successful cycle.',
 'Ask “Did pointing or saying the word make the next turn clearer?” Let participants gesture or pass.',
 'If someone misses a word, model it and continue. Do not eliminate or ridicule them.'
 ],
 mirror:[
 'Model a small movement yourself. Invite partners by choice, or let someone mirror from their own space.',
 'Slow the gestures; choose one leader at a time and keep movement small.',
 'Pause the mirroring. Offer stillness or separate space without requiring eye contact or matching anyone.',
 'Show one lead movement and its mirrored response. Signal clearly when to change leader.',
 'Try one optional leadership switch or finish by returning to a comfortable neutral pose.',
 'Ask “Was leading or following easier today?” Let people point to either option or pass.',
 'Stop exaggerated imitation of a real person. Use simple invented gestures instead, with no required contact.'
 ],
 secret:[
 'Staff can demonstrate leader and agent. A participant may observe, lead or guess only by choice.',
 'Choose a slow repeated movement. Keep the guesses friendly and avoid calling out the leader.',
 'Pause the search for the leader. Allow people to watch or step away; do not require one person to be in the centre.',
 'Show a short example round with a leader copying cue, the agent watching, and up to three guesses.',
 'Play a new round with a volunteer leader or finish by revealing the original leader.',
 'Ask “Which movement change was easiest to notice?” No judgment of the agent’s guesses.',
 'If someone is being made the target of jokes, end the guessing round and switch to mirroring together.'
 ],
 freeze:[
 'Staff model a short fictional scene and a freeze cue. Offer the caller, narrator or observer role.',
 'Pause the scene with the agreed cue. Allow comfortable poses and one new actor at a time.',
 'End the freeze cue; nobody has to hold an uncomfortable position. Offer a break or watch.',
 'Demonstrate a scene, call freeze, then show a willing actor taking a new pose or describing it without contact.',
 'Try one new scene prompt or close after the current scene.',
 'Ask “What gave you an idea for the next scene?” Participants may name the pose, setting or pass.',
 'Do not copy a person’s real characteristics or use physical contact to position actors. Reset with fictional roles.'
 ],
 dolphin:[
 'Staff model a very simple pretend action and the agreed encouraging cue. A volunteer can watch instead of guessing.',
 'Pause and use one clue at a time; reduce noise and stop any rapid-fire or confusing signals.',
 'Stop the guessing and offer to reveal the goal. Do not require a participant to keep trying or receive cues.',
 'Show one clear cue and one possible action, then demonstrate how the cue changes as the guess gets closer.',
 'Offer a fresh simple task or swap roles only by choice, with no performance pressure.',
 'Ask “Which cue was easiest to understand?” Focus on the cue, not how quickly someone guessed.',
 'Stop laughter at a guesser. Make clues supportive, allow a reveal and reset without ranking participants.'
 ],
 dude:[
 'Offer a pointing or token-selection version instead of eye contact. Staff demonstrate one round.',
 'Pause and return to one slow look-down/look-up cue; keep voices comfortable.',
 'Stop the round and invite watching or leaving the circle. No gaze or direct eye contact is required.',
 'Model two players choosing each other, saying Dude, and then rejoining; offer a version where everyone stays.',
 'Repeat with everyone staying in the circle, or finish on one friendly round.',
 'Ask “Which cue helped you know when to choose?” A pass is fine.',
 'If stepping out becomes embarrassing, remove elimination and let everyone stay in the circle throughout.'
 ],
 tower:[
 'Staff demonstrate folding one piece of paper. Offer architect, builder, tester or observer roles.',
 'Pause and put the paper and tape down. Agree on one plan and one material at a time.',
 'Stop building and place materials on the table. Offer a break or planning-only role.',
 'Show how to make a folded paper base and test stability using a small safe structure.',
 'Offer a second design with the same constraints or explore a different shape without a competition.',
 'Ask “What changed when we adjusted the base?” Demonstrate a change instead of grading towers.',
 'Stop blaming for a collapse. Let the team test what the design needs, not who was at fault.'
 ],
 alienDrawing:[
 'Staff model a simple circle with antennae. Offer the roles of describer, drawer or observer.',
 'Pause and let just one person give the next clue. Use a calm turn-taking signal.',
 'Stop drawing and offer to reveal the target or take a quiet break. No person has to share their drawing.',
 'Show a basic target, then model describing its size, location and shape one detail at a time.',
 'Choose a different simple fictional target or swap roles by choice.',
 'Ask “Which direction or shape description helped?” Artistic accuracy is not the goal.',
 'Do not score or tease drawings. Compare what information was available and how the wording worked.'
 ],
 lineup:[
 'Offer cards or tabletop tokens instead of requiring body movement; staff model placing two cards.',
 'Pause, place cards on a table and let one person at a time suggest a position.',
 'Stop sorting and allow the person to watch or move away. Offer tokens instead of positioning people.',
 'Show the first two fictional cards and the sorting rule. Invite a clarification question.',
 'Sort the same cards in reverse or by a different fictional rule if the group wants.',
 'Ask “What helped us agree on where the cards went?” Participants can point or pass.',
 'Do not use personal details, body characteristics or actual birthdays as the sorting rule. Use fictional labels.'
 ]
};
const coachCollection={
 'Acting & scenes':'scenes','Warm-ups & connection':'warmup','Storytelling & words':'story','Props & costumes':'props',
 'Movement & nonverbal':'movement','Expression & regulation':'expression','Teamwork & challenges':'teamwork','Teamwork challenges':'teamwork',
 'Communication':'communication','Rhythm & movement':'rhythm','Self-discovery':'reflection','Connection':'reflection','Creative activities':'art',
 'Solo & imagination':'solo','Themed adventures':'adventure','Stranded missions':'adventure'
};
const coachById={e017:'supportWeb',ig080:'calmMachine',ig084:'perspectivePractice',ig082:'boundaries',i0:'yesand',i1:'clap',i2:'count',i3:'zip',i4:'dolphin',i6:'freeze',i9:'mirror',ig012:'secret',ig025:'dude',i13:'tower',e002:'alienDrawing',e006:'rice',e007:'parachute',e008:'parachute',e009:'parachute',e010:'parachute',e011:'parachute',e012:'parachute',e015:'lineup',ig061:'art',ig090:'art',e035:'teamwork',e036:'movement','r-arrive':'warmup','r-checkout':'reflection','r-stretch':'movement','r-thanks':'warmup'};
let coachHelpOpen=false,coachHelpChoice='';
function resetCoachHelp(){coachHelpOpen=false;coachHelpChoice=''}
const coachQuick={
 quiet:'Demonstrate one low-pressure turn. Invite watching, helping or passing; change the activity if needed.',
 silly:'Pause and reset with one clear rule and a slower round. Stop unsafe actions.',
 overwhelmed:'Pause. Reduce noise, movement and demands. Use fewer words and give time to respond. If there is an immediate safety concern, stop and get appropriate staff help.',
 confused:'Show one short round instead of explaining again. Invite a practice turn.',
 finished:'Offer one variation, a familiar activity or an early finish.',
 debrief:'Wait. Offer a gesture, a word, quiet thinking or a pass.',
 conflict:'Stop the harmful behaviour and set a clear boundary. Do not ask the targeted person to leave or change roles. Check in privately if appropriate; stop the activity if the behaviour continues.'
};
function coachHelpContent(a,key){
 const ix=coachSituations.findIndex(s=>s.key===key);if(ix<0)return '';
 const s=coachSituations[ix],profile=coachProfiles[coachById[a.id]||coachCollection[a.collection]||'warmup'];
 return '<div class="coach-reply"><div class="coach-say"><h4>Say this</h4><p>'+h(s.say)+'</p></div><h4>Do this now</h4><p>'+h(coachQuick[key])+'</p><h4>Adapt '+h(a.title)+'</h4><p>'+h(profile[ix])+'</p><details class="coach-more"><summary>More guidance</summary><p>'+h(s.base)+'</p></details></div>';
}
function coachChoicesMarkup(a){return '<label for="coach-situation" class="coach-help-intro">What is happening?</label><select id="coach-situation"><option value="" '+(!coachHelpChoice?'selected':'')+'>Choose a situation</option>'+coachSituations.map(s=>'<option value="'+s.key+'" '+(coachHelpChoice===s.key?'selected':'')+'>'+h(s.label)+'</option>').join('')+'</select><div id="coach-help-reply" aria-live="polite">'+coachHelpContent(a,coachHelpChoice)+'</div>'}
function coachHelpMarkup(a){return '<section class="coach-help '+(facilitatorMode==='independent'?'coach-on-demand':'')+'"><button type="button" class="coach-help-toggle" id="coach-help-toggle" aria-expanded="'+coachHelpOpen+'" aria-controls="coach-help-body"><span class="avatar mini" aria-hidden="true"></span><span><strong>'+(facilitatorMode==='guided'?'What do I do now?':'Coach Sue help')+'</strong><span class="coach-help-sub">In-the-moment help</span></span><span class="coach-help-indicator" aria-hidden="true">'+(coachHelpOpen?'−':'+')+'</span></button><div id="coach-help-body" '+(coachHelpOpen?'':'hidden')+'>'+coachChoicesMarkup(a)+'</div></section>'}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!active)return;
 if(b.id==='coach-help-toggle'){
  coachHelpOpen=!coachHelpOpen;b.setAttribute('aria-expanded',String(coachHelpOpen));$('coach-help-body').hidden=!coachHelpOpen;b.querySelector('.coach-help-indicator').textContent=coachHelpOpen?'−':'+';if(coachHelpOpen){requestAnimationFrame(()=>b.scrollIntoView({block:'start',behavior:'auto'}));}
 }
});

document.addEventListener('change',e=>{if(e.target.id!=='coach-situation'||!active)return;coachHelpChoice=e.target.value;$('coach-help-reply').innerHTML=coachHelpContent(active,coachHelpChoice);requestAnimationFrame(()=>e.target.scrollIntoView({block:'start',behavior:'auto'}))});
