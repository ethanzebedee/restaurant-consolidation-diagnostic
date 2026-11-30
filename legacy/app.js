/* Renders the questionnaire and the readiness profile. Keeps no state outside the page. */
(function () {
  'use strict';

  const Q = window.DiagnosticQuestions;
  const L = window.DiagnosticLogic;

  const form = document.getElementById('questionnaire');
  const questionsEl = document.getElementById('questions');
  const errorSummary = document.getElementById('error-summary');
  const resultsEl = document.getElementById('results');

  function h(tag, attrs, children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (value === false || value == null) return;
      if (key === 'className') el.className = value;
      else if (key === 'text') el.textContent = value;
      else el.setAttribute(key, value === true ? '' : value);
    });
    [].concat(children || []).forEach((child) => {
      if (child == null) return;
      el.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return el;
  }

  function renderQuestion(q, index) {
    const hintId = q.hint ? q.id + '-hint' : null;
    const errorId = q.id + '-error';
    const options = q.options.map((o, i) => {
      const inputId = q.id + '-' + i;
      return h('div', { className: 'option' }, [
        h('input', { type: 'radio', id: inputId, name: q.id, value: String(o.value) }),
        h('label', { for: inputId, text: o.label }),
      ]);
    });
    return h('fieldset', { className: 'question', id: 'q-' + q.id, 'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') }, [
      h('legend', {}, [h('span', { className: 'qnum', text: index + '. ' }), q.text]),
      q.hint ? h('p', { className: 'hint', id: hintId, text: q.hint }) : null,
      h('p', { className: 'field-error', id: errorId, hidden: true, text: 'Choose an answer.' }),
      h('div', { className: q.options.length > 3 ? 'options' : 'options options-short' }, options),
    ]);
  }

  function renderForm() {
    let n = 0;
    const setup = h('section', { className: 'dimension-block', 'aria-labelledby': 'h-setup' }, [
      h('h2', { id: 'h-setup', text: 'Where you are today' }),
      h('p', { className: 'block-intro', text: 'This tells the tool whether you have already consolidated. It is not one of the seven areas.' }),
      renderQuestion(Q.CURRENT_SETUP, ++n),
    ]);
    questionsEl.appendChild(setup);
    Q.DIMENSIONS.forEach((d) => {
      const headingId = 'h-' + d.id;
      questionsEl.appendChild(h('section', { className: 'dimension-block', 'aria-labelledby': headingId }, [
        h('h2', { id: headingId }, [d.name, h('span', { className: 'context-tag', text: d.context })]),
        h('p', { className: 'block-intro', text: d.why }),
        ...d.questions.map((q) => renderQuestion(q, ++n)),
      ]));
    });
  }

  function readAnswers() {
    const answers = {};
    Q.allQuestions().forEach((q) => {
      const checked = form.querySelector('input[name="' + q.id + '"]:checked');
      if (!checked) return;
      answers[q.id] = q.type === 'scale' ? Number(checked.value) : checked.value;
    });
    return answers;
  }

  function clearErrors() {
    errorSummary.hidden = true;
    errorSummary.replaceChildren();
    form.querySelectorAll('.question.has-error').forEach((el) => el.classList.remove('has-error'));
    form.querySelectorAll('.field-error').forEach((el) => { el.hidden = true; });
  }

  function showErrors(ids) {
    const byId = Object.fromEntries(Q.allQuestions().map((q) => [q.id, q]));
    const items = ids.map((id) => {
      document.getElementById('q-' + id).classList.add('has-error');
      document.getElementById(id + '-error').hidden = false;
      return h('li', {}, [h('a', { href: '#q-' + id, text: byId[id].text })]);
    });
    errorSummary.replaceChildren(
      h('h2', { text: ids.length === 1 ? 'One question still needs an answer' : ids.length + ' questions still need an answer' }),
      h('ul', {}, items),
    );
    errorSummary.hidden = false;
    errorSummary.focus();
  }

  function formatMean(m) {
    return (Math.round(m * 10) / 10).toFixed(1);
  }

  function answerLabel(q, value) {
    const option = q.options.find((o) => o.value === value);
    return option ? option.label : '';
  }

  function levelBar(level, mean) {
    const pct = Math.max(4, Math.round((mean / 5) * 100));
    const bar = h('div', { className: 'bar level-' + level.toLowerCase(), 'aria-hidden': 'true' }, [
      h('span', { className: 'bar-fill', 'data-pct': String(pct) }),
      h('span', { className: 'bar-mark bar-mark-low' }),
      h('span', { className: 'bar-mark bar-mark-high' }),
    ]);
    bar.firstChild.style.setProperty('--pct', pct + '%');
    return bar;
  }

  function renderDimension(d, result, answers) {
    const lv = result.levels[d.id];
    const extras = [];
    if (d.id === 'GE') {
      extras.push(h('p', { className: 'basis', text: 'Level based on how many systems handle personal or payment data.' }));
    }
    if (d.id === 'LI') {
      extras.push(h('p', { className: 'basis', text: 'Level based on how dependent you would be on one provider.' }));
      extras.push(h('ul', { className: 'li-answers' }, [
        h('li', { text: 'Data export in a standard format: ' + answerLabel(Q.dimension('LI').questions[0], answers.LI1) }),
        h('li', { text: 'Written exit terms for data return or deletion: ' + answerLabel(Q.dimension('LI').questions[1], answers.LI2) }),
      ]));
    }
    return h('article', { className: 'dimension-result' }, [
      h('div', { className: 'dimension-head' }, [
        h('h3', {}, [d.name, h('span', { className: 'context-tag', text: d.context })]),
        h('p', { className: 'level-text' }, [h('strong', { text: lv.level }), ' (' + formatMean(lv.mean) + ' out of 5)']),
      ]),
      levelBar(lv.level, lv.mean),
      h('p', { className: 'role', text: d.role }),
      h('p', { text: d.why }),
      ...extras,
      h('p', { className: 'sources' }, [h('span', { className: 'sources-label', text: 'Sources: ' }), d.sources.join('; ')]),
    ]);
  }

  function renderSafeguard(item) {
    return h('li', { className: 'safeguard status-' + item.status }, [
      h('p', { className: 'safeguard-text', text: item.text + ' (' + item.source + ')' }),
      h('p', { className: 'safeguard-note' }, [h('strong', { text: item.note })]),
    ]);
  }

  function renderAnswers(answers) {
    const rows = Q.allQuestions().map((q) => h('tr', {}, [
      h('th', { scope: 'row', text: q.id }),
      h('td', { text: q.text }),
      h('td', { text: answerLabel(q, answers[q.id]) + (q.type === 'scale' ? ' (' + answers[q.id] + ')' : '') }),
    ]));
    return h('table', { className: 'answers-table' }, [
      h('caption', { text: 'Your answers. Scored items show their 1–5 score in brackets.' }),
      h('thead', {}, [h('tr', {}, [h('th', { scope: 'col', text: 'Item' }), h('th', { scope: 'col', text: 'Question' }), h('th', { scope: 'col', text: 'Answer' })])]),
      h('tbody', {}, rows),
    ]);
  }

  function renderResults(result, answers) {
    const sg = result.safeguards;
    const sections = [
      h('h2', { id: 'results-heading', tabindex: '-1', text: 'Your readiness profile' }),
      h('div', { className: 'recommendation outcome-' + result.outcome }, [
        h('p', { className: 'eyebrow', text: 'Recommendation' }),
        h('p', { className: 'outcome', text: result.outcomeLabel }),
        h('p', { text: result.summary }),
      ]),
      h('section', { 'aria-labelledby': 'h-rules' }, [
        h('h3', { id: 'h-rules', text: 'How the tool reached this' }),
        h('ol', { className: 'rules' }, result.rules.map((r) => h('li', { text: r.text }))),
        h('p', { className: 'small', text: 'Levels: Low is below 2.5, Medium is 2.5 to 3.5, High is above 3.5, on a 1 to 5 scale. These thresholds are design judgements, not tested values.' }),
      ]),
    ];
    if (sg.lockIn.length) {
      sections.push(h('section', { 'aria-labelledby': 'h-lockin' }, [
        h('h3', { id: 'h-lockin', text: 'Lock-in safeguards' }),
        h('ul', { className: 'safeguards' }, sg.lockIn.map(renderSafeguard)),
      ]));
    }
    sections.push(
      h('section', { 'aria-labelledby': 'h-gov' }, [
        h('h3', { id: 'h-gov', text: 'Data protection and payment security' }),
        h('ul', { className: 'safeguards' }, sg.governance.map(renderSafeguard)),
        h('p', { text: sg.governanceNote }),
      ]),
      h('section', { 'aria-labelledby': 'h-profile' }, [
        h('h3', { id: 'h-profile', text: 'The seven areas' }),
        h('div', { className: 'dimension-results' }, Q.DIMENSIONS.map((d) => renderDimension(d, result, answers))),
      ]),
      h('section', { 'aria-labelledby': 'h-answers', className: 'answers' }, [
        h('h3', { id: 'h-answers', text: 'Your answers' }),
        renderAnswers(answers),
      ]),
      h('aside', { className: 'notice', 'aria-label': 'About this result' }, [
        h('p', {}, [h('strong', { text: 'This is guidance, not professional advice. ' }), 'It is based on published research, shown above. The decision, and responsibility for it, stay with you. Question any step you disagree with.']),
      ]),
      h('section', { 'aria-labelledby': 'h-refs', className: 'references' }, [
        h('h3', { id: 'h-refs', text: 'References' }),
        h('p', { className: 'small', text: 'Rogers (1995) is cited through Oliveira and Martins (2011).' }),
        h('ul', {}, Q.REFERENCES.map((r) => h('li', { text: r }))),
      ]),
      h('div', { className: 'actions no-print' }, [
        h('button', { type: 'button', className: 'button primary', id: 'print-btn', text: 'Print or save as PDF' }),
        h('button', { type: 'button', className: 'button', id: 'edit-btn', text: 'Change my answers' }),
        h('button', { type: 'button', className: 'button', id: 'restart-btn', text: 'Start again' }),
      ]),
    );
    resultsEl.replaceChildren(...sections);
    resultsEl.hidden = false;
    form.hidden = true;
    document.body.classList.add('showing-results');
    document.getElementById('print-btn').addEventListener('click', () => window.print());
    document.getElementById('edit-btn').addEventListener('click', showForm);
    document.getElementById('restart-btn').addEventListener('click', () => { form.reset(); showForm(); });
    window.scrollTo(0, 0);
    document.getElementById('results-heading').focus();
  }

  function showForm() {
    resultsEl.hidden = true;
    resultsEl.replaceChildren();
    form.hidden = false;
    document.body.classList.remove('showing-results');
    clearErrors();
    window.scrollTo(0, 0);
    questionsEl.querySelector('input').focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();
    const answers = readAnswers();
    let result;
    try {
      result = L.evaluate(answers);
    } catch (err) {
      if (err.questionIds) { showErrors(err.questionIds); return; }
      throw err;
    }
    renderResults(result, answers);
  });

  form.addEventListener('reset', clearErrors);

  form.addEventListener('change', (event) => {
    const fieldset = event.target.closest('.question');
    if (fieldset && fieldset.classList.contains('has-error')) {
      fieldset.classList.remove('has-error');
      fieldset.querySelector('.field-error').hidden = true;
    }
  });

  renderForm();
})();
