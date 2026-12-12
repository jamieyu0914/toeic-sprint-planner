/* ---------- View switching ---------- */
function showApp(){
 plan=buildPlan(config);renderApp();
 $("setup").hidden=true;$("app").hidden=false;$("heroStats").hidden=false;$("heroActions").hidden=false;
 document.querySelectorAll(".tab").forEach((b,i)=>b.classList.toggle("active",i===0));
 document.querySelectorAll(".page").forEach((p,i)=>p.classList.toggle("active",i===0));
 window.scrollTo({top:0});
}
function showSetup(){
 $("setup").hidden=false;$("app").hidden=true;$("heroStats").hidden=true;$("heroActions").hidden=true;
 $("eyebrow").textContent="TOEIC SPRINT PLANNER";$("heroTitle").textContent="TOEIC 衝刺計畫";
 $("heroSub").textContent="輸入衝刺天數、目前分數、目標分數與每天可讀書的時間，自動產生專屬計畫。";
 document.title="TOEIC 衝刺計畫";window.scrollTo({top:0});
}
$("genBtn").addEventListener("click",()=>{
 const {errs,cfg}=validate();const box=$("errBox");
 if(errs.length){box.innerHTML="<ul>"+errs.map(e=>`<li>${e}</li>`).join("")+"</ul>";box.hidden=false;box.scrollIntoView({behavior:"smooth",block:"center"});return}
 box.hidden=true;
 const prev=LS.get("toeicConfig",null);
 const same=prev&&JSON.stringify(prev)===JSON.stringify(cfg);
 if(!same){savedChecks={};LS.set("toeicChecks",savedChecks)}
 config=cfg;LS.set("toeicConfig",cfg);showApp();
});
$("resumeBtn").addEventListener("click",()=>{const s=normalize(LS.get("toeicConfig",null));if(!s)return;config=s;savedChecks=LS.get("toeicChecks",{});showApp()});
$("editBtn").addEventListener("click",showSetup);
