import { RELEASES_JSON_URL, DISCORD_INVITE_URL, GITHUB_REPOSITORY_URL } from "./config.js";
const $ = s => document.querySelector(s);
$("#year").textContent = new Date().getFullYear();
["#discord-nav","#discord-main","#discord-footer"].forEach(s => { const a=$(s); if(a) a.href=DISCORD_INVITE_URL; });
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function dateLabel(value){if(!value)return "DATE NOT SET";const d=new Date(value+"T00:00:00");return Number.isNaN(d.getTime())?esc(value):d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});}
async function loadReleases(){
 const area=$("#release-area"), timeline=$("#changelog-list");
 try{
  if(RELEASES_JSON_URL.includes("YOUR_GITHUB")) throw new Error("Set your GitHub releases.json URL in config.js.");
  const res=await fetch(RELEASES_JSON_URL,{cache:"no-store"});if(!res.ok)throw new Error("Release feed not found. Check config.js and GitHub repository settings.");
  const feed=await res.json(), releases=Array.isArray(feed.releases)?feed.releases:[];
  if(!releases.length){area.innerHTML='<div class="release-card loading">No releases published yet. Check back soon.</div>';return;}
  releases.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  area.innerHTML=releases.map((r,i)=>`<article class="release-card ${i===0?"featured":""}"><div class="release-top"><span class="release-type">${i===0?"LATEST RELEASE":"OFFICIAL RELEASE"}</span><span class="release-version">v${esc(r.version||"")}</span></div><div class="release-icon">${i===0?"Z":"▦"}</div><h3>${esc(r.name||"ZEN CLIENT")}</h3><p>${esc(r.summary||"Official ZEN CLIENT release.")}</p><div class="release-date">RELEASED ${dateLabel(r.date)}</div><div class="release-actions">${r.apkUrl?`<a class="button button-blue" href="${esc(r.apkUrl)}" target="_blank" rel="noopener">DOWNLOAD APK ↓</a>`:""}${r.sourceUrl?`<a class="button button-outline" href="${esc(r.sourceUrl)}" target="_blank" rel="noopener">SOURCE ZIP ↗</a>`:""}</div></article>`).join("");
  timeline.innerHTML=releases.map(r=>`<article class="timeline-item"><span class="timeline-dot"></span><div><small>${dateLabel(r.date)} · VERSION ${esc(r.version||"")}</small><h3>${esc(r.name||"ZEN CLIENT")}</h3><p>${esc(r.notes||r.summary||"Release published.")}</p></div></article>`).join("");
 }catch(err){area.innerHTML=`<div class="release-card loading">${esc(err.message)}</div>`;}
}
$("#menu-btn")?.addEventListener("click",()=>$("#nav").classList.toggle("open"));
loadReleases();