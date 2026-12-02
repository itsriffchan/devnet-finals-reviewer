const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const section = (start, end) => {
  const from = html.indexOf(start);
  const to = html.indexOf(end, from);
  assert.ok(from >= 0 && to > from, `Missing section: ${start}`);
  return html.slice(from, to);
};
const devnet = vm.runInNewContext(section('let QUESTIONS = [', 'const MODULE_QUIZ_BANKS = [') + '\nQUESTIONS;');
const assessments = JSON.parse(fs.readFileSync(path.join(root, 'question-banks/assessments.json'), 'utf8')).questions;
const questions = JSON.parse(JSON.stringify([...devnet, ...assessments]));
const matching = questions.filter(q => q.type === 'match');
const gradingCode = section('function getMatchingRowResults(', 'function selectMatch(');
const helpers = vm.runInNewContext(gradingCode + '\n({getMatchingRowResults, regradeGroupedMatches});');
const canonical = q => Object.fromEntries(q.pairs.map((p, i) => [i, p.right]));
const results = (q, answers) => Array.from(helpers.getMatchingRowResults(q, answers));

function harness(q, answers, checked = {}) {
  const elements = new Map();
  const sandbox = {
    QUESTIONS: [q], state: { answers: { [q.id]: answers }, checked, flagged: {} },
    filterMode: 'all', searchTerm: '', currentPos: 0, studyMode: false,
    pinnedFilteredQuestionId: null, EMBEDDED_IMAGES: {}, ASSESSMENT_DATA: { banks: [] },
    document: {
      querySelectorAll: () => [],
      getElementById: id => {
        if (!elements.has(id)) elements.set(id, {});
        return elements.get(id);
      }
    },
    updateStats() {}, renderSidebar() {}, positionReviewMenus() {},
    saveState() {}, checkSetCompletion() {},
    getFilteredIndices: () => [0], getCompletionScopeQuestions: () => [q],
    getChoiceOrder: question => question.pairs.map((_, i) => i).reverse()
  };
  vm.createContext(sandbox);
  vm.runInContext(gradingCode
    + section('function hasSelection(', 'function updateStats(')
    + section('function escapeHtml(', 'function prevQ('), sandbox);
  return { sandbox, elements };
}

test('all 38 matching questions accept their existing keys; only IDs 246 and 250 repeat categories', () => {
  assert.equal(matching.length, 38);
  assert.deepEqual(matching.filter(q => new Set(q.pairs.map(p => p.left)).size < q.pairs.length).map(q => q.id), [246, 250]);
  matching.forEach(q => assert.ok(results(q, canonical(q)).every(Boolean), `ID ${q.id}`));
});

for (const id of [246, 250]) {
  const q = questions.find(q => q.id === id);
  test(`ID ${id} accepts every within-category ordering in scoring and row feedback`, () => {
    // Three categories with two slots each: all eight combinations must pass.
    for (let mask = 0; mask < 8; mask++) {
      const answers = canonical(q);
      for (let group = 0; group < 3; group++) {
        const i = group * 2;
        if (mask & (1 << group)) [answers[i], answers[i + 1]] = [answers[i + 1], answers[i]];
      }
      const { sandbox, elements } = harness(q, answers);
      sandbox.checkAnswer(id);
      assert.equal(sandbox.state.checked[id], true, `mask ${mask}`);
      const rendered = elements.get('question-card').innerHTML;
      assert.equal((rendered.match(/class="match-row-correct"/g) || []).length, 6);
      assert.ok(!rendered.includes('match-row-wrong'));
    }
  });

  test(`ID ${id} rejects repeated answers, cross-category swaps, and incomplete responses`, () => {
    const duplicate = canonical(q);
    duplicate[1] = duplicate[0];
    assert.deepEqual(results(q, duplicate).slice(0, 2), [false, false]);
    const { sandbox, elements } = harness(q, duplicate);
    sandbox.checkAnswer(id);
    assert.equal(sandbox.state.checked[id], false);
    assert.equal((elements.get('question-card').innerHTML.match(/class="match-row-wrong"/g) || []).length, 2);
    assert.ok(elements.get('question-card').innerHTML.includes('Use each once in this category:'));
    const crossed = canonical(q);
    [crossed[0], crossed[2]] = [crossed[2], crossed[0]];
    assert.equal(results(q, crossed).every(Boolean), false);
    const incomplete = canonical(q);
    delete incomplete[0];
    assert.equal(results(q, incomplete).every(Boolean), false);
    const unanswered = harness(q, incomplete).sandbox;
    unanswered.checkAnswer(id);
    assert.equal(unanswered.state.checked[id], undefined);
  });
}

test('all 36 unique-prompt matching questions still reject incorrect pairings', () => {
  matching.filter(q => ![246, 250].includes(q.id)).forEach(q => {
    const swapped = canonical(q);
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    assert.equal(results(q, swapped).every(Boolean), false, `ID ${q.id}`);
  });
});

test('saved scores are repaired without clearing answers, flags, shuffle order, or unrelated progress', () => {
  const q = questions.find(q => q.id === 246);
  const answers = canonical(q);
  [answers[0], answers[1]] = [answers[1], answers[0]];
  const saved = {
    answers: { 246: answers, 250: canonical(questions.find(q => q.id === 250)), 17: { 0: 'unrelated' } },
    checked: { 246: false, 17: false }, flagged: { 246: true, 17: true },
    retryIds: [246, 17, 250], choicePerm: { 246: [5, 4, 3, 2, 1, 0] }, order: [3, 2, 1, 0]
  };
  const before = structuredClone(saved);
  assert.equal(helpers.regradeGroupedMatches(questions, saved), true);
  assert.deepEqual(saved.checked, { 246: true, 17: false });
  assert.deepEqual(saved.retryIds, [17, 250]);
  for (const key of ['answers', 'flagged', 'choicePerm', 'order']) assert.deepEqual(saved[key], before[key]);
  assert.equal(helpers.regradeGroupedMatches(questions, saved), false, 'repair is idempotent');
  assert.ok(html.includes('if (regradeGroupedMatches(QUESTIONS, state)) saveState();'));
});
