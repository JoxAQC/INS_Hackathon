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

export const TravelHistorySchema = z.object({
  pais: z.string().describe("País visitado en las últimas 2 semanas."),
  departamento: z.string().describe("Departamento visitado."),
  provincia: z.string().describe("Provincia visitada."),
  distrito: z.string().describe("Distrito visitado."),
  localidad: z.string().describe("Localidad visitada."),
  direccion: z.string().describe("Dirección de la estadía."),
  fecha_permanencia: z.string().describe("Rango de fechas de la estadía (ej. 'YYYY-MM-DD a YYYY-MM-DD')."),
});

export const ClinicalInvestigation_EpidemiologicalHistorySchema = z.object({
  travel_history: z.array(TravelHistorySchema).optional().describe("Lugares donde el paciente estuvo en las últimas 2 semanas."),
  caso_autoctono: z.enum(['Sí', 'No']).optional().describe("¿El contagio ocurrió donde vive?"),
  caso_importado_nacional: z.enum(['Sí', 'No']).optional().describe("¿Se contagió en otra región del país?"),
  caso_importado_internacional: z.enum(['Sí', 'No']).optional().describe("¿Se contagió en otro país?"),
  tuvo_dengue_anteriormente: z.enum(['Sí', 'No']).optional().describe("¿Tuvo dengue antes?"),
  ano_dengue_anterior: z.string().describe("Año en que tuvo dengue."),
  recibio_vacuna_antiamarilica: z.enum(['Sí', 'No']).optional().describe("¿Vacunado contra fiebre amarilla?"),
  ano_vacunacion_antiamarilica: z.string().describe("Año de vacunación."),
  tiene_comorbilidad: z.enum(['Sí', 'No']).optional().describe("¿Tiene otras enfermedades?"),
  comorbilidades: z.string().describe("Especificar comorbilidades (Hipertensión, Obesidad, Diabetes, Otros)."),
  acudio_otro_establecimiento: z.enum(['Sí', 'No']).optional().describe("¿Acudió a otro centro de salud antes?"),
});

export type ClinicalInvestigation_EpidemiologicalHistory = z.infer<typeof ClinicalInvestigation_EpidemiologicalHistorySchema>;

export const ClinicalInvestigation_ClinicalDataSchema = z.object({
  fecha_inicio_sintomas: z.string().optional().describe("Fecha de inicio de los síntomas (YYYY-MM-DD)."),
  fecha_toma_primera_muestra: z.string().optional().describe("Fecha de toma de la primera muestra (YYYY-MM-DD)."),
  fecha_toma_segunda_muestra: z.string().optional().describe("Fecha de toma de la segunda muestra (YYYY-MM-DD)."),
  fecha_evaluacion_medica: z.string().optional().describe("Fecha de la evaluación médica (YYYY-MM-DD)."),
  sintoma_fiebre: z.boolean().optional().describe("Presencia de fiebre (≤ 7 días de evolución)."),
  sintoma_artralgias_mialgias: z.boolean().optional().describe("Presencia de artralgias y mialgias."),
  sintoma_cefalea: z.boolean().optional().describe("Presencia de cefalea."),
  sintoma_dolor_ocular_retroocular: z.boolean().optional().describe("Presencia de dolor ocular o retroocular."),
  sintoma_dolor_lumbar_toracico: z.boolean().optional().describe("Presencia de dolor lumbar o torácico."),
  sintoma_nauseas: z.boolean().optional().describe("Presencia de náuseas."),
  sintoma_vomitos: z.boolean().optional().describe("Presencia de vómitos."),
  sintoma_rash_exantema: z.boolean().optional().describe("Presencia de rash o exantema."),
  sintoma_prurito: z.boolean().optional().describe("Presencia de prurito."),
  sintoma_conjuntivitis_no_purulenta: z.boolean().optional().describe("Presencia de conjuntivitis no purulenta."),
  sintoma_fotofobia: z.boolean().optional().describe("Presencia de fotofobia."),
  sintoma_edema_articular: z.boolean().optional().describe("Presencia de edema articular."),
  
  alarma_dolor_abdominal: z.boolean().optional().describe("Presencia de dolor abdominal intenso y continuo."),
  alarma_vomitos_persistentes: z.boolean().optional().describe("Presencia de vómitos persistentes."),
  alarma_sangrado_leve: z.boolean().optional().describe("Presencia de sangrado leve (piel o mucosas)."),
  alarma_estado_mental_alterado: z.boolean().optional().describe("Presencia de estado mental alterado (letargo, irritabilidad)."),
  alarma_derrame_seroso: z.boolean().optional().describe("Presencia de derrame seroso (líquido en abdomen o tórax)."),
  alarma_hepatomegalia: z.boolean().optional().describe("Presencia de hepatomegalia > 2 cm."),
  alarma_aumento_hematocrito: z.boolean().optional().describe("Presencia de aumento del hematocrito."),
  alarma_disminucion_diuresis: z.boolean().optional().describe("Presencia de disminución de la diuresis (orina poca)."),
  alarma_otros: z.string().optional().describe("Otros signos de alarma como dificultad para caminar, dolor torácico, ictericia."),

  gravedad_pulso_debil: z.boolean().optional().describe("Presencia de pulso débil o indetectable."),
  gravedad_extremidades_frias: z.boolean().optional().describe("Presencia de extremidades frías o cianóticas."),
  gravedad_presion_diferencial: z.boolean().optional().describe("Presencia de presión diferencial ≤ 20 mmHg (shock)."),
  gravedad_dificultad_respiratoria: z.boolean().optional().describe("Presencia de síndrome de dificultad respiratoria."),
  gravedad_sangrado_grave: z.boolean().optional().describe("Presencia de sangrado grave."),
  gravedad_compromiso_organos: z.boolean().optional().describe("Presencia de compromiso grave de órganos (hígado, riñón, cerebro, corazón)."),

  glasgow_apertura_ocular: z.string().optional().describe("Puntuación de apertura ocular en la escala de Glasgow (1-4)."),
  glasgow_respuesta_verbal: z.string().optional().describe("Puntuación de respuesta verbal en la escala de Glasgow (1-5)."),
  glasgow_respuesta_motora: z.string().optional().describe("Puntuación de respuesta motora en la escala de Glasgow (1-6)."),

  complicaciones_neurologicas_otras: z.string().optional().describe("Descripción de convulsiones, encefalitis u otras complicaciones (ej. daño hepático o renal)."),
});

