// DEMO-ONLY CLIENT-SIDE LOGIN. Do not treat this as secure authentication.
const USERNAME = "root";
const PASSWORD = "root";
const $ = s => document.querySelector(s);
const loginBox=$("#login-box"), dashboard=$("#admin-dashboard");
function showDashboard(){loginBox.hidden=true;dashboard.hidden=false;}
$("#login-form").addEventListener("submit",e=>{
 e.preventDefault();
 if($("#username").value===USERNAME && $("#password").value===PASSWORD){sessionStorage.setItem("zen-root-session","1");$("#login-msg").textContent="Access granted.";showDashboard();}
 else $("#login-msg").textContent="Invalid username or password.";
});
if(sessionStorage.getItem("zen-root-session")==="1")showDashboard();
$("#logout").addEventListener("click",()=>{sessionStorage.removeItem("zen-root-session");dashboard.hidden=true;loginBox.hidden=false;$("#password").value="";});
function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("#release-form").addEventListener("submit",e=>{
 e.preventDefault();
 const version=$("#version").value.trim(), name=$("#release-name").value.trim();
 const apk=$("#apk-url").value.trim(), zip=$("#zip-url").value.trim();
 if(!apk&&!zip){alert("Add at least one GitHub Release asset URL.");return;}
 const urls=[apk,zip].filter(Boolean);
 if(urls.some(u=>!/^https:\/\/(github\.com|objects\.githubusercontent\.com)\//i.test(u))){alert("For this setup, use HTTPS GitHub release asset URLs.");return;}
 const date=$("#release-date").value || new Date().toISOString().slice(0,10);
 const notes=$("#notes").value.trim();
 const release={name,version,date,summary:notes.split("\n").filter(Boolean)[0]||"Official ZEN CLIENT release.",notes,apkUrl:apk,sourceUrl:zip};
 const current={project:"ZEN CLIENT",latest:version,releases:[release]};
 const output=JSON.stringify(current,null,2);
 $("#json-output").textContent=output;
 $("#copy-code").disabled=false;
 $("#copy-msg").textContent="Code generated. Copy it and paste into releases.json on GitHub.";
});
$("#copy-code").addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText($("#json-output").textContent);$("#copy-msg").textContent="Copied! Paste it into releases.json on GitHub.";}
 catch(e){$("#copy-msg").textContent="Select the JSON text and copy it manually.";}
});
