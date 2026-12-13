/* ---------- Setup form ---------- */
const pad2=n=>String(n).padStart(2,"0");
const tm=i=>`${pad2(Math.floor(i/2))}:${i%2?"30":"00"}`;          // 第 i 個半小時的起點；i=48 → 24:00
const slotLabel=i=>`${tm(i)}-${tm(i+1)}`;
const PERIODS=[["凌晨",0],["上午",6],["下午",12],["晚上",18]];
const DEFAULT_SLOTS=[38,39,40,41];                                  // 19:00–21:00
const sum=a=>a.reduce((x,y)=>x+y,0);

/* 一個可點選、可拖曳塗抹的半小時時段選擇器；回傳 {el,get,set,onChange} */
function createSlotPicker(initial,onChange){
 const el=document.createElement("div");el.className="slot-picker";
 const cells=[];let paint=null,suppressClick=false;
 const emit=()=>onChange&&onChange(get());
 const get=()=>cells.map(c=>c.classList.contains("on")?1:0);
 const setCell=(c,on)=>{c.classList.toggle("on",on);c.setAttribute("aria-pressed",on)};
 const set=arr=>{cells.forEach((c,i)=>setCell(c,!!arr[i]))};
 PERIODS.forEach(([name,h0])=>{
  const row=document.createElement("div");row.className="period";
  const lb=document.createElement("b");lb.textContent=name;row.appendChild(lb);
  const hs=document.createElement("div");hs.className="hours6";
  for(let h=h0;h<h0+6;h++){
   const blk=document.createElement("div");blk.className="hblock";
   const hl=document.createElement("div");hl.className="hl";hl.textContent=pad2(h)+"時";
   const pair=document.createElement("div");pair.className="pair";
   for(let k=0;k<2;k++){
    const i=h*2+k;const c=document.createElement("button");c.type="button";c.className="cell";c.dataset.i=i;
    c.textContent=k?"30":"00";c.title=slotLabel(i);c.setAttribute("aria-label",slotLabel(i));c.setAttribute("aria-pressed","false");
    cells[i]=c;pair.appendChild(c);
   }
   blk.append(hl,pair);hs.appendChild(blk);
  }
  row.appendChild(hs);el.appendChild(row);
 });
 const cellAt=(x,y)=>{const t=document.elementFromPoint(x,y);return t&&t.classList&&t.classList.contains("cell")&&el.contains(t)?t:null};
 el.addEventListener("pointerdown",e=>{
  const c=e.target.closest&&e.target.closest(".cell");if(!c||e.pointerType==="touch")return;   // 觸控只用點選，避免卡住捲動
  e.preventDefault();suppressClick=true;paint=!c.classList.contains("on");setCell(c,paint);emit();
 });
 el.addEventListener("pointerover",e=>{
  if(paint===null)return;const c=e.target.closest&&e.target.closest(".cell");
  if(c&&c.classList.contains("on")!==paint){setCell(c,paint);emit()}
 });
 window.addEventListener("pointerup",()=>{paint=null});
 el.addEventListener("click",e=>{
  const c=e.target.closest(".cell");if(!c)return;
  if(suppressClick){suppressClick=false;return}                      // 滑鼠已在 pointerdown 處理
  setCell(c,!c.classList.contains("on"));emit();                     // 觸控／鍵盤
 });
 set(initial||[]);
 return {el,get,set};
}
function rangesText(arr){
 const out=[];let s=-1;
 for(let i=0;i<=48;i++){
  if(i<48&&arr[i]){if(s<0)s=i}
  else if(s>=0){out.push(`${tm(s)}–${tm(i)}`);s=-1}
 }
 return out.join("、");
}
function quickBar(picker,notify){
 const bar=document.createElement("div");bar.className="quick";
 const mk=(txt,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=txt;b.addEventListener("click",()=>{fn();notify()});bar.appendChild(b)};
 [["上午 06–12",12,24],["下午 12–18",24,36],["晚上 18–24",36,48]].forEach(([t,a,z])=>mk(t,()=>{
  const cur=picker.get();const full=cur.slice(a,z).every(Boolean);for(let i=a;i<z;i++)cur[i]=full?0:1;picker.set(cur)}));
 mk("清空",()=>picker.set([]));
 return bar;
}
function toSlots48(a){return a&&a.length===24?a.flatMap(x=>[x,x]):a}   // 舊版 1 小時資料轉換
function legacySlots(hours){ // 舊版只存時數：從 19:00 起依序填入
 return hours.map(h=>{const n=Math.min(48,Math.round((Number(h)||0)*2));const a=Array(48).fill(0);for(let k=0;k<n;k++)a[(38+k)%48]=1;return a});
}
let dayPickers=[];
function readSlots(){return dayPickers.map(p=>p.get())}
function slotsHours(slots){return slots.map(a=>sum(a)/2)}
function renderHours(preset){
 const prev=(preset||readSlots()).map(toSlots48);const n=parseInt($("inDays").value,10);const box=$("hoursGrid");box.innerHTML="";dayPickers=[];
 if(!(n>=1&&n<=30)){$("hoursHint").textContent="請先輸入 1–30 的衝刺天數。";return}
 $("hoursHint").textContent="每格 30 分鐘：點一下選取，或按住滑鼠拖曳一次選多格；整天都不選代表當天休息。";
 const def=defaultPicker.get();const exam=$("inExam").checked;const start=$("inStart").value;
 for(let i=0;i<n;i++){
  const wrap=document.createElement("div");wrap.className="day-slots";
  const head=document.createElement("div");head.className="day-slots-head";
  const dl=dateLabel(start,i);
  const title=document.createElement("span");
  title.textContent=`Day ${i+1}`+(dl?`｜${dl}`:"")+((exam&&i===n-1)?"（考試日）":"");
  const cnt=document.createElement("span");cnt.className="cnt";
  head.append(title,cnt);
  const sumEl=document.createElement("div");sumEl.className="ranges muted small";
  const upd=a=>{const k=sum(a)/2;cnt.textContent=k?`${k} 小時`:"休息";sumEl.textContent=k?rangesText(a):"未選時段"};
  const picker=createSlotPicker(prev[i]||def,upd);
  const bar=quickBar(picker,()=>upd(picker.get()));
  const copy=document.createElement("button");copy.type="button";copy.textContent="複製到全部天";
  copy.addEventListener("click",()=>{const a=picker.get();dayPickers.forEach(p=>p.set(a));dayPickers.forEach(p=>p.refresh&&p.refresh())});
  bar.appendChild(copy);
  picker.refresh=()=>upd(picker.get());
  dayPickers.push(picker);upd(picker.get());
  wrap.append(head,sumEl,bar,picker.el);box.appendChild(wrap);
 }
}
$("inDays").addEventListener("input",()=>renderHours());
$("inStart").addEventListener("change",()=>renderHours());
$("inExam").addEventListener("change",()=>renderHours());
function updTotal(){const a=parseInt($("inCurL").value,10),b=parseInt($("inCurR").value,10);$("curTotal").value=(a>=0&&b>=0)?a+b:"—"}
$("inCurL").addEventListener("input",updTotal);$("inCurR").addEventListener("input",updTotal);
const defaultPicker=createSlotPicker(Array.from({length:48},(_,i)=>DEFAULT_SLOTS.includes(i)?1:0));
$("defaultSlots").appendChild(defaultPicker.el);
$("defaultSlots").appendChild(quickBar(defaultPicker,()=>{}));
$("applyDefault").addEventListener("click",()=>{const d=defaultPicker.get();renderHours(Array.from({length:parseInt($("inDays").value,10)||0},()=>d.slice()))});

