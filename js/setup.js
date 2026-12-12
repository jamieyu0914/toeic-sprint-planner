/* ---------- Setup form ---------- */
function readHours(){return [...document.querySelectorAll(".hin")].map(i=>i.value)}
function renderHours(preset){
 const prev=preset||readHours();const n=parseInt($("inDays").value,10);const box=$("hoursGrid");box.innerHTML="";
 if(!(n>=1&&n<=30)){$("hoursHint").textContent="請先輸入 1–30 的衝刺天數。";return}
 $("hoursHint").textContent="填 0 代表當天休息；最多 16 小時。";
 const def=$("inDefault").value;const exam=$("inExam").checked;const start=$("inStart").value;
 for(let i=0;i<n;i++){
const lab=document.createElement("label");const sp=document.createElement("span");
const dl=dateLabel(start,i);
sp.textContent=`Day ${i+1}`+(dl?`｜${dl}`:"")+((exam&&i===n-1)?"（考試日）":"");
const inp=document.createElement("input");inp.type="number";inp.className="hin";inp.min="0";inp.max="16";inp.step="0.5";inp.inputMode="decimal";
inp.value=prev[i]!==undefined?prev[i]:def;
lab.append(sp,inp);box.appendChild(lab);
 }
}
$("inDays").addEventListener("input",()=>renderHours());
$("inStart").addEventListener("change",()=>renderHours());
$("inExam").addEventListener("change",()=>renderHours());
function updTotal(){const a=parseInt($("inCurL").value,10),b=parseInt($("inCurR").value,10);$("curTotal").value=(a>=0&&b>=0)?a+b:"—"}
$("inCurL").addEventListener("input",updTotal);$("inCurR").addEventListener("input",updTotal);
$("applyDefault").addEventListener("click",()=>{document.querySelectorAll(".hin").forEach(i=>i.value=$("inDefault").value)});

function validate(){
 const errs=[];
 const n=parseInt($("inDays").value,10),curL=parseInt($("inCurL").value,10),curR=parseInt($("inCurR").value,10),tgt=parseInt($("inTgt").value,10);
 const cur=(curL||0)+(curR||0);
 if(!(n>=1&&n<=30))errs.push("衝刺天數需為 1–30 的整數。");
 if(!(curL>=5&&curL<=495))errs.push("目前聽力分數需介於 5–495。");
 if(!(curR>=5&&curR<=495))errs.push("目前閱讀分數需介於 5–495。");
 if(!(tgt>=10&&tgt<=990))errs.push("目標分數需介於 10–990。");
 if(curL>=5&&curR>=5&&tgt>=10&&tgt<=cur)errs.push("目標總分需要高於目前總分（聽力＋閱讀）。");
 const hours=readHours().map(Number);
 if(n>=1&&n<=30){
if(hours.length!==n||hours.some(h=>isNaN(h)||h<0||h>16))errs.push("每天的學習時間需介於 0–16 小時，每一天都要填寫。");
else if(hours.reduce((a,b)=>a+b,0)<=0)errs.push("總讀書時間不能是 0，至少要有一天安排時間。");
 }
 return {errs,cfg:{n,curL,curR,cur,tgt,hours,start:$("inStart").value,exam:$("inExam").checked}};
}

function normalize(s){if(s&&s.curL==null){s.curL=round5(s.cur/2);s.curR=s.cur-s.curL}return s}
