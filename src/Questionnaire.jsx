import { useEffect, useRef, useState } from 'react';
import {
  Grid, Column, ProgressIndicator, ProgressStep, RadioButtonGroup, RadioButton, Button, InlineNotification, Tag,
} from '@carbon/react';
import { ArrowLeft, ArrowRight } from '@carbon/react/icons';
import { STEPS, QUESTION_NUMBERS } from './domain.js';

const isAnswered = (answers, q) => q.options.some((o) => o.value === answers[q.id]);
const stepComplete = (answers, step) => step.questions.every((q) => isAnswered(answers, q));

export default function Questionnaire({ answers, setAnswer, stepIndex, furthest, goToStep, onFinish }) {
  const step = STEPS[stepIndex];
  const last = stepIndex === STEPS.length - 1;
  const [showErrors, setShowErrors] = useState(false);
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    setShowErrors(false);
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo(0, 0);
    headingRef.current?.focus();
  }, [stepIndex]);

  const missing = step.questions.filter((q) => !isAnswered(answers, q));

  const next = () => {
    if (missing.length) {
      setShowErrors(true);
      document.getElementById(`${missing[0].id}-0`)?.focus();
      return;
    }
    if (last) onFinish(); else goToStep(stepIndex + 1);
  };

  return (
    <Grid className="questionnaire" condensed={false}>
      <Column sm={0} md={0} lg={4} className="questionnaire__steps">
        <ProgressIndicator vertical currentIndex={stepIndex} onChange={(i) => { if (i <= furthest) goToStep(i); }}>
          {STEPS.map((s, i) => (
            <ProgressStep
              key={s.key}
              label={s.title}
              secondaryLabel={s.context}
              complete={i !== stepIndex && stepComplete(answers, s)}
              disabled={i > furthest}
            />
          ))}
        </ProgressIndicator>
      </Column>

      <Column sm={4} md={8} lg={10} className="questionnaire__body">
        <form
          noValidate
          onSubmit={(e) => { e.preventDefault(); next(); }}
          aria-labelledby="step-heading"
        >
          <p className="step__count">Step {stepIndex + 1} of {STEPS.length}</p>
          <h2 id="step-heading" className="step__title" tabIndex={-1} ref={headingRef}>
            {step.title}
            {step.key !== 'setup' && <Tag type="cool-gray" size="sm" className="step__tag">{step.context}</Tag>}
          </h2>
          <p className="step__intro">{step.intro}</p>

          {showErrors && missing.length > 0 && (
            <InlineNotification
              kind="error"
              lowContrast
              hideCloseButton
              role="alert"
              className="step__error"
              title={missing.length === 1 ? 'One question still needs an answer.' : `${missing.length} questions still need an answer.`}
              subtitle="Answer every question on this step to continue."
            />
          )}

          {step.questions.map((q) => (
            <div className="question" key={q.id} id={`q-${q.id}`}>
              <RadioButtonGroup
                legendText={<span className="question__legend"><span className="question__num">{QUESTION_NUMBERS[q.id]}.</span> {q.text}</span>}
                helperText={q.hint}
                name={q.id}
                orientation="vertical"
                valueSelected={answers[q.id] ?? ''}
                onChange={(value) => setAnswer(q.id, value)}
                invalid={showErrors && !isAnswered(answers, q)}
                invalidText="Choose an answer."
              >
                {q.options.map((o, i) => (
                  <RadioButton key={String(o.value)} id={`${q.id}-${i}`} labelText={o.label} value={o.value} />
                ))}
              </RadioButtonGroup>
            </div>
          ))}

          <div className="step__actions">
            {stepIndex > 0 && (
              <Button kind="secondary" renderIcon={ArrowLeft} onClick={() => goToStep(stepIndex - 1)}>
                Back
              </Button>
            )}
            <Button kind="primary" type="submit" renderIcon={ArrowRight}>
              {last ? 'See my readiness profile' : 'Next'}
            </Button>
          </div>
        </form>
      </Column>
    </Grid>
  );
}
