import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const $ = s => document.querySelector(s);
const loginPanel = $("#login-panel"), dashboard = $("#dashboard");
const validConfig = !SUPABASE_URL.includes("YOUR_PROJECT_ID") && !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
if (!validConfig) $("#login-message").textContent = "Setup required: configure config.js before signing in.";

let supabase;
if (validConfig) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const { data: { session } } = await supabase.auth.getSession();
  if (session) await enterDashboard(session.user);
}
function msg(selector, text, bad = false) {
  const el = $(selector); el.textContent = text; el.style.color = bad ? "#ff9ba9" : "#73d4ff";
}
async function enterDashboard(user) {
  // Database RLS is the real security boundary; this check only controls the UI.
  const { data: admin, error } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error || !admin) {
    await supabase.auth.signOut();
    loginPanel.hidden = false; dashboard.hidden = true;
    msg("#login-message", "This account is not authorized as an administrator.", true);
    return;
  }
  loginPanel.hidden = true; dashboard.hidden = false;
  $("#signed-in-as").textContent = `Signed in as ${user.email || user.id}`;
  await loadAdminFiles();
}
$("#login-form").addEventListener("submit", async e => {
  e.preventDefault(); if (!supabase) return;
  msg("#login-message", "Signing in...");
  const { data, error } = await supabase.auth.signInWithPassword({ email: $("#email").value.trim(), password: $("#password").value });
  if (error) msg("#login-message", error.message, true);
  else await enterDashboard(data.user);
});
$("#logout-btn").addEventListener("click", async () => { await supabase.auth.signOut(); dashboard.hidden = true; loginPanel.hidden = false; });
function safeName(name) { return name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(0, 100); }
function escapeHTML(value = "") { return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }
async function loadAdminFiles() {
  const { data, error } = await supabase.from("client_files").select("*").order("created_at", { ascending: false });
  if (error) { $("#admin-files").innerHTML = `<p class="empty">Could not load files: ${escapeHTML(error.message)}</p>`; return; }
  if (!data.length) { $("#admin-files").innerHTML = '<p class="empty">No releases published yet.</p>'; return; }
  $("#admin-files").innerHTML = data.map(f => `<div class="admin-file">
    <strong>${escapeHTML(f.name)}</strong><small>${f.file_type.toUpperCase()} · v${escapeHTML(f.version)} · ${new Date(f.created_at).toLocaleString()}</small>
    <div class="admin-file-actions"><a class="mini-btn" href="${escapeHTML(f.public_url)}" target="_blank" rel="noopener">OPEN FILE ↗</a><button class="mini-btn danger" data-delete="${escapeHTML(f.id)}" data-path="${escapeHTML(f.storage_path)}">DELETE</button></div>
  </div>`).join("");
  $("#admin-files").querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", () => deleteFile(btn.dataset.delete, btn.dataset.path)));
}
$("#upload-form").addEventListener("submit", async e => {
  e.preventDefault();
  const button = $("#upload-btn"); button.disabled = true; button.textContent = "UPLOADING...";
  try {
    const file = $("#release-file").files[0], type = $("#file-type").value;
    if (!file) throw new Error("Choose a file first.");
    const ext = file.name.toLowerCase().split(".").pop();
    if ((type === "apk" && ext !== "apk") || (type === "source" && ext !== "zip")) throw new Error("Selected file extension does not match the chosen file type.");
    const maxBytes = 100 * 1024 * 1024;
    if (file.size > maxBytes) throw new Error("This starter upload form is limited to 100 MB. Adjust your Supabase bucket and this limit if needed.");
    const id = crypto.randomUUID(), path = `${type}/${id}-${safeName(file.name)}`;
    const { error: uploadError } = await supabase.storage.from("zen-releases").upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type || "application/octet-stream" });
    if (uploadError) throw uploadError;
    const { data: urlData } = supabase.storage.from("zen-releases").getPublicUrl(path);
    const row = {
      id, name: $("#release-name").value.trim(), version: $("#version").value.trim(),
      file_type: type, description: $("#description").value.trim(),
      storage_path: path, public_url: urlData.publicUrl, file_size: file.size
    };
    const { error: dbError } = await supabase.from("client_files").insert(row);
    if (dbError) {
      await supabase.storage.from("zen-releases").remove([path]);
      throw dbError;
    }
    msg("#upload-message", "Release uploaded and published successfully.");
    $("#upload-form").reset(); await loadAdminFiles();
  } catch (err) { msg("#upload-message", err.message || "Upload failed.", true); }
  finally { button.disabled = false; button.textContent = "UPLOAD RELEASE ↑"; }
});
async function deleteFile(id, path) {
  if (!confirm("Delete this release from the website and storage?")) return;
  const { error: storageError } = await supabase.storage.from("zen-releases").remove([path]);
  if (storageError) { alert(`Storage delete failed: ${storageError.message}`); return; }
  const { error } = await supabase.from("client_files").delete().eq("id", id);
  if (error) alert(`Database delete failed: ${error.message}`);
  await loadAdminFiles();
}
