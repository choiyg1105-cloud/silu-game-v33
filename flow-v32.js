'use strict';
// All stage-specific scenes use the same v30/v31 screen renderers.
const acting32={'S2-01.04':20,'S2-01.05':5,'S2-01.07':3,'S2-01.08':13,'S2-02.02':6,'S2-02.03':20,'S2-02.04':2,'S2-03.01':7,'S2-03.02':14,'S2-E01.03':15,'S2-E02.02':19,'S2-E03.03':14,'S2-E04.03':15,'S2-E05.01':19,'S2-E06.01':18,'S2-E06.02':17,'S2-E07.01':18,'S2-E07.03':15,'S2-E08.01':18,'S2-08.01':2,'S2-08.02':15,'S2-08.03':7,'S3-01.02':20,'S3-02.03':5,'S3-02.04':6,'S3-02.05':20,'S3-02.06':19,'S3-02.08':14,'S3-03.01':7,'S3-E01.02':19,'S3-E01.03':15,'S3-E02.02':5,'S3-E02.03':14,'S3-E03.03':2,'S3-E04.03':15,'S3-E06.01':18,'S3-E06.02':17,'S3-E07.01':18,'S3-E07.03':15,'S3-E08.01':18,'S3-07.06':20,'S3-07.07':14};
for(const [id,p] of Object.entries(acting32)){if(CUES19[id]?.[2]==='실루'&&sil(p))CUES19[id][1]=p}
function workCue32(event,before,after){
 const g=groups22().map(id=>({id,c:model.center(id),area:model.group(id).reduce((n,p)=>n+p.pixels.length,0)})).sort((a,b)=>b.area-a.area);
 const m=model.initial.length,w=Math.max(1,bounds(model.initial).x1-bounds(model.initial).x0);
 const small=g.find((p,i)=>i>0&&p.area/m>=.025&&p.area/m<=.38);
 const gap=small&&g[0]?Math.hypot(small.c.x-g[0].c.x,small.c.y-g[0].c.y)/w:Infinity;
 if(event==='discard'&&after.keep<.55)return 'S1-R07';
 if(stage32===2){
  if(event==='sew')return 'S2-R03';
  if(event==='rotate'&&small&&gap<.8)return 'S2-R05';
  if(event==='move'&&small&&gap>1.05)return 'S2-R06';
  if(event==='move'&&g.length>1&&after.x>before.x+.05)return 'S2-R04';
  if(event==='move'&&g.length>1&&after.x<before.x-.05)return 'S2-R02';
  if((event==='move'||event==='restore')&&small&&gap<.9&&Math.abs(small.c.x-g[0].c.x)>.15*w)return 'S2-R01';
 }else{
  if(event==='sew')return 'S3-R01';
  if(event==='move')return after.y>before.y+.05&&after.x>before.x+.05?'S3-R04':after.x>before.x+.05?'S3-R02':null;
  if(event==='restore'&&small&&gap<.85)return 'S3-R03';
  if(event==='rotate'&&after.keep>.85)return 'S3-R06';
 }
 return null
}
function prankCue32(type){return stage32===2?{A:'S2-P01',B:'S2-P02',C:'S2-P03'}[type]:{A:'S3-P01',B:'S3-P03',C:'S3-P05'}[type]}
function resultCues32(branch){
 const i=stageBranches32().indexOf(branch);if(i<0)throw Error('Unknown stage result '+branch);
 const prefix=stagePrefix32()+'-E'+String(i+1).padStart(2,'0')+'.';
 return Object.keys(CUES19).filter(k=>k.startsWith(prefix)).sort()
}
const welcome31=welcomeFirstClient;
welcomeFirstClient=function(){
 if(stage32===1)return welcome31();
 const ids=stage32===2?[...range19('S2-01',8),...range19('S2-02',4)]:[...range19('S3-01',5),...range19('S3-02',8)];
 sequence19(ids,talk22,'의견 나누기')
};
const reaction31=reaction;
reaction=function(){
 if(stage32===1)return reaction31();
 const nc=evaluation.branch==='미완성',s=stage32;
 let ids;
 if(s===2){const type=evaluation.branch,which=type==='동행'?1:type==='연결'||type==='열린 마음'?2:type==='포근함'?3:4;ids=nc?[...range19('S2-NC',3),...range19('S2-NC-NEXT',2)]:[...range19('S2-07-'+which,2),...range19('S2-08',3)]}
 else ids=nc?range19('S3-NC',5):range19('S3-07',7);
 let i=0;function paint(){
  const key=ids[i],[body,p,who]=cue19(key),last=i===ids.length-1;
  const delivery=s===3&&i<3||nc&&i===0;
  const back=last?'재단소 내부':delivery?'재단소 내부':s===2?(key.startsWith('S2-07-2')?'Stage 2 카페 입구':'Stage 2 마을 벤치'):'Stage 3 새로운 출발 장소';
  afterScene({who,text:body,pose:p,back,shadowOn:delivery||who==='손님',caption:last?'다음 단계':delivery?'그림자 전달':s===2?'손님 후기':'새로운 출발',buttons:last?action('실루의 해설 보기','picks')+action('NEXT','end'):action('다음','next')});
  record19(key,'result-next');if(last){bind('picks',picks);bind('end',end)}else bind('next',()=>{i++;paint()})
 }paint()
};
let changingStage32=false;
function remember32(){
 if(!evaluation||stageHistory32.some(x=>x.stage===stage32))return;
 stageHistory32.push({stage:stage32,branch:evaluation.branch,grade:evaluation.grade,total:evaluation.total,snapshot:snapshot,compare:evaluation.compare||null})
}
function openingStage32(next){
 candidates24=null;stage32=next;choice22={preferredKey:config32().preferred,selectedKey:'직접 해석',skipped:true};frozen19='';evaluation=null;snapshot='';
 clearTimers();phase='LOADING';phone.textContent='다음 손님의 그림자를 준비하고 있어요…';
 return loadShadow().then(()=>{changingStage32=false;card24('STAGE '+String(stage32).padStart(2,'0'),config32().title,stage32===2?'두 번째 의뢰를 시작합니다.':'마지막 의뢰를 시작합니다.',()=>welcomeFirstClient())}).catch(()=>{changingStage32=false;phone.textContent='그림자를 불러오지 못했어요. 파일을 확인해 주세요.'})
}
end=function(){
 if(changingStage32)return;remember32();
 if(stage32<3){changingStage32=true;return openingStage32(stage32+1)}
 finalEnding32()
};
function finalEnding32(){
 const hadNC=stageHistory32.some(x=>x.branch==='미완성'),hadDiff=stageHistory32.some(x=>x.compare==='E-DIFF');
 const ids=['END.01','END.02','END.03',...(hadDiff?['END.04','END.05']:[]),...(hadNC?['END-NC.01','END-NC.02']:[]),'END.06','END.07','END.08'];
 const d=sceneData18('UI12_FINAL_ENDING');let i=0;
 function paint(){
  const key=ids[i],[body,p]=cue19(key);
  mount18('UI12_FINAL_ENDING',base18(d,'해 질 무렵의 마을 거리')+cast18(d,'실루',p)+dialog18(d,'실루',body)+btn18(d,'ACTION_NEXT','next','다음'),'END');record19(key,'ending');
  if(key==='END.03'&&stageHistory32.length){
   const gallery=document.createElement('div');gallery.className='endingReview32';gallery.style.cssText='position:absolute;left:20px;top:266px;width:350px;padding:10px;display:flex;gap:5px;justify-content:center;background:#f4e3c9e8;border-radius:12px;z-index:4;pointer-events:none';
   gallery.innerHTML=stageHistory32.map(o=>'<div style="width:108px;text-align:center;font-size:11px;color:#422b3b"><b>STAGE '+o.stage+'</b><img alt="" style="display:block;width:100%;height:112px;object-fit:contain" src="'+o.snapshot+'"><span>'+o.branch+'</span></div>').join('');phone.firstElementChild.append(gallery)
  }
  bind('next',()=>{if(++i<ids.length)paint();else closing32()})
 }
 function closing32(){mount18('UI12_FINAL_ENDING',base18(d,'해 질 무렵의 마을 거리')+cast18(d,'실루',21)+dialog18(d,'실루','그림자는 돌아와도, 오늘 내디딘 발걸음은 남는다.')+btn18(d,'ACTION_NEXT','menu','메인 메뉴'),'END');bind('menu',menu)}
 paint()
}
const menu31=menu;
menu=function(){
 stageHistory32.length=0;
 if(stage32===1){choice22={preferredKey:config32().preferred,selectedKey:'직접 해석',skipped:true};candidates24=null;return menu31()}
 stage32=1;candidates24=null;frozen19='';evaluation=null;choice22={preferredKey:config32().preferred,selectedKey:'직접 해석',skipped:true};clearTimers();phase='LOADING';phone.textContent='재단소를 준비하고 있어요…';
 return loadShadow().then(()=>menu31()).catch(()=>{phone.textContent='그림자를 불러오지 못했습니다.'})
};
