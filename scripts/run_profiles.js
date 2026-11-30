// Runs each evaluation profile through the real page in headless Chrome and saves PDF and PNG results.
// Answers are parsed from evaluation/profile_inputs.md so nothing is retyped by hand.
// Usage: npm run build && npm run evaluate   (Node 22+, Google Chrome installed)
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const Q = require('../js/questions.js');
const { evaluate } = require('../js/logic.js');

const ROOT = path.resolve(__dirname, '..');
const INPUTS = path.join(ROOT, 'evaluation', 'profile_inputs.md');
const OUT = path.join(ROOT, 'evaluation');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;

function parseAnswer(id, cell) {
  const q = Q.allQuestions().find((x) => x.id === id);
  if (q.type === 'scale') {
    const m = cell.match(/\((\d)\)\s*$/);
    if (!m) throw new Error(`No score for ${id}: ${cell}`);
    return Number(m[1]);
  }
  if (q.type === 'setup') {
    if (/^Mostly separate/i.test(cell)) return 'separate';
    if (/^Integrated core/i.test(cell)) return 'core';
    if (/^One integrated platform/i.test(cell)) return 'platform';
  }
  if (q.type === 'categorical') {
    if (/^Not sure$/i.test(cell)) return 'unsure';
    if (/^Yes$/i.test(cell)) return 'yes';
    if (/^No$/i.test(cell)) return 'no';
  }
  throw new Error(`Cannot parse ${id}: ${cell}`);
}

function parseProfiles(markdown) {
  const profiles = [];
  let current = null;
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^## Profile ([A-D]): (.+)$/);
    if (heading) {
      current = { id: heading[1], description: heading[2], answers: {} };
      profiles.push(current);
      continue;
    }
    const row = current && line.match(/^\| ([A-Z]{2}\d) \| ([^|]+) \|/);
    if (row) current.answers[row[1]] = parseAnswer(row[1], row[2].trim());
  }
  const expected = Q.allQuestions().map((q) => q.id);
  for (const p of profiles) {
    const missing = expected.filter((id) => !(id in p.answers));
    if (missing.length || Object.keys(p.answers).length !== expected.length) throw new Error(`Profile ${p.id} incomplete: ${missing}`);
  }
  return profiles;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function cdpSession(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let nextId = 1;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else if (msg.method) {
      listeners.forEach((fn) => fn(msg));
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (method) => new Promise((resolve) => {
    const fn = (msg) => { if (msg.method === method) { listeners.splice(listeners.indexOf(fn), 1); resolve(msg.params); } };
    listeners.push(fn);
  });
  return { send, once, close: () => ws.close() };
}

async function main() {
  const profiles = parseProfiles(fs.readFileSync(INPUTS, 'utf8'));
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'diag-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`, '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  const summary = [];
  try {
    let target;
    for (let i = 0; i < 50 && !target; i++) {
      await sleep(200);
      try {
        const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
        target = list.find((t) => t.type === 'page');
      } catch { /* Chrome still starting */ }
    }
    if (!target) throw new Error('Chrome did not start');
    const cdp = await cdpSession(target.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    const built = path.join(ROOT, 'dist', 'index.html');
    if (!fs.existsSync(built)) throw new Error('Run "npm run build" first: dist/index.html is missing');
    const pageUrl = 'file://' + built;

    for (const p of profiles) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1200, deviceScaleFactor: 1, mobile: false });
      const loaded = cdp.once('Page.loadEventFired');
      await cdp.send('Page.navigate', { url: pageUrl });
      await loaded;
      // Steps through the questionnaire, answering every question shown on each step.
      const fill = `(async () => {
        const answers = ${JSON.stringify(p.answers)};
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const answered = new Set();
        for (let step = 0; step < 20 && !document.getElementById('results'); step++) {
          const names = [...new Set([...document.querySelectorAll('input[type=radio]')].map((i) => i.name))];
          for (const name of names) {
            const input = document.querySelector('input[name="' + name + '"][value="' + answers[name] + '"]');
            if (!input) throw new Error('No input for ' + name + '=' + answers[name]);
            if (!input.checked) input.click();
            answered.add(name);
            await wait(10);
          }
          document.querySelector('button[type=submit]').click();
          await wait(100);
        }
        if (!document.getElementById('results')) throw new Error('Results not shown');
        if (answered.size !== Object.keys(answers).length) throw new Error('Answered ' + answered.size + ' questions');
        const rec = document.querySelector('.recommendation').insertAdjacentElement('beforebegin', document.createElement('p'));
        rec.className = 'small';
        rec.textContent = 'Evaluation profile ${p.id}: ${p.description.replace(/'/g, "\\'")}';
        return {
          outcome: document.querySelector('.outcome').textContent,
          rules: [...document.querySelectorAll('.rules li')].map((li) => li.textContent),
          levels: [...document.querySelectorAll('.dimension-result')].map((d) => d.querySelector('h3').firstChild.textContent.trim() + ': ' + d.querySelector('.level-text').textContent),
          safeguards: [...document.querySelectorAll('.safeguard')].map((s) => s.textContent),
        };
      })()`;
      const res = await cdp.send('Runtime.evaluate', { expression: fill, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) throw new Error(`Profile ${p.id}: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}`);
      const dom = res.result.value;

      const pdf = await cdp.send('Page.printToPDF', { printBackground: true, paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.5, marginBottom: 0.5, marginLeft: 0.5, marginRight: 0.5 });
      fs.writeFileSync(path.join(OUT, `profile_${p.id}.pdf`), Buffer.from(pdf.data, 'base64'));
      const metrics = await cdp.send('Page.getLayoutMetrics');
      const height = Math.ceil(metrics.cssContentSize.height);
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height, deviceScaleFactor: 1, mobile: false });
      const png = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      fs.writeFileSync(path.join(OUT, `profile_${p.id}.png`), Buffer.from(png.data, 'base64'));

      const direct = evaluate(p.answers);
      if (direct.outcomeLabel !== dom.outcome) throw new Error(`Profile ${p.id}: page and logic disagree`);
      summary.push({ id: p.id, description: p.description, answers: p.answers, dom, levels: direct.levels, outcome: direct.outcome, target: direct.target, baseTarget: direct.baseTarget });
    }
    cdp.close();
  } finally {
    const exited = new Promise((r) => chrome.once('exit', r));
    chrome.kill();
    await exited;
    fs.rmSync(userDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  fs.writeFileSync(path.join(OUT, 'run_output.json'), JSON.stringify(summary, null, 2) + '\n');
  for (const s of summary) {
    console.log(`\nProfile ${s.id}: ${s.dom.outcome}`);
    s.dom.levels.forEach((l) => console.log('  ' + l));
    s.dom.rules.forEach((r) => console.log('  - ' + r));
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
