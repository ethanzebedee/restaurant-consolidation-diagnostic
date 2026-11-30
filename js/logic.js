/* Scoring and decision logic (toolprompt.md Section 6, plus the current-setup step in DESIGN_NOTES.md). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./questions.js'));
  } else {
    root.DiagnosticLogic = factory(root.DiagnosticQuestions);
  }
})(typeof self !== 'undefined' ? self : this, function (Q) {
  'use strict';

  const LOW_BELOW = 2.5;
  const HIGH_ABOVE = 3.5;
  const AVERAGED = ['IN', 'PF', 'MC', 'SR', 'EP'];
  const EXTENT_DIMENSIONS = ['PF', 'MC', 'SR'];
  const STEP_BACK = { full: 'partial', partial: 'retain', retain: 'retain' };

  const OUTCOMES = {
    retain: 'Retain separate cloud services',
    partial: 'Partial consolidation, introduced in stages',
    full: 'Full consolidation',
    extend: 'Extend to full consolidation',
    keep: 'Keep your current setup',
  };

  const SUMMARIES = {
    retain: 'Your systems are not causing enough extra work to justify the cost and risk of consolidating. Keep them separate for now and review again if that changes.',
    partial: 'Bring your most connected systems together around one integrated core, keep specialist tools where they work, and move less critical services first.',
    full: 'Move your systems onto one integrated cloud platform, with the safeguards below in place before you sign.',
    extend: 'You already run an integrated core. Your answers support moving the remaining tools onto it, with the safeguards below in place before you sign.',
    keep: 'You have already consolidated as far as your answers support. Keep your current setup and make sure the safeguards below are in place.',
  };

  const SETUP_LABELS = { separate: 'mostly separate systems', core: 'an integrated core plus some separate tools', platform: 'one integrated platform' };
  const LEVEL_NAMES = { retain: 'Retain separate cloud services', partial: 'Partial consolidation', full: 'Full consolidation' };

  function levelOf(mean) {
    if (mean < LOW_BELOW) return 'Low';
    if (mean > HIGH_ABOVE) return 'High';
    return 'Medium';
  }

  function mean(values) {
    return values.reduce((sum, v) => sum + v, 0) / values.length;
  }

  function validate(answers) {
    const problems = Q.allQuestions().filter((q) => !q.options.some((o) => o.value === answers[q.id]));
    if (problems.length) {
      const error = new Error('Missing or invalid answers: ' + problems.map((q) => q.id).join(', '));
      error.questionIds = problems.map((q) => q.id);
      throw error;
    }
  }

  function computeLevels(answers) {
    const levels = {};
    AVERAGED.forEach((id) => {
      const items = Q.dimension(id).questions.filter((q) => q.type === 'scale');
      const m = mean(items.map((q) => answers[q.id]));
      levels[id] = { mean: m, level: levelOf(m) };
    });
    levels.GE = { mean: answers.GE1, level: levelOf(answers.GE1), basis: 'GE1' };
    levels.LI = { mean: answers.LI3, level: levelOf(answers.LI3), basis: 'LI3' };
    return levels;
  }

  function nameList(ids) {
    const names = ids.map((id) => Q.dimension(id).name.toLowerCase());
    if (names.length === 1) return names[0];
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  function targetFromLevels(levels, rules) {
    const need = levels.IN.level;
    if (need === 'Low') {
      rules.push({ id: 'in-low', text: 'Integration need is Low, so consolidating would offer little benefit. The starting point is to retain separate cloud services.' });
      return 'retain';
    }
    if (need === 'Medium') {
      rules.push({ id: 'in-medium', text: 'Integration need is Medium, so the tool recommends partial consolidation at most.' });
      return 'partial';
    }
    const weak = EXTENT_DIMENSIONS.filter((id) => levels[id].level === 'Low');
    if (weak.length === 0) {
      rules.push({ id: 'in-high-ready', text: 'Integration need is High, and platform fit, management capacity and staff digital readiness are all Medium or High, so the tool supports full consolidation.' });
      return 'full';
    }
    rules.push({
      id: 'in-high-weak',
      weak,
      text: 'Integration need is High, but ' + nameList(weak) + (weak.length === 1 ? ' is' : ' are') + ' Low, so the tool recommends partial consolidation, introduced in stages and starting with less critical services (Opara-Martins et al., 2016, p. 14).',
    });
    return 'partial';
  }

  function applyStepBack(target, answers, rules) {
    const missing = [];
    if (answers.LI1 === 'no') missing.push('you could not export your data in a standard format');
    if (answers.LI2 === 'no') missing.push('the contract would not state how your data is returned or deleted');
    if (!missing.length) return { target, steppedBack: false };
    const stepped = STEP_BACK[target];
    const reason = 'You answered that ' + missing.join(' and that ') + ', so the lock-in safeguards cannot be secured.';
    if (stepped === target) {
      rules.push({ id: 'step-back-none', text: reason + ' Retaining separate cloud services is already the most cautious option, so it stays.' });
      return { target, steppedBack: false };
    }
    rules.push({ id: 'step-back', text: reason + ' The recommendation steps back one level, from ' + LEVEL_NAMES[target] + ' to ' + LEVEL_NAMES[stepped] + '.' });
    return { target: stepped, steppedBack: true };
  }

  function applyCurrentSetup(target, current, rules) {
    if (current === 'separate') {
      rules.push({ id: 'setup-separate', text: 'You currently run ' + SETUP_LABELS.separate + ', so the recommendation stands as worked out above.' });
      return target;
    }
    if (current === 'core' && target === 'full') {
      rules.push({ id: 'setup-core-extend', text: 'You already run ' + SETUP_LABELS.core + ', and your answers support full consolidation, so the recommendation is to extend your integrated core.' });
      return 'extend';
    }
    const text = current === 'core'
      ? 'You already run ' + SETUP_LABELS.core + '. Your answers do not support going further, and undoing consolidation would bring its own switching costs (Opara-Martins et al., 2016, pp. 11, 16), so the tool recommends keeping your current setup.'
      : 'You already run ' + SETUP_LABELS.platform + ', so the tool recommends keeping your current setup and securing the safeguards below.';
    rules.push({ id: current === 'core' ? 'setup-core-keep' : 'setup-platform-keep', text });
    return 'keep';
  }

  function safeguardStatus(answer, consolidated) {
    if (answer === 'yes') return { status: 'ok', note: 'You said this is in place.' };
    if (answer === 'unsure') return { status: 'verify', note: consolidated ? 'Not sure: check your current contract.' : 'Not sure: verify before signing.' };
    return { status: 'blocked', note: consolidated ? 'Not in place: raise this with your provider.' : 'Not available: this is why the recommendation stepped back.' };
  }

  function governanceStatus(answer) {
    if (answer === 'yes') return { status: 'ok', note: 'You said this is in place.' };
    if (answer === 'unsure') return { status: 'action', note: 'Action: find out whether this is in place.' };
    return { status: 'action', note: 'Action: put this in place.' };
  }

  function buildSafeguards(outcome, answers) {
    const consolidating = outcome !== 'retain';
    const alreadyConsolidated = outcome === 'keep' || outcome === 'extend';
    const lockIn = consolidating
      ? [
        Object.assign({ id: 'LI1', text: 'Confirm you can export your data in a standard format, such as CSV.', source: 'Opara-Martins et al., 2016, p. 16' }, safeguardStatus(answers.LI1, alreadyConsolidated)),
        Object.assign({ id: 'LI2', text: 'Get written exit terms that state how your data is returned or deleted if you leave.', source: 'Opara-Martins et al., 2016, p. 16; GDPR, 2016, Art. 28(3)(g)' }, safeguardStatus(answers.LI2, alreadyConsolidated)),
      ]
      : [];
    const governance = [
      Object.assign({ id: 'GE2', text: 'Keep a written data-processing agreement with every supplier that handles personal data.', source: 'GDPR, 2016, Art. 28(3)' }, governanceStatus(answers.GE2)),
      Object.assign({ id: 'GE3', text: 'Keep a list of your payment-related service providers and review their security compliance every year.', source: 'PCI Security Standards Council, 2024, pp. 315–319' }, governanceStatus(answers.GE3)),
    ];
    const governanceNote = consolidating
      ? 'Fewer suppliers means fewer agreements to manage. With one supplier, more depends on that one agreement.'
      : 'These apply to every supplier you keep, whatever you decide.';
    return { lockIn, governance, governanceNote };
  }

  function evaluate(answers) {
    validate(answers);
    const levels = computeLevels(answers);
    const rules = [];
    const baseTarget = targetFromLevels(levels, rules);
    const stepped = applyStepBack(baseTarget, answers, rules);
    const outcome = applyCurrentSetup(stepped.target, answers.CS1, rules);
    rules.push({ id: 'ep-context', text: 'External pressure and support is ' + levels.EP.level + '. This is shown for context and does not change the recommendation.' });
    return {
      levels,
      baseTarget,
      target: stepped.target,
      steppedBack: stepped.steppedBack,
      currentSetup: answers.CS1,
      outcome,
      outcomeLabel: OUTCOMES[outcome],
      summary: SUMMARIES[outcome],
      rules,
      safeguards: buildSafeguards(outcome, answers),
    };
  }

  return { evaluate, levelOf, OUTCOMES, LOW_BELOW, HIGH_ABOVE };
});
