export const cases = [
  {
    id: 'WF-001', title: 'Persistent cough', age: '58-year-old adult', setting: 'General medicine', date: '2026-11-22',
    note: 'Fictional follow-up after a respiratory visit. Cough persists. Compare the repeat chest report and lab panel with baseline. Medication reconciliation is pending.',
    labs: [
      { name: 'White blood cells', value: '8.1', unit: '×10⁹/L', range: '4.0–11.0', date: '2026-11-22', flag: 'In range', source: 'Repeat blood panel, p. 1' },
      { name: 'C-reactive protein', value: '18', unit: 'mg/L', range: '0–5', date: '2026-11-22', flag: 'High', source: 'Repeat blood panel, p. 1' },
      { name: 'Creatinine', value: '1.1', unit: 'mg/dL', range: '0.6–1.2', date: '2026-11-22', flag: 'In range', source: 'Repeat blood panel, p. 1' },
      { name: 'White blood cells', value: '12.4', unit: '×10⁹/L', range: '4.0–11.0', date: '2026-11-08', flag: 'High', source: 'Baseline blood panel, p. 1' },
      { name: 'C-reactive protein', value: '42', unit: 'mg/L', range: '0–5', date: '2026-11-08', flag: 'High', source: 'Baseline blood panel, p. 1' },
      { name: 'Creatinine', value: '1.0', unit: 'mg/dL', range: '0.6–1.2', date: '2026-11-08', flag: 'In range', source: 'Baseline blood panel, p. 1' },
    ],
    reports: [
      { title: 'Chest radiograph', date: '2026-11-22', source: 'Repeat radiology report, p. 1', impression: 'Interval improvement of the right basilar opacity. No pleural effusion described.', followUp: 'The reporting radiologist suggests follow-up imaging if symptoms persist.' },
      { title: 'Chest radiograph', date: '2026-11-08', source: 'Baseline radiology report, p. 1', impression: 'Patchy right basilar opacity. No pleural effusion described.' },
    ],
    tasks: ['Review the imaging follow-up note', 'Reconcile the current medication list'],
  },
  {
    id: 'WF-002', title: 'Exertional breathlessness', age: '46-year-old adult', setting: 'General medicine', date: '2026-11-25',
    note: 'Fictional case for reviewing a blood count trend and comparing two chest reports. The referral letter requests review of a repeat blood count.',
    labs: [
      { name: 'Hemoglobin', value: '10.8', unit: 'g/dL', range: '12.0–16.0', date: '2026-11-25', flag: 'Low', source: 'Repeat blood count, p. 1' },
      { name: 'MCV', value: '75', unit: 'fL', range: '80–100', date: '2026-11-25', flag: 'Low', source: 'Repeat blood count, p. 1' },
      { name: 'Hemoglobin', value: '11.4', unit: 'g/dL', range: '12.0–16.0', date: '2026-11-12', flag: 'Low', source: 'Baseline blood count, p. 1' },
      { name: 'MCV', value: '77', unit: 'fL', range: '80–100', date: '2026-11-12', flag: 'Low', source: 'Baseline blood count, p. 1' },
    ],
    reports: [
      { title: 'Chest radiograph', date: '2026-11-25', source: 'Repeat radiology report, p. 1', impression: 'The report describes no focal airspace opacity or pleural effusion.' },
      { title: 'Chest radiograph', date: '2026-11-12', source: 'Baseline radiology report, p. 1', impression: 'No focal pulmonary opacity described.' },
    ],
    tasks: ['Review the repeat blood count', 'Confirm which outside records are available'],
  },
  {
    id: 'WF-003', title: 'Confusion and low sodium', age: '72-year-old adult', setting: 'General medicine', date: '2026-11-28',
    note: 'Fictional admission for new confusion. A thiazide diuretic was started six weeks earlier. The team asks for a review of sodium and potassium trends and the head imaging report.',
    labs: [
      { name: 'Sodium', value: '131', unit: 'mmol/L', range: '135–145', date: '2026-11-28', flag: 'Low', source: 'Day 3 chemistry, p. 1' },
      { name: 'Potassium', value: '3.6', unit: 'mmol/L', range: '3.5–5.1', date: '2026-11-28', flag: 'In range', source: 'Day 3 chemistry, p. 1' },
      { name: 'Sodium', value: '124', unit: 'mmol/L', range: '135–145', date: '2026-11-26', flag: 'Low', source: 'Admission chemistry, p. 1' },
      { name: 'Potassium', value: '3.1', unit: 'mmol/L', range: '3.5–5.1', date: '2026-11-26', flag: 'Low', source: 'Admission chemistry, p. 1' },
    ],
    reports: [
      { title: 'CT head without contrast', date: '2026-11-26', source: 'Admission radiology report, p. 1', impression: 'No acute intracranial haemorrhage or territorial infarct described. Age-related volume loss.' },
    ],
    tasks: ['Review the sodium trend', 'Document the diuretic history in the medication draft'],
  },
];

export function evidenceFor(record) {
  return [
    { id: 'N1', type: 'note', label: 'Visit note', date: record.date, source: 'Synthetic visit note', text: record.note },
    ...record.labs.map((lab, index) => ({ id: `L${index + 1}`, type: 'lab', label: lab.name, date: lab.date, source: lab.source,
      text: `${lab.name} ${lab.value} ${lab.unit} (reported reference range ${lab.range} ${lab.unit}, ${lab.flag.toLowerCase()}).` })),
    ...record.reports.map((report, index) => ({ id: `R${index + 1}`, type: 'report', label: report.title, date: report.date, source: report.source,
      text: [report.impression, report.followUp].filter(Boolean).join(' ') })),
  ];
}
