'use strict';
// Keep the original game flow and assets, replacing only the reviewed UX behaviors.
intro.splice(0,intro.length,
 ['실루','이 마을에는 해가 지기 전까지 필요한 마음을 빌려주는 작은 재단소가 있어.',1,'낯 시간의 마을 거리'],
 ['실루','사람한테 그림자는 항상 붙어 다녀. 마음이 기쁘든, 겁이 나든, 그림자는 먼저 알아차리지.',5,'실루의 그림자 재단소 외관'],
 ['실루','나는 그 그림자를 잘라내고, 옮기고, 다시 꿰매는 그림자 디자이너야.',3,'재단소 내부'],
 ['실루','사람을 바꾸는 건 아니고. 오늘 필요한 마음 정도만 잠깐 빌려주는 거야.',20,'재단소 내부'],
 ['실루','해가 지면 그림자는 원래대로 돌아와. 그래도 오늘 내디딘 발걸음은 남겠지.',19,'해 질 무렵의 마을 거리'],
 ['실루','오늘부터 네가 내 조수야. 가위는 잡아본 적 있지? 그럼 먼저 연습해 보자.',2,'재단소 내부']);
tutorialIntro.splice(0,tutorialIntro.length,['실루','너가 오늘 도와준다는 애야? 가위는 잡아본 적 있지?',2],['실루','그림자는 사람 마음이 담긴 모양이야. 자르고 붙여도 그 사람의 본모습은 남겨야 하지.',5],['실루','오늘 필요한 마음만 빌려주는 거야. 이제 작업대에서 직접 연습해 보자.',3]);

const originalMenu=menu;
const openingShift=[['실루','자, 이제 재단소 문을 열 시간이야. 오늘은 어떤 그림자가 찾아올까?',1,'실루의 그림자 재단소 외관'],['실루','어라? 벌써 첫 손님이 왔네. 가위는 잠깐 내려놓고, 먼저 이야기를 들어 보자.',5,'재단소 내부']];
function welcomeFirstClient(){cinema(openingShift,client,'첫 손님 맞이하기')}
menu=function(){originalMenu();$('.titlechar')?.remove();$('.gamepage')?.classList.add('main-menu');bind('start',()=>cinema(intro,()=>work(true)))};
// Keep the original character artwork intact; anchor each scene to its floor plane.
const originalShow=show;
show=function(html,state){originalShow(html,state);const scene=$('.gamepage');if(!scene||!scene.querySelector('.characters.cinematic'))return;const indoor=scene.style.getPropertyValue('--bg').includes(bg('재단소 내부'));const auditorium=scene.style.getPropertyValue('--bg').includes(bg('Stage 1 발표장'));scene.classList.add(indoor?'scene-interior':auditorium?'scene-auditorium':'scene-exterior');};
const baseWork=work;
const explain=['① CUT을 선택하고 점선을 따라 자르세요.','② MOVE로 조각을 움직이고 ↻ 핸들을 드래그해 회전하세요.','③ 조각을 작업대 밖으로 옮기세요.','④ 보관함의 복구 버튼을 누르세요.','⑤ 실루의 시범 및 렌즈를 확인하세요.','⑥ 가까운 두 조각을 SEW로 번갈아 3회 이상 지나가세요.','⑦ 실루의 손을 직접 터치해서 치우세요.','⑧ 모든 연습 완료! Finish를 눌러 손님을 만나세요.'];
function finishTutorial(){welcomeFirstClient()}
work=function(tut=false,free=false){baseWork(tut,free);if(!tut)return;const hint=document.createElement('div');hint.className='tutorial-guide';hint.id='tutorialGuide';$('#board').append(hint);render()};
const baseRender=render;
render=function(tray=true){baseRender(tray);if(phase!=='WORK'||!tutorial)return;const g=$('#tutorialGuide');if(g)g.textContent=explain[lesson]||'';for(const id of ['CUT','MOVE','SEW','finish'])$('#'+id)?.classList.toggle('tutorial-highlight',id===(['CUT','MOVE','MOVE','MOVE','siluTap','SEW','','finish'][lesson]));$('#tray')?.classList.toggle('tutorial-highlight',lesson===3);$('#siluTap')?.classList.toggle('tutorial-highlight',lesson===4);if(lesson===0&&!active){const b=bounds(model.initial),y=(b.y0+b.y1)/2;line(ctx,[{x:Math.max(5,b.x0-15),y},{x:Math.min(W-5,b.x1+15),y}],'#ecd17f',3,[7,4]);}}
const baseProgress=progress;
// Tutorial progress is defined in dialogue-v19.js.

