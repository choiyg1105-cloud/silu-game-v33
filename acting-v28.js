'use strict';
// Deterministic acting direction. Character art, dialogue text and game rules are unchanged.
const acting28={
 'OPEN01.02':3,'OPEN01.04':14,'OPEN02.02':6,'OPEN03.01':13,'OPEN03.03':15,
 'OPEN04.01':14,'OPEN05.01':10,'OPEN06.02':14,
 'T01.02':7,'T02.02':6,'T02.03':13,'T02.04':19,'T02.05':14,
 'T03.02':2,'T03.03':14,'T03.04':15,'T03.05':18,'T03.06':5,
 'T04.02':13,'T04.03':5,'T04.04':14,'T05.02':7,'T05.03':3,
 'T06.03':13,'T08.02':6,'T08.03':3,'T08.04':19,'T08.05':7,
 'T08L.02':5,'T07.03':14,'T07.04':15,'T07.05':6,'T07.06':4,
 'T10.01':11,'T10.03':7,'T12.01':14,'T12.02':4,'T12.03':12,'T12.04':15,
 'S1-01.02':1,'S1-01.03':14,'S1-02.03':20,'S1-02.05':6,'S1-02.06':19,
 'S1-02.07':3,'S1-02.08':13,'S1-D01':6,'D-OTHER':2,'D-FREE':7,'S1-03.02':10,
 'S1-R01':14,'S1-R02':5,'S1-R04':15,'S1-R05':13,'S1-R06':15,'S1-R07':17,
 'S1-R08':14,'S1-R11':15,'W-C02':5,'W-C04':2,'L-END':14,
 'S1-05.01':11,'P-CONTEXT-B':11,
 'S1-07.01':13,'S1-07.02':19,
 'S1-E01.02':19,'S1-E01.03':15,'S1-E02.02':5,'S1-E02.03':14,
 'S1-E03.02':19,'S1-E03.03':14,'S1-E04.02':5,'S1-E04.03':15,
 'S1-E05.02':19,'S1-E05.03':3,'S1-E06.01':18,'S1-E06.02':17,'S1-E06.03':19,
 'S1-E07.01':18,'S1-E07.02':6,'S1-E07.03':15,'S1-E07.04':14,
 'S1-E08.01':18,'S1-E08.02':19,'S1-E08.04':3,'E-GC':6,'E-GD':17,
 'E-DIFF':15,'S1-09.02':14,'S1-09.03':3,'S1-09.04':10,'S1-09.06':20,
 'S1-09.07':19,'S1-09.09':14,'S1-10.03':15,'S1-11.02':7,
 'S1-NC-NEXT.02':20,'BRIDGE-T.01':7,'BRIDGE-OPEN.01':21,
 'NOTE-OPEN.01':14,'NOTE-OPEN.02':7,'NOTE-OPEN.03':3,'NOTE-YOUR.02':5,
 'NOTE-ORIGINAL.01':6,'NOTE-ORIGINAL.02':15,'NOTE-ORIGINAL.03':14,
 'NOTE-NORMAL.01':5,'NOTE-NORMAL.02':13,'NOTE-NC.01':6,'NOTE-NC.02':20,
 'NOTE-S1-01':19,'NOTE-S1-02':5,'NOTE-S1-03':13,'NOTE-S1-04':6,'NOTE-EXIT.01':21,
 'K-RECORD.01':18,'K-RECORD.02':15
};
// Apply only to Silu's lines (customer pose numbers belong to a separate asset namespace).
for(const [id,n] of Object.entries(acting28)){
  const cue=CUES19[id];
  if(cue&&cue[2]==='실루'&&sil(n))cue[1]=n;
}
const actingLog28=[];window.SILU_ACTING_LOG=actingLog28;
function face28(n,reason){
  const img=$('.siluface');
  if(!img||!sil(n)||img.src===sil(n))return;
  img.src=sil(n);actingLog28.push({pose:n,reason,phase,time:performance.now()});
}
let silent28={session:null,last:-Infinity};
let speech28={session:null,until:0};
const speak28=speak19;
speak19=function(id,event='cue'){
  speak28(id,event);
  if(live19()&&(!tutorial||event==='lens-end'))speech28={session:session19,until:performance.now()+1250};
};
function quiet28(){
  if(!live19()||prank||co22?.lens||session19.guide)return false;
  if(speech28.session===session19&&performance.now()<speech28.until)return false;
  if(silent28.session!==session19)silent28={session:session19,last:-Infinity};
  return performance.now()>=session19.until&&performance.now()-silent28.last>=850;
}
function silentFace28(n,reason){
  if(!quiet28())return;
  face28(n,reason);silent28.last=performance.now();
}
// Only accepted pointer actions drive the observation pose. Never interrupt a held prank, lens or tutorial narration.
const install28=installPointers;
installPointers=function(){
  install28();
  const down=canvas.onpointerdown;
  canvas.onpointerdown=e=>{
    const before=active;down(e);
    if(!before&&active&&active.id===e.pointerId&&quiet28()){
      if(tutorial&&lesson===0&&tool==='CUT')silentFace28(5,'first-cut-observe');
      else if(tutorial&&lesson===5&&tool==='SEW')silentFace28(4,'sew-observe');
      else if(!tutorial)silentFace28(tool==='SEW'?4:5,'work-observe');
    }
  };
};
// The existing spoken response budget remains intact; when no line is eligible,
// a short, silent reaction acknowledges the actual successful transaction.
const progress28=progress;
progress=function(event){
  const count=log19.length;
  progress28(event);
  if(tutorial||log19.length!==count||!quiet28())return;
  const n=event==='discard'?(session19.metric.keep<.55?17:6):({cut:14,move:13,rotate:5,restore:14,sew:15})[event];
  if(!n)return;
  silentFace28(n,'committed-'+event);
  const s=session19,t=silent28.last;
  later19(()=>{if(session19===s&&silent28.last===t&&!prank&&!co22?.lens&&!active&&performance.now()>=s.until)face28(1,'settle')},1300);
};
// Idle variation follows actual inactivity, not a random animation loop.
const tick28=tick;
tick=function(){
  tick28();
  if(!quiet28()||tutorial||active||deadline-performance.now()<=5000)return;
  const idle=performance.now()-session19.input;
  if(idle>=8000) silentFace28(16,'waiting-long');
  else if(idle>=4500) silentFace28(2,'waiting');
};
