// Unit tests for the decision logic. Synthetic inputs only, never the evaluation profiles.
const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, levelOf } = require('../js/logic.js');

// Every scale item 3, every categorical "yes", separate systems today.
function base(overrides) {
  return Object.assign({
    CS1: 'separate',
    IN1: 3, IN2: 3, IN3: 3,
    PF1: 3, PF2: 3,
    MC1: 3, MC2: 3, MC3: 3, MC4: 3,
    SR1: 3, SR2: 3, SR3: 3,
    EP1: 3, EP2: 3,
    GE1: 3, GE2: 'yes', GE3: 'yes',
    LI1: 'yes', LI2: 'yes', LI3: 3,
  }, overrides);
}

const highNeed = { IN1: 4, IN2: 4, IN3: 4 };
const lowNeed = { IN1: 2, IN2: 2, IN3: 2 };
const ruleIds = (r) => r.rules.map((x) => x.id);

test('levels: thresholds at 2.5 and 3.5 are inclusive of Medium', () => {
  assert.equal(levelOf(2.49), 'Low');
  assert.equal(levelOf(2.5), 'Medium');
  assert.equal(levelOf(3.5), 'Medium');
  assert.equal(levelOf(3.51), 'High');
  assert.equal(levelOf(1), 'Low');
  assert.equal(levelOf(5), 'High');
});

test('levels: dimensions use the mean of their numeric items', () => {
  const r = evaluate(base({ PF1: 2, PF2: 3, MC1: 4, MC2: 4, MC3: 3, MC4: 4, SR1: 2, SR2: 2, SR3: 3 }));
  assert.equal(r.levels.PF.mean, 2.5);
  assert.equal(r.levels.PF.level, 'Medium');
  assert.equal(r.levels.MC.mean, 3.75);
  assert.equal(r.levels.MC.level, 'High');
  assert.equal(r.levels.SR.level, 'Low');
});

test('levels: governance uses GE1 only and lock-in uses LI3 only', () => {
  const r = evaluate(base({ GE1: 5, GE2: 'no', LI3: 1, LI1: 'unsure' }));
  assert.deepEqual([r.levels.GE.mean, r.levels.GE.level], [5, 'High']);
  assert.deepEqual([r.levels.LI.mean, r.levels.LI.level], [1, 'Low']);
});

test('IN Low gives retain separate cloud services', () => {
  const r = evaluate(base(lowNeed));
  assert.equal(r.levels.IN.level, 'Low');
  assert.equal(r.outcome, 'retain');
  assert.ok(ruleIds(r).includes('in-low'));
});

test('IN Medium gives partial consolidation, even when every other dimension is High', () => {
  const r = evaluate(base({ PF1: 5, PF2: 5, MC1: 5, MC2: 5, MC3: 5, MC4: 5, SR1: 5, SR2: 5, SR3: 5 }));
  assert.equal(r.levels.IN.level, 'Medium');
  assert.equal(r.outcome, 'partial');
  assert.ok(ruleIds(r).includes('in-medium'));
});

test('IN High with PF, MC and SR all Medium gives full consolidation', () => {
  const r = evaluate(base(highNeed));
  assert.equal(r.outcome, 'full');
  assert.ok(ruleIds(r).includes('in-high-ready'));
});

for (const [dim, low] of [
  ['PF', { PF1: 2, PF2: 2 }],
  ['MC', { MC1: 2, MC2: 2, MC3: 2, MC4: 2 }],
  ['SR', { SR1: 2, SR2: 2, SR3: 2 }],
]) {
  test(`IN High with ${dim} Low gives partial consolidation in stages`, () => {
    const r = evaluate(base(Object.assign({}, highNeed, low)));
    assert.equal(r.levels[dim].level, 'Low');
    assert.equal(r.outcome, 'partial');
    const rule = r.rules.find((x) => x.id === 'in-high-weak');
    assert.deepEqual(rule.weak, [dim]);
    assert.match(rule.text, /in stages/);
  });
}

test('IN High with several weak dimensions names them all', () => {
  const r = evaluate(base(Object.assign({}, highNeed, { PF1: 1, PF2: 1, SR1: 1, SR2: 1, SR3: 1 })));
  assert.deepEqual(r.rules.find((x) => x.id === 'in-high-weak').weak, ['PF', 'SR']);
});

test('step-back: LI1 No moves Full to Partial', () => {
  const r = evaluate(base(Object.assign({}, highNeed, { LI1: 'no' })));
  assert.equal(r.baseTarget, 'full');
  assert.equal(r.steppedBack, true);
  assert.equal(r.outcome, 'partial');
  assert.ok(ruleIds(r).includes('step-back'));
});

test('step-back: LI2 No moves Partial to Retain', () => {
  const r = evaluate(base({ LI2: 'no' }));
  assert.equal(r.baseTarget, 'partial');
  assert.equal(r.outcome, 'retain');
});

test('step-back: both LI1 and LI2 No still step back only one level', () => {
  const r = evaluate(base(Object.assign({}, highNeed, { LI1: 'no', LI2: 'no' })));
  assert.equal(r.outcome, 'partial');
});