// v25 tutorial scheduling is centralized in dialogue-v19.js.
const baseSubmit=submit;
submit=function(timeout){if(tutorial&&lesson>=7){finishTutorial();return}baseSubmit(timeout)};
// Spread newly separated material along the normal of the actual stroke.
// Engine itself handles the visual separation, including Undo.
// Show the sewing hand for A as well; keep it clipped by the board, never the toolbar.
const baseExecute=executePrank;
executePrank=function(){const prior=prank;const a=prior?.type==='A';baseExecute();if(a&&prank?.state==='active'&&prank.type==='A'&&!$('.prankhand')){const h=document.createElement('div');h.className='prankhand A';h.innerHTML=photo(get(by('손/','3.')),'handimg');$('#board').append(h)}};
const baseEnd=endPrank;
endPrank=function(blocked=false){const h=$('.prankhand');if(h){const copy=h.cloneNode(true);copy.classList.add('leaving');copy.style.pointerEvents='none';const board=$('#board');baseEnd(blocked);if(board?.isConnected){board.append(copy);setTimeout(()=>copy.remove(),230)}return}baseEnd(blocked)};
// Delivery, lived experience, and customer's report are separate from Silu's evaluation.
const baseResult=result;
result=function(){baseResult();$('#reaction').textContent='그림자 전달하기'};
const customerFeedback={
 '당당함':['발표할 때 어깨를 펴고 제 목소리를 들려줄 수 있었어요.','제 자리를 조금 더 당당하게 차지해도 된다는 걸 알았어요.'],
 '도전':['처음엔 무서웠지만 손을 들고 발표를 시작했어요.','다음에도 겁이 나면 일단 한 걸음 내디뎌 볼래요.'],
 '추진력':['망설이다가도 한 문장씩 앞으로 나아갔어요.','시작하고 나니 생각보다 할 만했어요.'],
 '강인함':['중간에 떨렸지만 발을 딛고 끝까지 말했어요.','흔들려도 다시 제 자리를 찾을 수 있었어요.'],
 '변화 부족':['여전히 떨렸지만, 첫 문장만큼은 직접 말해 봤어요.','오늘 해 본 작은 시도는 오래 기억할 것 같아요.'],
 '과도한 재단':['처음엔 낯선 그림자가 조금 어색했어요. 그래도 제 방식으로 발표를 시작했어요.','용기를 빌리는 것과 제가 직접 해 보는 건 다르더라고요.'],
 '독창적 해석':['처음 보는 모양이 신기했어요. 긴장이 될 때 그 모습을 떠올렸죠.','덕분에 제 방식대로 발표를 마칠 수 있었어요.']
};
function afterScene({who='손님',text,pose=5,back='재단소 내부',shadowOn=false,caption='',buttons}){show(place(back,`<div class="scenetop">${logo()}</div><div class="characters cinematic">${shadowOn?photo(snapshot,'delivered-shadow','플레이어가 재단한 그림자'):''}${photo(who==='실루'?sil(pose):cust(pose),'person solo'+(who==='손님'?' guestfocus':''),who)}</div>${caption?`<div class="scene-chapter">${caption}</div>`:''}<div class="bottomscene cinematic-dialog">${dialog(who,text)}${buttons}</div>`),'RESULT')}
reaction=function(){const [experience,review]=customerFeedback[evaluation.branch]||customerFeedback['독창적 해석'];let step=0;const scenes=[
 {text:'이게…… 제 그림자예요?',pose:4,shadowOn:true,caption:'그림자 전달'},
 {who:'실루',text:'오늘 하루만. 해 지면 원래대로 돌아갈 거야. 자, 떨려도 가면 되지.',pose:3},
 {text:'아직 떨리긴 하는데. 그래도 한번 해볼게요.',pose:5,shadowOn:true},
 {text:experience,pose:6,back:'Stage 1 발표장',shadowOn:true,caption:'발표가 시작되고'},
 {text:'발표가 끝났어요! 해가 지면서 그림자도 원래대로 돌아왔네요.',pose:5,back:'해 질 무렵의 마을 거리',caption:'해 질 무렵, 다시 찾아온 손님'},
 {text:review+' 고마워요.',pose:5,caption:'손님의 후기'}];
 function paint(){const last=step===scenes.length-1;afterScene({...scenes[step],buttons:last?action('실루의 해설 보기','picks')+action('NEXT','end'):action(step===2?'발표장으로':'다음','next')});if(last){bind('picks',picks);bind('end',end)}else bind('next',()=>{step++;paint()})}paint()};
// The stage gets an explicit layout class and every customer sprite is resolved again
// from the numbered original asset, independent of earlier selector/layout rules.
const v12Show=show;
show=function(html,state){v12Show(html,state);const page=$('.gamepage'),stage=page?.querySelector('.characters.cinematic');if(!stage)return;page.classList.add('active-cinematic');const portrait=stage.querySelector('img.person');if(portrait){portrait.classList.add('visible-portrait');if(portrait.classList.contains('guestfocus')){page.classList.add('guest-scene');const source=portrait.getAttribute('src');if(!source||!source.startsWith('data:image/'))portrait.src=cust(1);portrait.style.visibility='visible';portrait.style.opacity='1';}}};
// Keep the submitted image unchanged. Crop transparent margins for its notebook view only.
const basePicks=picks;
picks=function(){basePicks();const img=$('.bookshadow');if(!img)return;const source=new Image();source.onload=()=>{if(!img.isConnected)return;const c=document.createElement('canvas');c.width=source.naturalWidth;c.height=source.naturalHeight;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(source,0,0);const d=cx.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>12){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r<l||b<t)return;const pad=5;const out=document.createElement('canvas');out.width=r-l+1+pad*2;out.height=b-t+1+pad*2;out.getContext('2d').drawImage(c,l,t,r-l+1,b-t+1,pad,pad,r-l+1,b-t+1);img.src=out.toDataURL();};source.src=snapshot;};