export type ClinicalInvestigation_ClinicalData = z.infer<typeof ClinicalInvestigation_ClinicalDataSchema>;

export const LabResultEnum = z.enum(['Positivo', 'Negativo', 'Pendiente']);

export const LabTestSchema = z.object({
    resultado: LabResultEnum.optional(),
    fecha_resultado: z.string().optional().describe("Fecha del resultado (YYYY-MM-DD)."),
});

export const ClinicalInvestigation_LabExamsSchema = z.object({
  ns1: LabTestSchema.optional(),
  igm: LabTestSchema.optional(),
  igg: LabTestSchema.optional(),
  pcr: LabTestSchema.optional(),
  orina: LabTestSchema.optional(),
  resultado_serotipo: z.string().optional().describe("Resultado del serotipo (DENV-1, DENV-2, DENV-3, DENV-4)."),
});

export type ClinicalInvestigation_LabExams = z.infer<typeof ClinicalInvestigation_LabExamsSchema>;

export const ClinicalInvestigation_EvolutionSchema = z.object({
    hospitalizado: z.boolean().optional().describe("Marcar si el paciente fue hospitalizado."),
    fecha_ingreso_hospital: z.string().optional().describe("Fecha en que el paciente ingresó al hospital (YYYY-MM-DD)."),
    lugar_hospitalizacion: z.string().optional().describe("Nombre del hospital o centro de salud."),
    servicio_hospitalizacion: z.string().optional().describe("Área donde fue atendido (emergencia, UCI, etc.)."),
    ingreso_uci: z.enum(['Sí', 'No']).optional().describe("¿Requirió ingreso a UCI?"),
    referido: z.enum(['Sí', 'No']).optional().describe("¿El paciente fue referido a otro establecimiento?"),
    fallecido: z.enum(['Sí', 'No']).optional().describe("¿El paciente falleció?"),
    fecha_defuncion: z.string().optional().describe("Fecha de defunción (YYYY-MM-DD)."),
    fecha_alta: z.string().optional().describe("Fecha de alta si se recuperó (YYYY-MM-DD)."),
});

export type ClinicalInvestigation_Evolution = z.infer<typeof ClinicalInvestigation_EvolutionSchema>;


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

// Chatbot Schemas
export const ChatbotInputSchema = z.object({
  query: z.string().describe('La pregunta del usuario sobre la aplicación.'),
  pageContext: z.string().describe('La URL de la página actual del usuario para dar una respuesta contextual.'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

export const ChatbotOutputSchema = z.object({
  answer: z.string().describe('La respuesta del chatbot a la pregunta del usuario.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

// AI Driven Severity Alert Schemas
export const AnalyzeTranscriptionInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz sobre el caso de dengue.'),
});
export type AnalyzeTranscriptionInput = z.infer<typeof AnalyzeTranscriptionInputSchema>;

export const AnalyzeTranscriptionOutputSchema = z.object({
  isSevere: z
    .boolean()
    .describe(
      'Indica si la transcripción sugiere un caso grave de dengue basado en palabras clave.'
    ),
  alertMessage: z
    .string()
    .describe('Un mensaje que indica la gravedad y los posibles síntomas encontrados.'),
});
export type AnalyzeTranscriptionOutput = z.infer<typeof AnalyzeTranscriptionOutputSchema>;


// Voice Based Case Entry Schemas
export const RecordDengueCaseInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio recording of the Dengue case details, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RecordDengueCaseInput = z.infer<typeof RecordDengueCaseInputSchema>;

export const RecordDengueCaseOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text from the audio recording.'),
  medicalRecord: MedicalRecordSchema.optional().describe('The structured medical record extracted from the transcription.'),
});
export type RecordDengueCaseOutput = z.infer<typeof RecordDengueCaseOutputSchema>;


// Investigation Form Processing Schemas
export const ProcessDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección del formulario.'),
});
export type ProcessDataInput = z.infer<typeof ProcessDataInputSchema>;
