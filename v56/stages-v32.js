'use strict';
let stage32=1;
const STAGES32={
 1:{emotion:'용기',title:'용기가 필요한 손님',seconds:30,rounds:[['C',10],['B',21]],names:['당당함','도전','추진력','강인함'],preferred:'당당함',choices:['옆으로','위로','직접 해석'],choiceKeys:['당당함','도전','직접 해석']},
 2:{emotion:'외로움',title:'외로움을 느끼는 손님',seconds:25,rounds:[['C',3],['A',10],['B',17]],names:['동행','연결','열린 마음','포근함'],preferred:'열린 마음',choices:['들어올 자리','곁에 동행','직접 해석'],choiceKeys:['열린 마음','동행','직접 해석']},
 3:{emotion:'새로운 시작과 두려움',title:'새로운 시작과 두려움',seconds:20,rounds:[['C',2],['A',7],['B',13]],names:['연결된 과거','새로운 길','날개','소중한 기억'],preferred:'연결된 과거',choices:['이어서 가져가기','새로운 길','직접 해석'],choiceKeys:['연결된 과거','새로운 길','직접 해석']}
};
const config32=()=>STAGES32[stage32];
const commonBranches32=['변화 부족','과도한 재단','독창적 해석','미완성'];
const stageBranches32=()=>[...config32().names,...commonBranches32];
const stagePrefix32=()=> 'S'+stage32;
const stageHistory32=[];
