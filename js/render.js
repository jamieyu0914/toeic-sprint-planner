/* ---------- Render ---------- */
let config=null,plan=[],savedChecks={};
function pctBar(cur,tgt){return Math.max(0,Math.min(100,cur/tgt*100)).toFixed(1)}
function renderApp(){
 const c=config,totalMin=c.hours.reduce((a,b)=>a+b,0)*60;
 const gap=c.tgt-c.cur;
 const curL=c.curL,curR=c.curR,W=weights(c);
 let tgtL=Math.min(495,round5(curL+gap/2)),tgtR=c.tgt-tgtL;
 if(tgtR>495){tgtR=495;tgtL=c.tgt-495}
 document.title=`TOEIC ${c.n} 天衝刺計畫｜${c.cur} → ${c.tgt}`;
 $("eyebrow").textContent=`${c.n}-DAY TOEIC SPRINT PLAN`;
 $("heroTitle").textContent=`TOEIC ${c.n} 天衝刺計畫`;
 $("heroSub").textContent=`從 ${c.cur} 分出發，集中改善聽力辨識、閱讀速度與高頻單字。`;
 $("stDays").textContent=c.n;$("stCur").textContent=c.cur;$("stTgt").textContent=c.tgt;$("stHrs").textContent=fmtHr(totalMin);
 $("footer").textContent=`TOEIC ${c.n} 天衝刺計畫｜${c.cur} → ${c.tgt}　·　可用瀏覽器列印或另存為 PDF`;
 $("ovThreeTitle").textContent=`${c.n} 天`;
 $("pillL").textContent=`Listening ${curL} → ${tgtL}`;$("pillR").textContent=`Reading ${curR} → ${tgtR}`;
 const h=totalMin/60,hf=x=>(Math.round(x*10)/10)+" 小時";
 $("ovTop").innerHTML=`
<div class="card"><h3>目前成績與目標</h3>
 <div class="score-row"><span>總分</span><strong>${c.cur} → ${c.tgt}</strong></div><div class="bar"><span class="gold" style="width:${pctBar(c.cur,c.tgt)}%"></span></div>
 <div class="score-row"><span>Listening 聽力</span><strong>${curL} → ${tgtL}</strong></div><div class="bar"><span class="blue" style="width:${pctBar(curL,tgtL)}%"></span></div>
 <div class="score-row"><span>Reading 閱讀</span><strong>${curR} → ${tgtR}</strong></div><div class="bar"><span class="green" style="width:${pctBar(curR,tgtR)}%"></span></div>
 <p class="muted small">目標總分的提升幅度平均分配給聽力與閱讀（單科上限 495）。目標是挑戰目標，不是保證分數。</p></div>
<div class="card"><h3>每天訓練重心</h3>
 <div class="score-row"><span>聽力（約 ${hf(h*W.L/100)}）</span><b>${W.L}%</b></div><div class="bar"><span class="blue" style="width:${W.L}%"></span></div>
 <div class="score-row"><span>閱讀（約 ${hf(h*W.R/100)}）</span><b>${W.R}%</b></div><div class="bar"><span class="green" style="width:${W.R}%"></span></div>
 <div class="score-row"><span>單字／錯題（約 ${hf(h*.2)}）</span><b>20%</b></div><div class="bar"><span class="gold" style="width:20%"></span></div>
 <p class="muted small">練習品質比單純累積時數更重要；長時段請安排短暫休息。</p></div>`;
 const pph=gap/h;let lvl;
 if(pph<=2)lvl="以這個時數來看，目標屬於相對穩健的範圍，重點是把每次練習的檢討做紮實。";
 else if(pph<=4)lvl="目標具有挑戰性，需要練習品質與錯題檢討都到位，並盡量按計畫完成每天時數。";
 else lvl="提升幅度相對於可用時數偏大，建議把目標視為挑戰目標；可考慮增加時數、延長天數，或先設定較保守的目標。";
 $("ovPace").innerHTML=`<h3>計畫概況</h3>
<table><tbody>
 <tr><td>分數差距</td><td><b>${gap} 分</b></td></tr>
 <tr><td>總讀書時間</td><td><b>${fmtHr(totalMin)}</b>（平均每天 ${hf(h/c.n)}）</td></tr>
 <tr><td>平均每小時需提升</td><td><b>${(Math.round(pph*10)/10)} 分</b></td></tr>
</tbody></table>
<p>${lvl}</p><p class="muted small">這只是依分數差距與時數做的粗略參考，個人基礎與練習效率差異很大，並非預測。</p>`;
 $("schedIntro").textContent=`依你輸入的每日時數自動分配（聽力約 ${W.L}%、閱讀約 ${W.R}%、單字／錯題 20%；分數較低的一科會多分配一些時間）。`+(c.exam?"最後一天視為考試日，只安排輕量複習；若實際考試日期不同，請以正式通知為準。":"")+(plan.some(d=>d.title.includes("模擬考"))?"":"");
 renderSchedule();updateProgress();
}
function renderSchedule(){
 const dayRoot=$("days");dayRoot.innerHTML="";
 plan.forEach((d,i)=>{
const details=document.createElement("details");details.className="day";if(i===0)details.open=true;
const summary=document.createElement("summary");
summary.innerHTML=`<span>${d.title}</span><span class="muted small">${d.date?d.date+"｜":""}${d.total?fmtDur(d.total):"休息"}</span>`;details.appendChild(summary);
const body=document.createElement("div");body.className="daybody";
const table=document.createElement("table");table.innerHTML="<thead><tr><th>時長</th><th>練習內容</th><th>完成</th></tr></thead>";
const tbody=document.createElement("tbody");
d.items.forEach((it,j)=>{
 const key=i+"-"+j;const tr=document.createElement("tr");
 const td1=document.createElement("td");td1.className="dur";td1.textContent=fmtDur(it.m);
 const td2=document.createElement("td");td2.textContent=it.t;
 const td3=document.createElement("td");
 if(!it.rest){const cb=document.createElement("input");cb.type="checkbox";cb.checked=!!savedChecks[key];cb.setAttribute("aria-label","完成 "+it.t);
  cb.addEventListener("change",()=>{savedChecks[key]=cb.checked;LS.set("toeicChecks",savedChecks);updateProgress()});td3.appendChild(cb)}
 tr.append(td1,td2,td3);tbody.appendChild(tr);
});
table.appendChild(tbody);body.appendChild(table);details.appendChild(body);dayRoot.appendChild(details);
 });
}
function updateProgress(){
 let total=0,done=0,days=0,daysDone=0;
 plan.forEach((d,i)=>{const real=d.items.map((it,j)=>({it,j})).filter(x=>!x.it.rest);if(!real.length)return;days++;
let all=true;real.forEach(x=>{total++;if(savedChecks[i+"-"+x.j])done++;else all=false});if(all)daysDone++});
 $("overallProgress").style.width=(days?daysDone/days*100:0)+"%";
 $("progressText").textContent=`${daysDone} / ${days} 天完成（已完成 ${done} / ${total} 個項目）`;
}