function validate(){
 const errs=[];
 const n=parseInt($("inDays").value,10),curL=parseInt($("inCurL").value,10),curR=parseInt($("inCurR").value,10),tgt=parseInt($("inTgt").value,10);
 const cur=(curL||0)+(curR||0);
 if(!(n>=1&&n<=30))errs.push("衝刺天數需為 1–30 的整數。");
 if(!(curL>=5&&curL<=495))errs.push("目前聽力分數需介於 5–495。");
 if(!(curR>=5&&curR<=495))errs.push("目前閱讀分數需介於 5–495。");
 if(!(tgt>=10&&tgt<=990))errs.push("目標分數需介於 10–990。");
 if(curL>=5&&curR>=5&&tgt>=10&&tgt<=cur)errs.push("目標總分需要高於目前總分（聽力＋閱讀）。");
 const slots=readSlots();const hours=slotsHours(slots);
 if(n>=1&&n<=30){
if(hours.length!==n)errs.push("請先設定每天的學習時段。");
else if(hours.reduce((a,b)=>a+b,0)<=0)errs.push("總讀書時間不能是 0，至少要勾選一個時段。");
 }
 return {errs,cfg:{n,curL,curR,cur,tgt,hours,slots,start:$("inStart").value,exam:$("inExam").checked}};
}

function normalize(s){if(s&&s.curL==null){s.curL=round5(s.cur/2);s.curR=s.cur-s.curL}return s}
