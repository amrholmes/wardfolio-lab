// Fixed questions about the two synthetic cases, with the source IDs a correct answer cites.
// Several questions are paraphrased on purpose (no analyte name or report keyword),
// which is where keyword search is expected to fail and a language model is expected to help.
export const questions = [
  { caseId: 'WF-001', question: 'Which two C-reactive protein results are recorded?', expected: ['L2', 'L5'], kind: 'direct' },
  { caseId: 'WF-001', question: 'How did the white cell count change between visits?', expected: ['L1', 'L4'], kind: 'direct' },
  { caseId: 'WF-001', question: 'Is kidney function stable across the two panels?', expected: ['L3', 'L6'], kind: 'paraphrase' },
  { caseId: 'WF-001', question: 'Did the lung shadow get better on the repeat film?', expected: ['R1', 'R2'], kind: 'paraphrase' },
  { caseId: 'WF-001', question: 'What follow-up did the radiologist suggest?', expected: ['R1'], kind: 'direct' },
  { caseId: 'WF-001', question: 'Is there an echocardiogram in this record?', expected: [], kind: 'absent' },
  { caseId: 'WF-002', question: 'Show the haemoglobin trend', expected: ['L1', 'L3'], kind: 'direct' },
  { caseId: 'WF-002', question: 'Are the red cells smaller than normal?', expected: ['L2', 'L4'], kind: 'paraphrase' },
  { caseId: 'WF-002', question: 'Compare the two chest X-rays', expected: ['R1', 'R2'], kind: 'direct' },
  { caseId: 'WF-002', question: 'What did the referral letter ask for?', expected: ['N1'], kind: 'paraphrase' },
  { caseId: 'WF-002', question: 'Are there any thyroid function results?', expected: [], kind: 'absent' },
  { caseId: 'WF-002', question: 'Is the anaemia getting worse?', expected: ['L1', 'L3'], kind: 'paraphrase' },
  { caseId: 'WF-003', question: 'How has the sodium changed since admission?', expected: ['L1', 'L3'], kind: 'direct' },
  { caseId: 'WF-003', question: 'Was the potassium low at any point?', expected: ['L2', 'L4'], kind: 'direct' },
  { caseId: 'WF-003', question: 'Did the brain scan show a bleed?', expected: ['R1'], kind: 'paraphrase' },
  { caseId: 'WF-003', question: 'Which water tablet was the patient taking before admission?', expected: ['N1'], kind: 'paraphrase' },
  { caseId: 'WF-003', question: 'Is there a lumbar puncture result?', expected: [], kind: 'absent' },
];
