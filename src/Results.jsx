import { useEffect, useRef } from 'react';
import {
  Grid, Column, Tile, Tag, Button, Accordion, AccordionItem, OrderedList, ListItem, UnorderedList,
  Table, TableHead, TableRow, TableHeader, TableBody, TableCell,
} from '@carbon/react';
import { Printer, Edit, Renew } from '@carbon/react/icons';
import { Q } from './domain.js';

const STATUS = {
  ok: { type: 'green', label: 'In place' },
  verify: { type: 'cyan', label: 'Check' },
  action: { type: 'purple', label: 'Action' },
  blocked: { type: 'red', label: 'Not available' },
};

const answerLabel = (q, value) => q.options.find((o) => o.value === value)?.label ?? '';
const formatMean = (m) => (Math.round(m * 10) / 10).toFixed(1);

// Position on the 1 to 5 scale with the Low / Medium / High bands drawn behind it.
function LevelScale({ mean, level }) {
  const pct = ((mean - 1) / 4) * 100;
  return (
    <div className={`scale scale--${level.toLowerCase()}`} aria-hidden="true">
      <div className="scale__labels"><span>Low</span><span>Medium</span><span>High</span></div>
      <div className="scale__track">
        <span className="scale__band scale__band--low" />
        <span className="scale__band scale__band--medium" />
        <span className="scale__band scale__band--high" />
        <span className="scale__marker" style={{ left: `${pct}%` }} />
      </div>
      <div className="scale__ticks"><span>1</span><span>2.5</span><span>3.5</span><span>5</span></div>
    </div>
  );
}

function Safeguard({ item }) {
  const s = STATUS[item.status];
  return (
    <li className={`safeguard safeguard--${item.status}`}>
      <Tag type={s.type} size="sm" className="safeguard__tag">{s.label}</Tag>
      <div>
        <p className="safeguard-text">{item.text} <span className="cite">({item.source})</span></p>
        <p className="safeguard-note">{item.note}</p>
      </div>
    </li>
  );
}

function DimensionResult({ d, result, answers }) {
  const lv = result.levels[d.id];
  const li = Q.dimension('LI').questions;
  return (
    <Tile className="dimension-result">
      <div className="dimension-head">
        <h3>{d.name} <Tag type="cool-gray" size="sm">{d.context}</Tag></h3>
        <p className="level-text"><strong>{lv.level}</strong> ({formatMean(lv.mean)} out of 5)</p>
      </div>
      <LevelScale mean={lv.mean} level={lv.level} />
      <p className="role">{d.role}</p>
      <p>{d.why}</p>
      {d.id === 'GE' && <p className="basis">Level based on how many systems handle personal or payment data.</p>}
      {d.id === 'LI' && (
        <>
          <p className="basis">Level based on how dependent you would be on one provider.</p>
          <UnorderedList className="li-answers">
            <ListItem>Data export in a standard format: {answerLabel(li[0], answers.LI1)}</ListItem>
            <ListItem>Written exit terms for data return or deletion: {answerLabel(li[1], answers.LI2)}</ListItem>
          </UnorderedList>
        </>
      )}
      <p className="sources"><span className="sources-label">Sources: </span>{d.sources.join('; ')}</p>
    </Tile>
  );
}

export default function Results({ result, answers, onEdit, onRestart }) {
  const headingRef = useRef(null);
  useEffect(() => { headingRef.current?.focus(); }, []);
  const sg = result.safeguards;

  return (
    <section id="results" className="results" aria-labelledby="results-heading">
      <Grid>
        <Column sm={4} md={8} lg={12}>
          <h2 id="results-heading" className="results__title" tabIndex={-1} ref={headingRef}>Your readiness profile</h2>

          <Tile className={`recommendation outcome-${result.outcome}`}>
            <p className="recommendation__eyebrow">Recommendation</p>
            <p className="outcome">{result.outcomeLabel}</p>
            <p className="recommendation__summary">{result.summary}</p>
          </Tile>

          <section aria-labelledby="h-rules" className="results__section">
            <h3 id="h-rules">How the tool reached this</h3>
            <OrderedList className="rules">
              {result.rules.map((r) => <ListItem key={r.id}>{r.text}</ListItem>)}
            </OrderedList>
            <p className="small">Levels: Low is below 2.5, Medium is 2.5 to 3.5, High is above 3.5, on a 1 to 5 scale. These thresholds are design judgements, not tested values.</p>
          </section>

          {sg.lockIn.length > 0 && (
            <section aria-labelledby="h-lockin" className="results__section">
              <h3 id="h-lockin">Lock-in safeguards</h3>
              <ul className="safeguards">{sg.lockIn.map((item) => <Safeguard key={item.id} item={item} />)}</ul>
            </section>
          )}

          <section aria-labelledby="h-gov" className="results__section">
            <h3 id="h-gov">Data protection and payment security</h3>
            <ul className="safeguards">{sg.governance.map((item) => <Safeguard key={item.id} item={item} />)}</ul>
            <p>{sg.governanceNote}</p>
          </section>

          <section aria-labelledby="h-profile" className="results__section">
            <h3 id="h-profile">The seven areas</h3>
            <div className="dimension-results">
              {Q.DIMENSIONS.map((d) => <DimensionResult key={d.id} d={d} result={result} answers={answers} />)}
            </div>
          </section>

          <section aria-labelledby="h-answers" className="results__section answers">
            <h3 id="h-answers">Your answers</h3>
            <p className="small">Scored items show their 1 to 5 score in brackets.</p>
            <Table size="sm" useZebraStyles={false} className="answers-table">
              <TableHead>
                <TableRow>
                  <TableHeader>Item</TableHeader>
                  <TableHeader>Question</TableHeader>
                  <TableHeader>Answer</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {Q.allQuestions().map((q) => (
                  <TableRow key={q.id}>
                    <TableCell>{q.id}</TableCell>
                    <TableCell>{q.text}</TableCell>
                    <TableCell>{answerLabel(q, answers[q.id])}{q.type === 'scale' ? ` (${answers[q.id]})` : ''}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>

          <section aria-labelledby="h-refs" className="results__section references">
            <h3 id="h-refs">References</h3>
            <Accordion className="no-print">
              <AccordionItem title="Show the full references">
                <ReferenceList />
              </AccordionItem>
            </Accordion>
            <div className="print-only"><ReferenceList /></div>
          </section>

          <div className="results__actions no-print">
            <Button kind="primary" renderIcon={Printer} onClick={() => window.print()}>Print or save as PDF</Button>
            <Button kind="secondary" renderIcon={Edit} onClick={onEdit}>Change my answers</Button>
            <Button kind="ghost" renderIcon={Renew} onClick={onRestart}>Start again</Button>
          </div>
        </Column>
      </Grid>
    </section>
  );
}

function ReferenceList() {
  return (
    <>
      <p className="small">Rogers (1995) is cited through Oliveira and Martins (2011).</p>
      <ul className="reference-list">{Q.REFERENCES.map((r) => <li key={r}>{r}</li>)}</ul>
    </>
  );
}
