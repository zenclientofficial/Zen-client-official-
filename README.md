# ZEN CLIENT Website — GitHub + Vercel

A static Minecraft-inspired website. No Supabase or database required.
The Admin page creates JSON release metadata. You upload APK/ZIP assets to GitHub Releases, then paste the generated JSON into `releases.json`.

## Admin demo login
- Username: `root`
- Password: `root`

**SECURITY WARNING:** This is a static, client-side demo login. Anyone can inspect `admin.js` and see the credentials or bypass the login. It is not suitable for protecting sensitive actions. Since your requested workflow is to generate metadata and manually paste it into GitHub, the admin page does not have permission to modify GitHub directly. Keep the repository safe and do not put private files in public releases. For real protected admin access, a server-side API with secrets and proper authentication is required.

## Setup
1. Create a GitHub repository and upload all files in this folder.
2. Edit `config.js`:
   - `RELEASES_JSON_URL`: use `https://raw.githubusercontent.com/USERNAME/REPO/main/releases.json`
   - `DISCORD_INVITE_URL`: paste your Discord invite.
   - `GITHUB_REPOSITORY_URL`: your repo URL.
3. Commit the changes.
4. Import the repository into Vercel. Choose Framework Preset **Other**, no build command, output directory `.`.
5. Deploy.

## Publish a release
1. Open your GitHub repository → Releases → Draft a new release.
2. Add a tag, e.g. `v1.0.1`, and upload the `.apk` and/or `.zip` as release assets.
3. Publish the GitHub Release. Copy each asset's download URL.
4. Open `your-site/admin.html`. Login with `root` / `root`.
5. Fill release name, version, date, APK URL, Source ZIP URL and update notes.
6. Click **Generate GitHub Code** and copy the JSON.
7. Open `releases.json` in your GitHub repository, click Edit, replace its contents with the generated JSON, and commit.
8. Refresh your website. New download buttons and changelog will appear.

## Notes
- This version replaces the previous Supabase project entirely.
- `releases.json` is public because the website needs to read it. It contains release metadata and download URLs only.
- GitHub Release assets are hosted by GitHub, not by Vercel.
- The current generator keeps only the newly generated release in the JSON. To maintain a full release history, merge the new release object into the existing `releases` array instead of replacing older entries. (The public website displays all entries present in that array.)
- Do not use a GitHub Personal Access Token in browser JavaScript.
