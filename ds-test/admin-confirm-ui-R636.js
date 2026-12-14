
(function(){'use strict';let pending=false;
 function ask(options){
  if(pending)return Promise.resolve(false);
  const d=document.createElement('dialog');d.id='r5952Confirm';d.setAttribute('aria-labelledby','r5952Title');d.setAttribute('aria-describedby','r5952Message r5952Note');
  d.innerHTML='<h2 id="r5952Title"></h2><p id="r5952Message"></p><dl></dl><p id="r5952Note"></p><div class="r5952-actions"><button type="button" id="r5952Cancel">취소</button><button type="button" id="r5952Accept">적용</button></div>';
  const q=x=>d.querySelector(x);q('#r5952Title').textContent=options.title;q('#r5952Message').textContent=options.message;q('#r5952Note').textContent=options.note||'';q('#r5952Accept').textContent=options.acceptLabel||'적용';d.dataset.notice=String(options.notice===true);d.dataset.action=options.action==='save'?'save':'apply';
  for(const [key,value] of options.rows||[]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;q('dl').append(dt,dd);}
  const prior=document.activeElement;pending=true;document.body.append(d);
  return new Promise(resolve=>{let done=false;
   function finish(yes){if(done)return;done=true;pending=false;if(d.open)d.close();d.remove();window.R551UI?.sync();if(prior?.isConnected)try{prior.focus({preventScroll:true});}catch(_){}resolve(yes===true);}
   q('#r5952Cancel').onclick=()=>finish(false);q('#r5952Accept').onclick=()=>finish(true);
   d.addEventListener('cancel',e=>{e.preventDefault();finish(false);});d.addEventListener('close',()=>finish(false));
   try{d.showModal();window.R551UI?.opened(d,prior,{dirty:false,close:()=>finish(false)});q(options.notice?'#r5952Accept':'#r5952Cancel').focus({preventScroll:true});}catch(_){finish(false);}
  });
 }
 window.R5952Confirm=Object.freeze({ask});
})();

