// Short, manual comic walkthroughs. The written cards remain the authority for safe setup.
const comics={
 i1:{sheet:'clap',panels:[
 ['Set up the circle','Sit or stand in a loose circle. Choose which direction the signal will travel.','0% 0%'],
 ['Send one signal','Clap your own hands once toward the person beside you. A knee pat or finger rub also works.','100% 0%'],
 ['Pass it on','That person copies the signal toward the next neighbour. Keep passing it around at a pace that works for everyone.','0% 100%'],
 ['End the round','Agree on a final signal or quiet pause. Watching or passing is welcome throughout.','100% 100%']]},
 i4:{sheet:'dolphin',panels:[
 ['Agree on a cue','Ask for a volunteer and agree on a positive signal, such as a thumbs-up. Choose a secret safe task while the volunteer looks away.','0% 0%'],
 ['Reward the first small step','Example task: turn a cup upside down. Signal when the volunteer moves toward the cup. Stay neutral otherwise.','100% 0%'],
 ['Build the action','Signal when they touch it, then when they lift it. Give a hint or demonstrate if they get stuck.','0% 100%'],
 ['Complete the task','Signal when the cup is upside down. Thank the volunteer. Offer a different volunteer or finish.','100% 100%']]},
 ig016:{sheet:'invisible',panels:[
 ['Choose an imaginary object','Example: an apple. Hold your hands around its imagined size. The dotted outline is for illustration only.','0% 0%'],
 ['Show how it works','Mime taking a bite, keeping its shape and weight consistent. No actual object is needed.','100% 0%'],
 ['Invite a guess','Let a willing partner guess the object, or describe it if guessing feels difficult.','0% 100%'],
 ['Swap roles','The partner can mime using the same object, invent a new one, describe it or pass.','100% 100%']]},
 e007:{sheet:'parachute',panels:[
 ['Set up safely','With program approval, hold a parachute low and stationary, with a large soft ball on it and a shallow basket beside the edge. Keep clear footing.','0% 0%'],
 ['Tilt gently','Agree on ready, tilt and stop. Coordinate a small tilt toward the basket. Nobody moves underneath the parachute.','100% 0%'],
 ['Pause and reset','When the ball reaches the basket, stop. Staff reset only when the fabric is still. Try again or finish.','0% 100%']]},
 e010:{sheet:'parachute',panels:[
 ['Set up the targets','With program approval, place two target markers (star and circle) on a low parachute. Use one large lightweight foam ball. Keep everyone stationary; no basket is needed.','100% 100%'],
 ['Practise a gentle tilt','Raise one edge slightly and lower the opposite edge, as shown in this shared parachute example. In Marble Maze, keep the ball on the fabric and roll it from one marked target to the next. Pause at each target.','100% 0%']]}
};
let comicPage=0;
function comicMarkup(a, expanded=facilitatorMode==='guided'){
 const c=comics[a.id];if(!c)return '';
 const [title,caption,pos]=c.panels[comicPage]||c.panels[0];
 return '<details class="extra-panel comic-guide" '+(expanded?'open':'')+'><summary>See how · Illustrated demo</summary><div class="comic-header"><h3>'+h(title)+'</h3><span class="meta" aria-live="polite">'+(comicPage+1)+' of '+c.panels.length+'</span></div><div class="comic-image" role="img" aria-label="'+h(caption)+'" style="background-image:url(images/demo-'+c.sheet+'.webp);background-position:'+pos+'"></div><p>'+h(caption)+'</p><div class="step-buttons"><button class="outline" data-comic-dir="-1" '+(!comicPage?'disabled':'')+'>Back</button><button class="primary" data-comic-dir="1" '+(comicPage>=c.panels.length-1?'disabled':'')+'>Next illustration</button></div></details>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-comic-dir]');if(!b||b.disabled||!active||!comics[active.id])return;
 comicPage=Math.max(0,Math.min(comics[active.id].panels.length-1,comicPage+Number(b.dataset.comicDir)));
 // Replace only the comic, so other guide controls and scroll position stay put.
 const old=b.closest('.comic-guide');old.outerHTML=comicMarkup(active,true);
 document.querySelector('.comic-guide').scrollIntoView({block:'nearest',behavior:'instant'});
 const next=document.querySelector('.comic-guide button[data-comic-dir="'+b.dataset.comicDir+'"]');
 if(next&&!next.disabled)next.focus({preventScroll:true});else document.querySelector('.comic-guide summary')?.focus({preventScroll:true});
});
