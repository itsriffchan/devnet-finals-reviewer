const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'question-banks/assessments.json'), 'utf8'));
const report = JSON.parse(fs.readFileSync(path.join(root, 'question-banks/import-report.json'), 'utf8'));
const devnetStart = html.indexOf('let QUESTIONS = [');
const devnetEnd = html.indexOf('const MODULE_QUIZ_BANKS = [', devnetStart);
const devnet = vm.runInNewContext(html.slice(devnetStart, devnetEnd) + '\nJSON.stringify(QUESTIONS);');
const existing = JSON.parse(devnet);
const all = new Map([...existing, ...data.questions].map(q => [q.id, q]));
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/^\d+[.)]\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();

test('new questions have valid, stable IDs and answer indexes', () => {
  assert.equal(existing.length, 421);
  assert.equal(data.questions.length, 157);
  assert.equal(all.size, existing.length + data.questions.length);
  data.questions.forEach(q => {
    assert.ok(Number.isInteger(q.id) && q.id > 421);
    assert.ok(q.q.trim() && q.module.trim());
    assert.equal(typeof q.explanation, 'string');
    assert.ok(q.sources.some(source => source.assessment === q.module));
    if (q.type === 'match') {
      assert.ok(q.pairs.length >= 2);
      assert.equal(new Set(q.pairs.map(p => p.right)).size, q.pairs.length);
    } else {
      assert.ok(['single', 'multi'].includes(q.type));
      assert.ok(q.options.length >= 2 && q.options.every(o => typeof o === 'string' && o.trim()));
      assert.equal(new Set(q.options.map(o => o.trim().toLowerCase())).size, q.options.length);
      assert.equal(new Set(q.answer).size, q.answer.length);
      assert.ok(q.answer.every(i => Number.isInteger(i) && i >= 0 && i < q.options.length));
      assert.ok(q.type === 'single' ? q.answer.length === 1 : q.answer.length > 1);
    }
  });
});

test('assessment questions do not repeat each other or a DevNet stem', () => {
  const seen = new Set(existing.map(q => normalize(q.q)));
  data.questions.forEach(q => {
    assert.ok(!seen.has(normalize(q.q)), `Repeated question: ${q.id} ${q.q}`);
    seen.add(normalize(q.q));
  });
});

test('every question has one assessment home and shared references resolve', () => {
  const assigned = [];
  data.banks.forEach(bank => {
    assigned.push(...bank.questionIds);
    bank.questionIds.forEach(id => assert.equal(all.get(id)?.module, bank.module));
    assert.equal(new Set(bank.references.map(ref => ref.questionId)).size, bank.references.length);
    bank.references.forEach(ref => {
      assert.ok(!bank.questionIds.includes(ref.questionId));
      assert.equal(all.get(ref.questionId)?.module, ref.module);
      assert.equal(ref.collection, ref.questionId <= 421 ? 'reviewer' : 'assessments');
    });
  });
  assert.equal(new Set(assigned).size, data.questions.length);
  assert.equal(assigned.length, data.questions.length);
  const formative6 = data.banks.find(bank => bank.module === 'Formative Assessment 6');
  assert.equal(formative6.questionIds.length, 0);
  assert.equal(formative6.references.length, 26);
});

test('all six supplied sources and declared SA3 appearances are accounted for', () => {
  const counts = [...report.occurrences.reduce((map, row) => map.set(row.source, (map.get(row.source) || 0) + 1), new Map()).values()].sort((a,b) => a-b);
  assert.deepEqual(counts, [40, 40, 50, 50, 99, 113]);
  assert.equal(report.occurrences.length, report.summary.sourceOccurrences);
  assert.equal(report.summary.uniqueNewQuestions, data.questions.length);
  const keys = report.occurrences.map(row => `${row.source}:${row.number}`);
  assert.equal(new Set(keys).size, keys.length);
  report.occurrences.forEach(row => {
    if (row.status === 'needs-review') assert.ok(!row.questionId && row.note);
    else {
      assert.ok(all.has(row.questionId));
      assert.equal(all.get(row.questionId).module, row.canonicalModule);
    }
  });
  assert.equal(report.occurrences.filter(row => row.answerConflict).length, 4);
  assert.equal(report.occurrences.filter(row => row.status === 'needs-review').length, 1);
});

test('offline embedded bank matches the maintained JSON', () => {
  const embedded = html.match(/<script type="application\/json" id="assessment-data">([\s\S]*?)<\/script>/);
  assert.ok(embedded);
  assert.deepEqual(JSON.parse(embedded[1]), data);
  for (const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(script[1]);
});
