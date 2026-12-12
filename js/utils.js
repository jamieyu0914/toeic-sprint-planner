/* ---------- Utilities ---------- */
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const round5=x=>Math.round(x/5)*5, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const WD="日一二三四五六";
function fmtDur(m){if(m==null)return"—";const h=Math.floor(m/60),r=m%60;return h?(r?`${h} 小時 ${r} 分`:`${h} 小時`):`${r} 分鐘`}
function fmtHr(min){return (Math.round(min/6)/10)+" hr"}
function dateOf(start,i){if(!start)return null;const p=start.split("-").map(Number);if(p.length!==3||p.some(isNaN))return null;return new Date(p[0],p[1]-1,p[2]+i)}
function dateLabel(start,i){const d=dateOf(start,i);return d?`${d.getMonth()+1}/${d.getDate()}（${WD[d.getDay()]}）`:""}
function todayStr(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
