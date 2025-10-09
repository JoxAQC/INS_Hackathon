import { z } from 'zod';

export type CaseSeverity = 'No Grave' | 'Grave' | 'Pendiente';

export const MedicalRecordSchema = z.object({
  id_caso: z.string().optional(),
  nombres_apellidos: z.string().optional(),
  documento_identidad: z.string().optional(),
  provincia_residencia: z.string().optional(),
  distrito_residencia: z.string().optional(),
  direccion_residencia: z.string().optional(),
  diagnostico_cie10: z.string().optional(),
  fecha_inicio_sintomas: z.string().optional(),
  fecha_notificacion_clinica: z.string().optional(),
  notificacion_inmediata_prioridad: z.string().optional(),
  estado_actual_caso: z.string().optional(),
  usuario_notificador_id: z.string().optional(),
});

export type MedicalRecord = z.infer<typeof MedicalRecordSchema>;

export const HealthInstitutionEnum = z.enum([
  'MINSA',
  'EsSalud',
  'Sanidad PNP',
  'Sanidad FA',
  'Privados',
  'Otro',
]);

export const ClinicalInvestigation_GeneralDataSchema = z.object({
    fecha_investigacion: z.string().describe("Fecha en que se inició la investigación (formato YYYY-MM-DD)."),
    fecha_notificacion: z.string().describe("Fecha en que se reportó el caso (formato YYYY-MM-DD)."),
    geresa_diresa_disa: z.string().describe("Nombre de la Gerencia o Dirección Regional de Salud (ej: DIRESA Arequipa)."),
    red: z.string().describe("Red de salud a la que pertenece el establecimiento (ej: Red de Salud Cusco Norte)."),
    microred: z.string().describe("Subred o agrupación de centros de salud (ej: Micro Red San Jerónimo)."),
    eess_notificante: z.string().describe("Nombre del establecimiento de salud que reporta (ej: Centro de Salud San Pedro)."),
    institucion_salud: HealthInstitutionEnum.optional().describe("Institución de salud a la que pertenece."),
});

export type ClinicalInvestigation_GeneralData = z.infer<typeof ClinicalInvestigation_GeneralDataSchema>;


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
  medicalRecord?: MedicalRecord;
};
