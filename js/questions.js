/* Question set, dimension metadata and sources for the diagnostic tool (toolprompt.md Sections 4 and 5). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DiagnosticQuestions = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const AGREE = [
    { value: 1, label: 'Strongly disagree' },
    { value: 2, label: 'Disagree' },
    { value: 3, label: 'Neither agree nor disagree' },
    { value: 4, label: 'Agree' },
    { value: 5, label: 'Strongly agree' },
  ];

  const YES_NO_UNSURE = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
    { value: 'unsure', label: 'Not sure' },
  ];

  const scale = (id, text, options, hint) => ({ id, text, hint, type: 'scale', options });
  const agree = (id, text, hint) => scale(id, text, AGREE, hint);
  const categorical = (id, text, hint) => ({ id, text, hint, type: 'categorical', options: YES_NO_UNSURE });

  const DIMENSIONS = [
    {
      id: 'IN',
      name: 'Integration need',
      context: 'Technological',
      role: 'Main driver of the recommendation',
      why: 'The more separate systems you run, and the more time goes on moving information between them, the more you could gain from connecting them.',
      sources: ['Alt (2021, pp. 70, 72–73)'],
      questions: [
        scale('IN1', 'How many separate software systems do you use to run the business?', [
          { value: 1, label: '1–2' },
          { value: 2, label: '3' },
          { value: 3, label: '4' },
          { value: 4, label: '5–6' },
          { value: 5, label: '7 or more' },
        ], 'For example point of sale, online ordering, reservations, scheduling or payroll, inventory, accounting, loyalty.'),
        scale('IN2', 'How often do staff re-enter or copy information between systems?', [
          { value: 1, label: 'Never' },
          { value: 2, label: 'Rarely' },
          { value: 3, label: 'Monthly' },
          { value: 4, label: 'Weekly' },
          { value: 5, label: 'Daily' },
        ], 'For example typing sales figures into the accounting system.'),
        scale('IN3', 'Roughly how much time per week goes on reconciling figures between systems?', [
          { value: 1, label: 'None' },
          { value: 2, label: 'Under 1 hour' },
          { value: 3, label: '1–3 hours' },
          { value: 4, label: '3–5 hours' },
          { value: 5, label: 'Over 5 hours' },
        ]),
      ],
    },
    {
      id: 'PF',
      name: 'Platform fit',
      context: 'Technological',
      role: 'Decides how far to consolidate',
      why: 'Consolidation works best when one system covers the way you already work and the move onto it is manageable.',
      sources: ['Al-Sharafi et al. (2023, p. 9)', 'Bhatti (2017, pp. 374–375)', 'Davis et al. (1989, p. 985)'],
      questions: [
        agree('PF1', 'A single integrated system would cover the workflows we rely on today.'),
        agree('PF2', 'Moving our core systems onto one platform would be straightforward for us.'),
      ],
    },
    {
      id: 'MC',
      name: 'Management capacity',
      context: 'Organisational',
      role: 'Decides how far to consolidate',
      why: 'A technology change needs someone to lead it, money for the transition, and enough slack to get through a period of disruption.',
      sources: [
        'Bhatti (2017, pp. 374–375)',
        'Al-Sharafi et al. (2023, p. 9)',
        'Weerasinghe & Nirere (2022, p. 26)',
        'Alt (2021, p. 70)',
        'Rogers (1995, as cited in Oliveira & Martins, 2011, p. 111)',
      ],
      questions: [
        agree('MC1', 'The owner or manager can commit time over the next six months to lead a technology change.'),
        agree('MC2', 'We have budget for a technology change, including transition costs.'),
        scale('MC3', 'How many locations do you run?', [
          { value: 1, label: '1' },
          { value: 2, label: '2' },
          { value: 3, label: '3–5' },
          { value: 4, label: '6–10' },
          { value: 5, label: '11 or more' },
        ]),
        agree('MC4', 'We could absorb a period of disrupted trading to install a new system and train staff.', 'For example reduced service or a day’s closure.'),
      ],
    },
    {
      id: 'SR',
      name: 'Staff digital readiness',
      context: 'Organisational',
      role: 'Decides how far to consolidate',
      why: 'New systems bring a learning curve, and the benefits depend on staff being confident and trained to use them.',
      sources: ['Tseng & Liu (2026, pp. 1, 12–13)', 'Davis et al. (1989, p. 982)', 'Weerasinghe & Nirere (2022, pp. 21, 26)'],
      questions: [
        agree('SR1', 'Most of our staff are confident learning new software.'),
        agree('SR2', 'Our staff turnover is low.'),
        agree('SR3', 'We have time and a way to train staff on new systems.'),
      ],
    },
    {
      id: 'EP',
      name: 'External pressure and support',
      context: 'Environmental',
      role: 'Context only: does not change the recommendation',
      why: 'Partners’ expectations and access to outside support can matter, but the research disagrees on how much, so this is shown for context only.',
      sources: ['Bhatti (2017, pp. 373–375)', 'Al-Sharafi et al. (2023, p. 9)'],
      questions: [
        agree('EP1', 'Competitors or partners expect us to offer joined-up digital services.', 'For example delivery or booking services.'),
        agree('EP2', 'We can access support for technology change.', 'For example supplier onboarding, public grants or business advice.'),
      ],
    },
    {
      id: 'GE',
      name: 'Governance exposure',
      context: 'Environmental',
      role: 'Adds safeguards only',
      why: 'Every supplier that handles personal data or card payments brings its own agreement and checks to manage.',
      sources: ['GDPR (2016, Art. 28)', 'PCI Security Standards Council (2024, pp. 315–321)'],
      questions: [
        scale('GE1', 'How many of your systems handle personal data (staff or guests) or card payments?', [
          { value: 1, label: '0–1' },
          { value: 2, label: '2' },
          { value: 3, label: '3' },
          { value: 4, label: '4' },
          { value: 5, label: '5 or more' },
        ]),
        categorical('GE2', 'We have a written data-processing agreement with every supplier that handles personal data.'),
        categorical('GE3', 'We check our payment-related suppliers’ security compliance at least once a year.'),
      ],
    },
    {
      id: 'LI',
      name: 'Lock-in exposure',
      context: 'Cross-cutting',
      role: 'Adds safeguards and can step the recommendation back',
      why: 'The more you depend on one provider, the more it matters that you can take your data with you and leave on clear terms.',
      sources: ['Opara-Martins et al. (2016, pp. 11, 16)', 'Bhatti (2017, p. 373)', 'GDPR (2016, Art. 28(3)(g))'],
      questions: [
        categorical('LI1', 'If we consolidated, we could export our data in a standard format.', 'For example CSV.'),
        categorical('LI2', 'The contract would state how our data is returned or deleted if we leave.'),
        scale('LI3', 'How dependent would day-to-day operations be on a single provider?', [
          { value: 1, label: 'Not at all' },
          { value: 2, label: 'Slightly' },
          { value: 3, label: 'Moderately' },
          { value: 4, label: 'Heavily' },
          { value: 5, label: 'Completely' },
        ]),
      ],
    },
  ];

  // Context question, not a dimension: lets the tool recommend keeping an existing consolidated setup.
  const CURRENT_SETUP = {
    id: 'CS1',
    text: 'Which best describes how your systems are set up today?',
    type: 'setup',
    options: [
      { value: 'separate', label: 'Mostly separate systems that do not share data' },
      { value: 'core', label: 'An integrated core system plus some separate tools' },
      { value: 'platform', label: 'One integrated platform runs nearly everything' },
    ],
  };

  const REFERENCES = [
    'Al-Sharafi, M. A., Iranmanesh, M., Al-Emran, M., Alzahrani, A. I., Herzallah, F., & Jamil, N. (2023). Determinants of cloud computing integration and its impact on sustainable performance in SMEs: An empirical investigation using the SEM-ANN approach. Heliyon, 9(5), Article e16299. https://doi.org/10.1016/j.heliyon.2023.e16299',
    'Alt, R. (2021). Digital transformation in the restaurant industry: Current developments and implications. Journal of Smart Tourism, 1(1), 69–74. https://doi.org/10.52255/smarttourism.2021.1.1.9',
    'Bhatti, T. (2017). Influences on adoption of cloud-based ERP systems in SMEs: The technological-organizational-environmental framework. Corporate Ownership & Control, 15(1-2), 370–380. https://doi.org/10.22495/cocv15i1c2p6',
    'Davis, F. D., Bagozzi, R. P., & Warshaw, P. R. (1989). User acceptance of computer technology: A comparison of two theoretical models. Management Science, 35(8), 982–1003. https://doi.org/10.1287/mnsc.35.8.982',
    'General Data Protection Regulation. (2016). Regulation (EU) 2016/679. Official Journal of the European Union, L 119, 1–88. https://eur-lex.europa.eu/eli/reg/2016/679/oj',
    'Oliveira, T., & Martins, M. F. (2011). Literature review of information technology adoption models at firm level. The Electronic Journal Information Systems Evaluation, 14(1), 110–121. https://academic-publishing.org/index.php/ejise/article/view/389',
    'Opara-Martins, J., Sahandi, R., & Tian, F. (2016). Critical analysis of vendor lock-in and its impact on cloud computing migration: A business perspective. Journal of Cloud Computing, 5, Article 4. https://doi.org/10.1186/s13677-016-0054-z',
    'PCI Security Standards Council. (2024). Payment Card Industry Data Security Standard: Requirements and testing procedures (Version 4.0.1). https://www.pcisecuritystandards.org/document_library/',
    'Tseng, S.-M., & Liu, Q.-Y. (2026). The moderating role of technostressors and computer self-efficacy on the relationship between information technology adoption and organizational performance. Tourism and Hospitality, 7(4), Article 91. https://doi.org/10.3390/tourhosp7040091',
    'Weerasinghe, L., & Nirere, B. (2022). Challenges of digital transformation: A case study of the restaurant industry [Master’s thesis, Umeå University]. DiVA. https://umu.diva-portal.org/smash/get/diva2:1709073/FULLTEXT01.pdf',
  ];

  function allQuestions() {
    return [CURRENT_SETUP].concat(...DIMENSIONS.map((d) => d.questions));
  }

  function dimension(id) {
    return DIMENSIONS.find((d) => d.id === id);
  }

  return { DIMENSIONS, CURRENT_SETUP, REFERENCES, allQuestions, dimension };
});
