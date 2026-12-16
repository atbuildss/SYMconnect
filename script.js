'use strict';
const byId = id=>document.getElementById(id);
const request=byId('request'), promptBox=byId('prompt');
function updatePreview(mode,detail) {
  const waiting=mode==='Awaiting host',active=mode==='Control approved';
  byId('mode').textContent=mode;
  byId('detail').textContent=detail;
  promptBox.hidden=!waiting;
  byId('pointer').classList.toggle('active',active);
  request.textContent=active?'Release control':waiting?'Waiting…':'Request control';
  request.disabled=waiting;
  if(waiting) byId('deny').focus();
  else request.focus({preventScroll:true});
}
request.onclick=()=>request.textContent==='Release control'
  ?updatePreview('View only','Control released by the supporter.')
  :updatePreview('Awaiting host','Choose a response as the host.');
byId('allow').onclick=()=>updatePreview('Control approved','The supporter can now interact.');
byId('deny').onclick=()=>updatePreview('View only','The host declined control.');
const issue=byId('issue'),result=byId('result');
document.querySelectorAll('[data-sample]').forEach(btn=>btn.onclick=()=>{
  issue.value=btn.dataset.sample;result.hidden=true;issue.focus();
});
issue.oninput=()=>{result.hidden=true;};
byId('helpform').onsubmit=e=>{
  e.preventDefault();
  const answer=SymHelp.classify(issue.value);
  if(answer.topic==='private') issue.value='';
  result.querySelector('strong').textContent=answer.title;
  result.querySelector('p').textContent=answer.body;
  result.querySelector('small').textContent='Local classification · '+SymHelp.trainingSize+' labeled examples · No account needed';
  result.hidden=false;
  result.scrollIntoView({block:'nearest'});
};
