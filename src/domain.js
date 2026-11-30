// Loads the shared question and logic modules (also used by the Node tests) and exposes them to React.
// The bundler treats the UMD files as CommonJS, so their exports arrive as default imports.
import Questions from '../js/questions.js';
import Logic from '../js/logic.js';

export const Q = Questions;
export const L = Logic;

export const STEPS = [
  { key: 'setup', title: 'Where you are today', context: 'Starting point', intro: 'This tells the tool whether you have already consolidated. It is not one of the seven areas.', questions: [Q.CURRENT_SETUP] },
  ...Q.DIMENSIONS.map((d) => ({ key: d.id, title: d.name, context: d.context, intro: d.why, questions: d.questions })),
];

export const QUESTION_NUMBERS = Object.fromEntries(Q.allQuestions().map((q, i) => [q.id, i + 1]));
