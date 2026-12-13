# Darshana & Akshay wedding website

## Run locally
In this folder run `python -m http.server 8000`, then open http://localhost:8000.
For a mobile preview, open browser developer tools and turn on the device toolbar.

## Edit details
- Event times, story, photos: `CONFIG` at the top of `script.js`. The invitation music is the MP3 in this folder; update `CONFIG.music` there if you change the track.
- Names, parents, venue, date text: `index.html`. If the date or venue changes, also update `script.js` (calendar, share message, card image) and the map links.
- Photos: put compressed images (about 1600px wide) in `photos/` and list their paths.
- Check the map pin for the hall. If it is wrong, paste the exact coordinates into both map links.

## Save wishes (free, Google Sheets)
1. Create a Google Sheet. Open Extensions > Apps Script and paste:

```js
const sheet = () => SpreadsheetApp.getActiveSheet();
const out = d => ContentService.createTextOutput(JSON.stringify(d)).setMimeType(ContentService.MimeType.JSON);
const safe = v => /^[=+\-@]/.test(v || '') ? "'" + v : v || '';
function doPost(e) {
  const p = e.parameter;
  sheet().appendRow([new Date(), safe(p.type), safe(p.name), safe(p.guests), safe(p.attending), safe(p.message), '']);
  return out({ ok: true });
}
function doGet() {
  return out(sheet().getDataRange().getValues()
    .filter(r => r[1] === 'wish' && r[6] === 'yes')
    .map(r => ({ name: r[2], message: r[5] })));
}
```

2. Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**.
3. Paste the web app URL into `CONFIG.endpoint`.
4. Send a test RSVP and check the sheet.

To show a wish on the site, type `yes` in column G of its row.

## Deploy free
**Netlify:** go to app.netlify.com/drop and drag this folder in.

**GitHub Pages:** create a public repository, upload these files (with `index.html` at the top level), then Settings > Pages > Deploy from a branch > `main` / root.
