// Keep index.html usable offline: embed the maintained JSON without fetch().
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'question-banks/assessments.json'), 'utf8'));
const htmlPath = path.join(root, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const marker = /<!-- BEGIN ASSESSMENT DATA -->[\s\S]*?<!-- END ASSESSMENT DATA -->/;
if (!marker.test(html)) throw new Error('Missing assessment data markers');
const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const embedded = `<!-- BEGIN ASSESSMENT DATA -->\n<script type="application/json" id="assessment-data">${json}</script>\n<!-- END ASSESSMENT DATA -->`;
const updated = html.replace(marker, () => embedded);
if (process.argv.includes('--check')) {
  if (updated !== html) throw new Error('Embedded assessment bank is stale. Run node scripts/build-assessments.cjs');
  console.log(`Embedded bank matches ${data.questions.length} assessment questions.`);
} else {
  fs.writeFileSync(htmlPath, updated);
  console.log(`Embedded ${data.questions.length} assessment questions.`);
}
