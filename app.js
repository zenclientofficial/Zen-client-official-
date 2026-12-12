import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const list = document.querySelector("#download-list");
document.querySelector("#year").textContent = new Date().getFullYear();

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function formatSize(bytes) {
  if (!Number.isFinite(bytes)) return "File size unavailable";
  const units = ["B","KB","MB","GB"]; let n = bytes, i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(i ? 1 : 0)} ${units[i]}`;
}
function showError(message) {
  list.innerHTML = `<div class="loading-card">${escapeHTML(message)}</div>`;
}
if (SUPABASE_URL.includes("YOUR_PROJECT_ID") || SUPABASE_ANON_KEY.includes("YOUR_SUPABASE")) {
  showError("Website setup needed: add your Supabase URL and anon key in config.js.");
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const { data, error } = await supabase.from("client_files").select("*").order("created_at", { ascending: false });
  if (error) showError("Could not load releases. Please try again later.");
  else if (!data?.length) showError("No releases published yet. Check back soon.");
  else {
    list.innerHTML = data.map(file => {
      const isApk = file.file_type === "apk";
      return `<article class="download-card">
        <span class="file-tag">${isApk ? "ANDROID APK" : "SOURCE CODE ZIP"}</span>
        <h3>${escapeHTML(file.name)}</h3>
        <p>${escapeHTML(file.description || "Official ZEN CLIENT release.")}</p>
        <div class="file-meta">VERSION ${escapeHTML(file.version)} · ${formatSize(file.file_size)} · ${new Date(file.created_at).toLocaleDateString()}</div>
        <a class="btn primary" href="${escapeHTML(file.public_url)}" target="_blank" rel="noopener">DOWNLOAD ${isApk ? "APK" : "SOURCE ZIP"} ↓</a>
      </article>`;
    }).join("");
  }
}