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
