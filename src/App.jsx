import { useCallback, useEffect, useState } from 'react';
import { Header, HeaderName, Theme, InlineNotification, Link } from '@carbon/react';
import { L } from './domain.js';
import Questionnaire from './Questionnaire.jsx';
import Results from './Results.jsx';

// Follows the system light/dark setting and always prints in the light theme.
function useSystemTheme() {
  const query = '(prefers-color-scheme: dark)';
  const [dark, setDark] = useState(() => window.matchMedia(query).matches);
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setDark(e.matches);
    const before = () => setPrinting(true);
    const after = () => setPrinting(false);
    mq.addEventListener('change', onChange);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      mq.removeEventListener('change', onChange);
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
  const theme = dark && !printing ? 'g100' : 'white';
  useEffect(() => { document.documentElement.className = 'cds--' + theme; }, [theme]);
  return theme;
}

export default function App() {
  useSystemTheme();
  const [answers, setAnswers] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [result, setResult] = useState(null);

  const setAnswer = useCallback((id, value) => setAnswers((prev) => ({ ...prev, [id]: value })), []);

  const goToStep = useCallback((index) => {
    setStepIndex(index);
    setFurthest((f) => Math.max(f, index));
  }, []);

  const finish = useCallback(() => {
    setResult(L.evaluate(answers));
    window.scrollTo(0, 0);
  }, [answers]);

  const editAnswers = () => { setResult(null); setStepIndex(0); window.scrollTo(0, 0); };
  const startAgain = () => { setResult(null); setAnswers({}); setStepIndex(0); setFurthest(0); window.scrollTo(0, 0); };

  return (
    <>
      <Theme theme="g100">
        <Header aria-label="Restaurant Consolidation Diagnostic Tool">
          <HeaderName href="#main" prefix="">
            Restaurant Consolidation Diagnostic Tool
          </HeaderName>
        </Header>
      </Theme>

      <main id="main" className="page">
        <section className="intro">
          <p className="intro__eyebrow">Readiness diagnostic for independent and small-chain restaurants</p>
          <h1 className="intro__title">Should you bring your software together onto one platform?</h1>
          <p className="intro__lede">
            Answer 21 questions about your business across eight short steps. You get a readiness profile across seven areas, a recommendation, and the research behind every step of it.
          </p>
          <InlineNotification
            kind="info"
            lowContrast
            hideCloseButton
            role="status"
            className="intro__notice"
            title="Guidance, not professional advice."
            subtitle="The result is based on published research. It is not legal, financial or technical advice, and the decision stays with you. Your answers stay in this page and are gone when you close it: nothing is stored or sent, and the tool never asks for names or personal details."
          />
        </section>

        {result ? (
          <Results result={result} answers={answers} onEdit={editAnswers} onRestart={startAgain} />
        ) : (
          <Questionnaire
            answers={answers}
            setAnswer={setAnswer}
            stepIndex={stepIndex}
            furthest={furthest}
            goToStep={goToStep}
            onFinish={finish}
          />
        )}
      </main>

      <footer className="site-footer">
        <p>
          Built as the digital artefact for a Digital4Business Master’s practicum. It names no software providers and does not favour any.
        </p>
        <p>
          Interface built with the{' '}
          <Link href="https://carbondesignsystem.com/" target="_blank" rel="noreferrer noopener">Carbon Design System</Link>,
          an open-source design system by IBM, used under the Apache License 2.0. This tool is not affiliated with or endorsed by IBM.
        </p>
      </footer>
    </>
  );
}