test('step-back: Retain stays Retain', () => {
  const r = evaluate(base(Object.assign({}, lowNeed, { LI1: 'no' })));
  assert.equal(r.outcome, 'retain');
  assert.equal(r.steppedBack, false);
  assert.ok(ruleIds(r).includes('step-back-none'));
});

test('step-back: Not sure does not step back but flags verify before signing', () => {
  const r = evaluate(base(Object.assign({}, highNeed, { LI1: 'unsure', LI2: 'unsure' })));
  assert.equal(r.outcome, 'full');
  assert.equal(r.steppedBack, false);
  for (const item of r.safeguards.lockIn) {
    assert.equal(item.status, 'verify');
    assert.match(item.note, /verify before signing/);
  }
});

test('safeguards: lock-in safeguards attach to Partial and Full but not Retain', () => {
  assert.equal(evaluate(base()).safeguards.lockIn.length, 2);
  assert.equal(evaluate(base(highNeed)).safeguards.lockIn.length, 2);
  assert.equal(evaluate(base(lowNeed)).safeguards.lockIn.length, 0);
});

test('safeguards: GE2 or GE3 No or Not sure is flagged as an action', () => {
  const r = evaluate(base({ GE2: 'no', GE3: 'unsure' }));
  const [ge2, ge3] = r.safeguards.governance;
  assert.equal(ge2.status, 'action');
  assert.equal(ge3.status, 'action');
  const ok = evaluate(base()).safeguards.governance;
  assert.ok(ok.every((g) => g.status === 'ok'));
});

test('EP never changes the recommendation', () => {
  for (const scenario of [base(), base(highNeed), base(lowNeed), base(Object.assign({}, highNeed, { SR1: 1, SR2: 1, SR3: 1 }))]) {
    const lowEp = evaluate(Object.assign({}, scenario, { EP1: 1, EP2: 1 }));
    const highEp = evaluate(Object.assign({}, scenario, { EP1: 5, EP2: 5 }));
    assert.equal(lowEp.outcome, highEp.outcome);
    assert.ok(ruleIds(lowEp).includes('ep-context'));
  }
});

test('LI3 and GE1 never change the recommendation', () => {
  for (const scenario of [base(), base(highNeed), base(lowNeed)]) {
    const a = evaluate(Object.assign({}, scenario, { LI3: 1, GE1: 1 }));
    const b = evaluate(Object.assign({}, scenario, { LI3: 5, GE1: 5 }));
    assert.equal(a.outcome, b.outcome);
  }
});

test('current setup: integrated core with a Full target extends to full consolidation', () => {
  const r = evaluate(base(Object.assign({}, highNeed, { CS1: 'core' })));
  assert.equal(r.outcome, 'extend');
  assert.ok(ruleIds(r).includes('setup-core-extend'));
});

test('current setup: integrated core with a Partial or Retain target keeps the current setup', () => {
  assert.equal(evaluate(base({ CS1: 'core' })).outcome, 'keep');
  assert.equal(evaluate(base(Object.assign({}, lowNeed, { CS1: 'core' }))).outcome, 'keep');
});

test('current setup: integrated core with a stepped-back Full target keeps the current setup', () => {
  const r = evaluate(base(Object.assign({}, highNeed, { CS1: 'core', LI2: 'no' })));
  assert.equal(r.target, 'partial');
  assert.equal(r.outcome, 'keep');
});

test('current setup: one integrated platform always keeps the current setup', () => {
  for (const scenario of [base(), base(highNeed), base(lowNeed)]) {
    assert.equal(evaluate(Object.assign({}, scenario, { CS1: 'platform' })).outcome, 'keep');
  }
});

test('current setup: kept setups still carry lock-in safeguards, phrased for an existing contract', () => {
  const r = evaluate(base({ CS1: 'platform', LI1: 'unsure', LI2: 'no' }));
  assert.equal(r.safeguards.lockIn.length, 2);
  assert.match(r.safeguards.lockIn[0].note, /current contract/);
  assert.equal(r.safeguards.lockIn[1].status, 'blocked');
});

test('current setup: separate systems pass the target through unchanged', () => {
  assert.equal(evaluate(base(highNeed)).outcome, 'full');
  assert.equal(evaluate(base()).outcome, 'partial');
  assert.equal(evaluate(base(lowNeed)).outcome, 'retain');
});

test('every partial recommendation includes the staging advice', () => {
  const medium = evaluate(base());
  const weak = evaluate(base(Object.assign({}, highNeed, { PF1: 1, PF2: 1 })));
  for (const r of [medium, weak]) {
    assert.match(r.outcomeLabel, /in stages/);
    assert.match(r.summary, /less critical services first/);
  }
});

test('missing or invalid answers are rejected with their ids', () => {
  const answers = base();
  delete answers.SR2;
  answers.LI1 = 'maybe';
  assert.throws(() => evaluate(answers), (err) => {
    assert.deepEqual(err.questionIds.sort(), ['LI1', 'SR2']);
    return true;
  });
});
