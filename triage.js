/* Local nearest-neighbor text classification. Only curated advice can be returned. */
(function(root) {
  'use strict';
  const guides = {
    pairing: ['Check the pairing details', 'Ask the host to confirm that the app is still open and shows “Live session ready.” Use the current ID and password over a trusted channel. Restarting the host app changes both.'],
    permissions: ['Ask the host for control', 'Viewing starts before control. Select Request Control and wait for the device owner to approve it in Windows. If the host declines, continue with view-only support.'],
    streaming: ['Reduce the stream size', 'In the viewer, open Stream Quality. Choose Fast / Low Bandwidth and apply it. This reduces the image width and JPEG quality. Check whether moving the pointer now feels more responsive.'],
    transfer: ['Check the transfer requirements', 'The current relay does not implement the upload route used by v0.2.28. For file transfer, use v0.2.27 on both PCs, request control and wait for host approval. The v0.2.27 client limits each file to 8 MiB. For a larger file, use an approved file-sharing service.'],
    connection: ['Check the relay connection', 'Keep the app open while it retries. Confirm both PCs are online. If the relay health page is unavailable, wait for the service to recover before trying again.'],
    review: ['More detail needed', 'Describe one SYMconnect issue at a time. Mention what you were trying to do and what happened. Leave out any IDs, passwords and personal information.'],
    private: ['Remove private information', 'Describe the symptom without a session ID, pairing code, email address or link.']
  };
  const examples = {
    pairing: ['incorrect password pairing rejected','session id not accepted','password expired after restart','credentials rejected wrong code','cannot join invalid id','forgot session password','pairing code fails to match','new password changed session'],
    permissions: ['only view cannot control','keyboard typing does nothing','mouse clicks ignored','waiting for control approval','request denied by host','viewer cannot type or click','clipboard disabled control required','cannot move mouse keyboard locked'],
    streaming: ['laggy screen video slow','screen blurry quality','frozen frames poor bandwidth','stream stutters freezes','screen delay video lag','low fps choppy stream','picture pixelated lagging','screen sharing keeps freezing'],
    transfer: ['cannot send file','file upload failed','document too large size','file transfer limit','sending attachment failed','download missing file','send large pdf','transfer stopped upload stuck'],
    connection: ['relay unreachable offline','server connection failed','app keeps reconnecting','stuck connecting server','network timeout disconnected','live session not ready','connection lost retrying','cannot reach relay network']
  };
  const docs=Object.entries(examples).flatMap(([topic,rows])=>rows.map(row=>({topic,row})));
  const stop=new Set('a an my i he she they is the his her this it with on in and to for after by or at of keeps does do be when you am can cannot not only'.split(' '));
  function terms(text) {
    return [...new Set((text.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(t=>!stop.has(t)))];
  }
  const df=new Map();
  for(const doc of docs) for(const term of terms(doc.row)) df.set(term,1+(df.get(term)||0));
  function vector(text) {
    const v=terms(text).map(t=>[t,1+Math.log((docs.length+1)/(1+(df.get(t)||0)))]);
    const norm=Math.hypot(...v.map(([,x])=>x))||1;
    return new Map(v.map(([t,x])=>[t,x/norm]));
  }
  const training=docs.map(({topic,row})=>({topic,features:vector(row)}));
  function classify(text) {
    const input=String(text||'').slice(0,240).trim();
    const response=(topic,score=0,gap=0)=>({topic,score,gap,title:guides[topic][0],body:guides[topic][1]});
    if (/\bCV[-\s]\w{4,}|\S+@\S+|https?:\/\/|\b(?:password|code|token|secret)\s*[:=]|\b(?=[A-Z0-9]{8}\b)(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{8}\b/i.test(input)) return response('private');
    const query=vector(input);
    const best=new Map();
    for(const {topic,features} of training) {
      let similarity=0;
      for(const [term,value] of query) similarity+=value*(features.get(term)||0);
      best.set(topic,Math.max(best.get(topic)||0,similarity));
    }
    const [[label,score],[,runnerUp]]=[...best].sort((a,b)=>b[1]-a[1]);
    const gap=score-runnerUp;
    if (score<0.29 || gap<0.09) return response('review',score,gap);
    return response(label,score,gap);
  }
  const model={classify,trainingSize:training.length};
  if(typeof module!=='undefined' && module.exports) module.exports=model;
  else root.SymHelp=model;
})(globalThis);

