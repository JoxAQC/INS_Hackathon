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

export const ClinicalInvestigation_PatientDataSchema = z.object({
    dni_pasaporte_cedula: z.string().describe("Número del documento de identidad del paciente."),
    nacionalidad: z.string().describe("País de origen o ciudadanía del paciente."),
    telefono: z.string().describe("Número telefónico de contacto del paciente."),
    historia_clinica: z.string().describe("Número de historia clínica del establecimiento (si existe)."),
    apellidos_nombres: z.string().describe("Apellido paterno, apellido materno y nombres completos del paciente."),
    fecha_nacimiento: z.string().describe("Día, mes y año de nacimiento (formato YYYY-MM-DD)."),
    edad: z.string().describe("Edad actual del paciente en años."),
    genero: z.enum(['M', 'F']).optional().describe("Género del paciente ('M' para masculino, 'F' para femenino)."),
    ocupacion: z.string().describe("Trabajo o actividad que realiza (ej. estudiante, comerciante, agricultor)."),
    etnia: z.string().describe("Grupo étnico al que pertenece (ej. quechua, aimara, mestizo, afroperuano)."),
    gestante: z.enum(['Sí', 'No']).optional().describe("Indica si la paciente está embarazada ('Sí' o 'No')."),
    edad_gestacional_semanas: z.string().describe("Número de semanas de embarazo (solo si es gestante)."),
    fecha_ultima_regla: z.string().describe("Día, mes y año de la última menstruación (formato YYYY-MM-DD)."),
});

export type ClinicalInvestigation_PatientData = z.infer<typeof ClinicalInvestigation_PatientDataSchema>;

export const ClinicalInvestigation_ResidenceDataSchema = z.object({
    pais: z.string().describe("País donde vive actualmente."),
    departamento: z.string().describe("Región del Perú o país donde reside (ej. Arequipa)."),
    provincia: z.string().describe("Provincia dentro del departamento (ej. Caylloma)."),
    distrito: z.string().describe("Distrito donde vive (ej. Yanque)."),
    localidad_residencia_actual: z.string().describe("Nombre del pueblo, barrio o comunidad."),
    tipo_via: z.string().describe("Tipo de calle donde vive: Alameda, Avenida, Calle, Jirón, Pasaje u Otros."),
    nombre_via: z.string().describe("Nombre de la calle o avenida (ej. Av. Los Héroes)."),
    manzana: z.string().describe("Número o letra de la manzana, si aplica."),
    lote: z.string().describe("Número del lote o terreno."),
    numero_puerta: z.string().describe("Número exacto de la casa o edificio."),
    block: z.string().describe("Bloque o edificio dentro del conjunto habitacional, si aplica."),
    interior: z.string().describe("Número del departamento, habitación o piso, si vive en edificio o casa subdividida."),
    kilometro: z.string().describe("Si vive a lo largo de una carretera, indicar el número de kilómetro."),
    agrupamiento_humano: z.string().describe("Indicar tipo de agrupamiento: Asentamiento Humano (AAHH), Asociación, Urbanización, Centro Poblado, Caserío u Otros."),
    nombre_agrupamiento_humano: z.string().describe("Nombre del barrio, urbanización o asentamiento (ej. Urb. Santa Rosa)."),
    sector: z.string().describe("Nombre o número del sector dentro del lugar (si aplica)."),
});

export type ClinicalInvestigation_ResidenceData = z.infer<typeof ClinicalInvestigation_ResidenceDataSchema>;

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
