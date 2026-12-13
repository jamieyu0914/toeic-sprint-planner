/* ---------- Init ---------- */
(function init(){
 const s=normalize(LS.get("toeicConfig",null));
 if(s){$("inDays").value=s.n;$("inCurL").value=s.curL;$("inCurR").value=s.curR;updTotal();$("inTgt").value=s.tgt;$("inStart").value=s.start||todayStr();$("inExam").checked=s.exam;
savedChecks=LS.get("toeicChecks",{});renderHours(s.slots||legacySlots(s.hours));$("resumeBtn").hidden=false}
 else{$("inStart").value=todayStr();renderHours()}
})();
