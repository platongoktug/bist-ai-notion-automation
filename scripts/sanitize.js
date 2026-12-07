// Makes exported n8n workflows safe to publish.
// Usage: node scripts/sanitize.js <exportDir> <outDir> [idMap.json]
// idMap.json (optional, keep it out of git): { "<notion-id>": "YOUR_PORTFOY_DATABASE_ID", ... }
const fs = require('fs');
const path = require('path');
const [inDir, outDir, mapFile] = process.argv.slice(2);
const idMap = mapFile && fs.existsSync(mapFile) ? JSON.parse(fs.readFileSync(mapFile, 'utf8')) : {};
const norm = s => s.replace(/-/g, '').toLowerCase();
const known = Object.fromEntries(Object.entries(idMap).map(([k, v]) => [norm(k), v]));
fs.mkdirSync(outDir, { recursive: true });

const slug = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I')
  .replace(/→/g, 'to').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const UUID = /\b[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\b/gi;

const nameById = {};
const files = fs.readdirSync(inDir).filter(f => f.endsWith('.json'));
for (const f of files) { const w = JSON.parse(fs.readFileSync(path.join(inDir, f), 'utf8')); nameById[w.id] = w.name; }

for (const f of files) {
  const wf = JSON.parse(fs.readFileSync(path.join(inDir, f), 'utf8'));
  if (wf.name.startsWith('_tmp')) continue;
  const nodeIds = new Set(wf.nodes.map(n => n.id.toLowerCase()));
  const nodes = wf.nodes.map(n => {
    const c = JSON.parse(JSON.stringify(n));
    delete c.webhookId;
    if (c.credentials) for (const k of Object.keys(c.credentials)) c.credentials[k] = { id: 'REPLACE_ME', name: c.credentials[k].name };
    for (const key of ['dataSourceId', 'databaseId']) {
      const v = c.parameters?.[key];
      if (v && typeof v === 'object' && v.__rl && !String(v.value).startsWith('=')) c.parameters[key] = { __rl: true, value: 'YOUR_NOTION_DATABASE_ID', mode: 'id' };
    }
    return c;
  });
  const settings = { ...(wf.settings || {}) };
  if (settings.errorWorkflow) settings.errorWorkflow = 'ERROR_WORKFLOW_ID (' + (nameById[settings.errorWorkflow] || 'error workflow') + ')';
  const clean = { name: wf.name, nodes, connections: wf.connections, settings, active: false, tags: [], pinData: {} };
  let text = JSON.stringify(clean, null, 2);
  // keep n8n's own random ids (node ids, condition ids: always a JSON "id" field); replace everything else
  text = text.replace(UUID, (m, off, s) => {
    if (known[norm(m)]) return known[norm(m)];
    if (nodeIds.has(m.toLowerCase()) || /"id": "$/.test(s.slice(Math.max(0, off - 7), off))) return m;
    return 'YOUR_NOTION_ID';
  });
  text = text.replace(/https:\/\/(app\.|www\.)?notion\.(so|com)\/[^"\\\s]*/g, 'https://www.notion.so/YOUR_PAGE')
             .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, 'you@example.com');
  fs.writeFileSync(path.join(outDir, slug(wf.name) + '.json'), text + '\n');
  console.log('sanitized:', wf.name);
}
