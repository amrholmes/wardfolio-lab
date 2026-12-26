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
  {
    id: 'WF-004', title: 'Reduced kidney function', age: '67-year-old adult', setting: 'General medicine', date: '2026-12-04',
    note: 'Fictional admission after several days of vomiting. Ibuprofen was stopped on arrival and intravenous fluids were given. The team asks for a review of renal recovery and the ultrasound findings.',
    labs: [
      { name: 'Creatinine', value: '1.3', unit: 'mg/dL', range: '0.6–1.2', date: '2026-12-04', flag: 'High', source: 'Day 5 chemistry, p. 1' },
      { name: 'Potassium', value: '4.4', unit: 'mmol/L', range: '3.5–5.1', date: '2026-12-04', flag: 'In range', source: 'Day 5 chemistry, p. 1' },
      { name: 'Creatinine', value: '2.1', unit: 'mg/dL', range: '0.6–1.2', date: '2026-12-02', flag: 'High', source: 'Day 3 chemistry, p. 1' },
      { name: 'Potassium', value: '4.9', unit: 'mmol/L', range: '3.5–5.1', date: '2026-12-02', flag: 'In range', source: 'Day 3 chemistry, p. 1' },
      { name: 'Creatinine', value: '3.2', unit: 'mg/dL', range: '0.6–1.2', date: '2026-11-30', flag: 'High', source: 'Admission chemistry, p. 1' },
      { name: 'Potassium', value: '5.9', unit: 'mmol/L', range: '3.5–5.1', date: '2026-11-30', flag: 'High', source: 'Admission chemistry, p. 1' },
    ],
    reports: [
      { title: 'Renal ultrasound', date: '2026-11-30', source: 'Admission radiology report, p. 1', impression: 'Both kidneys are normal in size. No hydronephrosis described. Simple cyst at the left upper pole.', followUp: 'The reporting radiologist suggests no further imaging for the cyst.' },
    ],
    tasks: ['Review the creatinine trend', 'Document the stopped medicine in the medication draft'],
  },
  {
    id: 'WF-005', title: 'Fatigue and weight gain', age: '39-year-old adult', setting: 'General medicine', date: '2026-11-30',
    note: 'Fictional clinic review of fatigue and weight gain. Levothyroxine was started in August and the dose was increased in September. Calcium supplements are taken together with it each morning.',
    labs: [
      { name: 'TSH', value: '6.2', unit: 'mIU/L', range: '0.4–4.0', date: '2026-11-30', flag: 'High', source: 'November thyroid panel, p. 1' },
      { name: 'Free T4', value: '1.1', unit: 'ng/dL', range: '0.8–1.8', date: '2026-11-30', flag: 'In range', source: 'November thyroid panel, p. 1' },
      { name: 'TSH', value: '18.5', unit: 'mIU/L', range: '0.4–4.0', date: '2026-09-14', flag: 'High', source: 'September thyroid panel, p. 1' },
      { name: 'Free T4', value: '0.8', unit: 'ng/dL', range: '0.8–1.8', date: '2026-09-14', flag: 'In range', source: 'September thyroid panel, p. 1' },
      { name: 'TSH', value: '48.0', unit: 'mIU/L', range: '0.4–4.0', date: '2026-08-03', flag: 'High', source: 'Baseline thyroid panel, p. 1' },
      { name: 'Free T4', value: '0.4', unit: 'ng/dL', range: '0.8–1.8', date: '2026-08-03', flag: 'Low', source: 'Baseline thyroid panel, p. 1' },
    ],
    reports: [
      { title: 'Thyroid ultrasound', date: '2026-08-05', source: 'Baseline radiology report, p. 1', impression: 'Diffusely heterogeneous thyroid gland. No discrete nodule described.' },
    ],
    tasks: ['Review the thyroid panel trend', 'Record when each morning medicine is taken'],
  },
  {
    id: 'WF-006', title: 'Fever and flank pain', age: '34-year-old adult', setting: 'General medicine', date: '2026-12-15',
    note: 'Fictional admission with fever and right flank pain. Urine culture was sent on arrival and the result is pending. A penicillin allergy is recorded as a childhood rash.',
    labs: [
      { name: 'White blood cells', value: '7.9', unit: '×10⁹/L', range: '4.0–11.0', date: '2026-12-15', flag: 'In range', source: 'Follow-up blood panel, p. 1' },
      { name: 'C-reactive protein', value: '14', unit: 'mg/L', range: '0–5', date: '2026-12-15', flag: 'High', source: 'Follow-up blood panel, p. 1' },
      { name: 'White blood cells', value: '11.8', unit: '×10⁹/L', range: '4.0–11.0', date: '2026-12-10', flag: 'High', source: 'Day 3 blood panel, p. 1' },
      { name: 'C-reactive protein', value: '92', unit: 'mg/L', range: '0–5', date: '2026-12-10', flag: 'High', source: 'Day 3 blood panel, p. 1' },
      { name: 'White blood cells', value: '17.2', unit: '×10⁹/L', range: '4.0–11.0', date: '2026-12-08', flag: 'High', source: 'Admission blood panel, p. 1' },
      { name: 'C-reactive protein', value: '186', unit: 'mg/L', range: '0–5', date: '2026-12-08', flag: 'High', source: 'Admission blood panel, p. 1' },
    ],
    reports: [
      { title: 'Renal ultrasound', date: '2026-12-15', source: 'Follow-up radiology report, p. 1', impression: 'No hydronephrosis or perinephric collection described.', followUp: 'The reporting radiologist suggests no further imaging if symptoms have resolved.' },
      { title: 'CT abdomen and pelvis with contrast', date: '2026-12-08', source: 'Admission radiology report, p. 1', impression: 'Right perinephric stranding with a striated nephrogram. No hydronephrosis or drainable collection described.' },
    ],
    tasks: ['Follow up the pending urine culture', 'Clarify the recorded allergy history'],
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
