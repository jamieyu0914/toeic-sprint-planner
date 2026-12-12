/* ---------- Plan builder ---------- */
function weights(c){const shift=clamp(Math.round((c.curR-c.curL)/10),-10,10);return {L:40+shift,R:40-shift}}
function allocate(total,weights){
 const sum=weights.reduce((a,b)=>a+b,0);
 const mins=weights.map(w=>Math.max(5,round5(total*w/sum)));
 let diff=total-mins.reduce((a,b)=>a+b,0);
 let big=mins.indexOf(Math.max(...mins));
 mins[big]=Math.max(5,mins[big]+diff);
 return mins;
}
function pickTop(total,list){ // list: [{w,...}] -> chosen (original order) with minutes
 const maxN=clamp(Math.floor(total/15),1,list.length);
 const idx=list.map((x,i)=>i).sort((a,b)=>list[b].w-list[a].w||a-b).slice(0,maxN).sort((a,b)=>a-b);
 const mins=allocate(total,idx.map(i=>list[i].w));
 return idx.map((i,k)=>({...list[i],m:mins[k]}));
}
function spread(total,pairs){ // [[label,weight]]
 if(total<=0)return[];
 return pickTop(total,pairs.map(p=>({t:p[0],w:p[1]}))).map(x=>({m:x.m,t:x.t}));
}
function rotate(list,counter,m){
 const k=clamp(Math.floor(m/15),1,list.length);
 const ids=[];for(let j=0;j<k;j++)ids.push((counter.v+j)%list.length);ids.sort((a,b)=>a-b);const picks=ids.map(x=>list[x]);
 counter.v+=k;
 const mins=allocate(m,picks.map(p=>p.w));
 return picks.map((p,i)=>({m:mins[i],t:p.f(mins[i])}));
}
const LISTEN=speed=>[
 {w:35,f:m=>`Part 2：${Math.max(5,round5(m*0.8))} 題＋逐題檢討`},
 {w:30,f:m=>`Part 3：${Math.max(1,Math.round(m/10))} 組對話＋檢討`},
 {w:30,f:m=>`Part 4：${Math.max(1,Math.round(m/10))} 組獨白＋檢討`},
 {w:20,f:m=>`聽力錯題精聽、跟讀`}];
const READ=speed=>[
 {w:35,f:m=>{const q=Math.max(5,round5(m*0.67));return speed?`Part 5：${q} 題（限時 ${Math.max(2,Math.round(q/3))} 分鐘）`:`Part 5：${q} 題＋檢討`}},
 {w:25,f:m=>`Part 7：單篇閱讀 ${Math.max(1,Math.round(m/8))} 篇${speed?"（限時）":""}＋檢討`},
 {w:15,f:m=>{const p=Math.max(1,Math.round(m/10));return `Part 6：${p} 篇（${p*4} 題）${speed?"限時":""}`}},
 {w:25,f:m=>`Part 7：雙篇／多篇閱讀 ${Math.max(1,Math.round(m/15))} 組＋檢討`},
 {w:10,f:m=>`閱讀錯題檢討與文法詞性整理`}];

function buildPlan(c){
 const N=c.n,hasExam=c.exam,prepDays=N-(hasExam?1:0);const W=weights(c);
 const cL={v:0},cR={v:0};let flip=0;const out=[];
 const mockIdx=prepDays>=4?prepDays-1:-1;
 for(let i=0;i<N;i++){
const T=Math.max(0,round5(c.hours[i]*60));
const isExam=hasExam&&i===N-1;
const speed=!isExam&&i>=Math.ceil(prepDays/2);
let title,items=[];
if(isExam){
 title="考試日";
 if(T>0)items.push({m:Math.min(T,45),t:"複習常錯單字與 Part 2、Part 5 錯題"});
 if(T>=60)items.push({m:15,t:"聽 10–15 分鐘英文，不做高強度練習"});
 items.push({m:null,t:"考試：保持節奏；聽力不糾結、閱讀不留白"});
}else if(T===0){
 title="休息／機動日";items=[{m:null,t:"今天未安排讀書時間，好好休息或當作機動補進度日。",rest:true}];
}else if(i===mockIdx&&T>=75){
 if(T>=120){title="完整模擬考日";items.push({m:120,t:"完整 TOEIC 模擬考（聽力＋閱讀）"});
  items.push(...spread(T-120,[["聽力錯題檢討",25],["閱讀錯題檢討",25],["統計各 Part 正確率、找出弱點",10],["弱點 Part 加強",25],["高頻單字總複習",15]]))}
 else{title="半套模考日";items.push({m:45,t:"聽力模擬考：Part 1–4 共 100 題"});
  items.push(...spread(T-45,[["聽力錯題檢討",45],["弱點 Part 加強",35],["高頻單字複習",20]]))}
}else{
 let role,cats;
 if(i===0){role="diagnose";title="建立錯題分析";cats=[{k:"L",w:W.L-5},{k:"R",w:W.R-5},{k:"V",w:10},{k:"X",w:20}]}
 else if(flip++%2===0){title=speed?"聽力精準辨識":"聽力強化日";cats=[{k:"L",w:W.L+10},{k:"R",w:W.R-10},{k:"V",w:20}]}
 else{title=speed?"閱讀速度提升":"閱讀搶分日";cats=[{k:"L",w:W.L-10},{k:"R",w:W.R+10},{k:"V",w:20}]}
 pickTop(T,cats).forEach(cat=>{
  if(cat.k==="L")items.push(...rotate(LISTEN(speed),cL,cat.m));
  else if(cat.k==="R")items.push(...rotate(READ(speed),cR,cat.m));
  else if(cat.k==="V"){const n=clamp(round5(cat.m*0.8),10,50);items.push({m:cat.m,t:`高頻單字：新增 ${n} 個${i>0?"＋複習前一天":""}${cat.m>60?"＋聽寫、造句":""}`})}
  else items.push({m:cat.m,t:"整理錯題與陌生單字"});
 });
}
out.push({date:dateLabel(c.start,i),title:`Day ${i+1}｜${title}`,total:T,items});
 }
 return out;
}
