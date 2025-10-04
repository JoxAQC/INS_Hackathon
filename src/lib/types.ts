export type CaseSeverity = 'Non-severe' | 'Severe' | 'Pending';

export type DengueCase = {
  id: string;
  patientName: string;
  dni: string;
  date: string;
  symptoms: string;
  severity: CaseSeverity;
  netlabResult?: string;
  transcription: string;
  age: number;
};
