'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  ClinicalInvestigation_GeneralDataSchema, type ClinicalInvestigation_GeneralData, HealthInstitutionEnum,
  ClinicalInvestigation_PatientDataSchema, type ClinicalInvestigation_PatientData,
  ClinicalInvestigation_ResidenceDataSchema, type ClinicalInvestigation_ResidenceData,
  ClinicalInvestigation_EpidemiologicalHistorySchema, type ClinicalInvestigation_EpidemiologicalHistory,
  ClinicalInvestigation_ClinicalDataSchema, type ClinicalInvestigation_ClinicalData,
  ClinicalInvestigation_LabExamsSchema, type ClinicalInvestigation_LabExams, LabResultEnum,
  ClinicalInvestigation_EvolutionSchema, type ClinicalInvestigation_Evolution,
} from '@/lib/types';
import { processGeneralData } from '@/ai/flows/process-general-data';
import { processPatientData } from '@/ai/flows/process-patient-data';
import { processResidenceData } from '@/ai/flows/process-residence-data';
import { processEpidemiologicalData } from '@/ai/flows/process-epidemiological-data';
import { processClinicalData } from '@/ai/flows/process-clinical-data';
import { processLabData } from '@/ai/flows/process-lab-data';
import { processEvolutionData } from '@/ai/flows/process-evolution-data';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import InvestigationSection from './investigation-section';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info, PlusCircle, AlertTriangle, Hospital, CheckCircle } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { Checkbox } from './ui/checkbox';

const formSchema = z.object({
  generalData: ClinicalInvestigation_GeneralDataSchema,
  patientData: ClinicalInvestigation_PatientDataSchema,
  residenceData: ClinicalInvestigation_ResidenceDataSchema,
  epidemiologicalHistory: ClinicalInvestigation_EpidemiologicalHistorySchema,
  clinicalData: ClinicalInvestigation_ClinicalDataSchema,
  labExams: ClinicalInvestigation_LabExamsSchema,
  evolution: ClinicalInvestigation_EvolutionSchema,
});

type FormValues = z.infer<typeof formSchema>;

const symptomFields: { name: keyof ClinicalInvestigation_ClinicalData, label: string, tooltip: string }[] = [
  { name: 'sintoma_fiebre', label: 'Fiebre ≤ 7 días', tooltip: 'Síntoma principal del dengue. Si dura menos de 7 días, es compatible con arbovirus agudo.' },
  { name: 'sintoma_artralgias_mialgias', label: 'Artralgias y mialgias', tooltip: 'Dolores en articulaciones y músculos (“fiebre rompehuesos”).' },
  { name: 'sintoma_cefalea', label: 'Cefalea', tooltip: 'Dolor de cabeza, frecuente.' },
  { name: 'sintoma_dolor_ocular_retroocular', label: 'Dolor ocular/retroocular', tooltip: 'Muy característico del dengue.' },
  { name: 'sintoma_dolor_lumbar_toracico', label: 'Dolor lumbar o torácico', tooltip: 'Síntomas generales del cuadro viral.' },
  { name: 'sintoma_nauseas', label: 'Náuseas', tooltip: 'Síntomas generales del cuadro viral.' },
  { name: 'sintoma_vomitos', label: 'Vómitos', tooltip: 'Síntomas generales del cuadro viral.' },
  { name: 'sintoma_rash_exantema', label: 'Rash o exantema', tooltip: 'Síntomas generales del cuadro viral.' },
  { name: 'sintoma_prurito', label: 'Prurito', tooltip: 'Síntomas generales del cuadro viral.' },
  { name: 'sintoma_conjuntivitis_no_purulenta', label: 'Conjuntivitis no purulenta', tooltip: 'Ayuda a diferenciar dengue de otros virus (zika o chikungunya).' },
  { name: 'sintoma_fotofobia', label: 'Fotofobia', tooltip: 'Ayuda a diferenciar dengue de otros virus (zika o chikungunya).' },
  { name: 'sintoma_edema_articular', label: 'Edema articular', tooltip: 'Ayuda a diferenciar dengue de otros virus (zika o chikungunya).' },
];

const alarmSignFields: { name: keyof ClinicalInvestigation_ClinicalData, label: string, tooltip: string }[] = [
  { name: 'alarma_dolor_abdominal', label: 'Dolor abdominal intenso y continuo', tooltip: 'Puede indicar problemas en el hígado o fuga de plasma.' },
  { name: 'alarma_vomitos_persistentes', label: 'Vómitos persistentes', tooltip: 'Causa deshidratación y desequilibrio electrolítico.' },
  { name: 'alarma_sangrado_leve', label: 'Sangrado leve (piel o mucosas)', tooltip: 'Signo de alteración en la coagulación (petequias, sangrado de encías).' },
  { name: 'alarma_estado_mental_alterado', label: 'Estado mental alterado', tooltip: 'Letargo o irritabilidad, puede indicar compromiso cerebral.' },
  { name: 'alarma_derrame_seroso', label: 'Derrame seroso', tooltip: 'Acumulación de líquido en abdomen (ascitis) o tórax (derrame pleural).' },
  { name: 'alarma_hepatomegalia', label: 'Hepatomegalia > 2 cm', tooltip: 'Agrandamiento del hígado, detectable por palpación.' },
  { name: 'alarma_aumento_hematocrito', label: 'Aumento del hematocrito', tooltip: 'Indica concentración de la sangre por fuga de plasma.' },
  { name: 'alarma_disminucion_diuresis', label: 'Disminución de la diuresis', tooltip: 'El paciente orina poco, signo de deshidratación.' },
];

const severitySignFields: { name: keyof ClinicalInvestigation_ClinicalData, label: string, tooltip: string }[] = [
    { name: 'gravedad_pulso_debil', label: 'Pulso débil o indetectable', tooltip: 'Signo de shock o colapso circulatorio.' },
    { name: 'gravedad_extremidades_frias', label: 'Extremidades frías o cianóticas', tooltip: 'Mala perfusión sanguínea, indica shock.' },
    { name: 'gravedad_presion_diferencial', label: 'Presión diferencial ≤ 20 mmHg', tooltip: 'Signo de shock (presión sistólica menos diastólica).' },
    { name: 'gravedad_dificultad_respiratoria', label: 'Síndrome de dificultad respiratoria', tooltip: 'Causado por acumulación de líquido en los pulmones.' },
    { name: 'gravedad_sangrado_grave', label: 'Sangrado grave', tooltip: 'Hemorragias digestivas, pulmonares, etc. que ponen en riesgo la vida.' },
    { name: 'gravedad_compromiso_organos', label: 'Compromiso grave de órganos', tooltip: 'Daño severo en hígado (hepatitis), riñón (insuficiencia renal), cerebro (encefalitis) o corazón (miocarditis).' },
];

const labTestFields: { name: keyof ClinicalInvestigation_LabExams, label: string, tooltip: string }[] = [
    { name: 'ns1', label: 'NS1', tooltip: 'Prueba rápida para detectar la proteína NS1 del virus del dengue. Es más efectiva en los primeros 5 días de síntomas.' },
    { name: 'igm', label: 'IgM', tooltip: 'Detecta anticuerpos IgM, que aparecen a partir del 5º día. Indica una infección reciente.' },
    { name: 'igg', label: 'IgG', tooltip: 'Detecta anticuerpos IgG, que indican una infección pasada o una reinfección (cuando suben rápidamente).' },
    { name: 'pcr', label: 'PCR', tooltip: 'Prueba molecular (Reacción en Cadena de la Polimerasa) que detecta el material genético del virus. Muy precisa en los primeros días.' },
    { name: 'orina', label: 'Orina', tooltip: 'Prueba en orina para detectar el virus. Menos común que las pruebas de sangre.' },
];


export default function ClinicalInvestigationForm() {
  const [currentSection, setCurrentSection] = useState(0);
  const [isSuccessAlertOpen, setIsSuccessAlertOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      generalData: {
        fecha_investigacion: '',
        fecha_notificacion: '',
        geresa_diresa_disa: '',
        red: '',
        microred: '',
        eess_notificante: '',
      },
      patientData: {
        dni_pasaporte_cedula: '',
        nacionalidad: '',
        telefono: '',
        historia_clinica: '',
        apellidos_nombres: '',
        fecha_nacimiento: '',
        edad: '',
        ocupacion: '',
        etnia: '',
        edad_gestacional_semanas: '',
        fecha_ultima_regla: '',
      },
      residenceData: {
        pais: '',
        departamento: '',
        provincia: '',
        distrito: '',
        localidad_residencia_actual: '',
        tipo_via: '',
        nombre_via: '',
        manzana: '',
        lote: '',
        numero_puerta: '',
        block: '',
        interior: '',
        kilometro: '',
        agrupamiento_humano: '',
        nombre_agrupamiento_humano: '',
        sector: '',
      },
      epidemiologicalHistory: {
        travel_history: [],
        ano_dengue_anterior: '',
        ano_vacunacion_antiamarilica: '',
        comorbilidades: '',
      },
      clinicalData: {},
      labExams: {
        resultado_serotipo: '',
      },
      evolution: {
        fecha_ingreso_hospital: '',
        lugar_hospitalizacion: '',
        servicio_hospitalizacion: '',
        fecha_defuncion: '',
        fecha_alta: '',
      }
    },
  });

  const { setValue } = form;

  const handleProcessGeneralData = async (transcription: string) => {
    try {
      const result = await processGeneralData({ transcription });
      Object.entries(result).forEach(([key, value]) => {
        setValue(`generalData.${key as keyof ClinicalInvestigation_GeneralData}`, value);
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Datos Generales. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing general data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los datos generales con la IA.',
      });
    }
  };

  const handleProcessPatientData = async (transcription: string) => {
    try {
      const result = await processPatientData({ transcription });
      Object.entries(result).forEach(([key, value]) => {
        setValue(`patientData.${key as keyof ClinicalInvestigation_PatientData}`, value);
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Datos del Paciente. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing patient data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los datos del paciente con la IA.',
      });
    }
  };

  const handleProcessResidenceData = async (transcription: string) => {
    try {
      const result = await processResidenceData({ transcription });
      Object.entries(result).forEach(([key, value]) => {
        setValue(`residenceData.${key as keyof ClinicalInvestigation_ResidenceData}`, value);
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Residencia Actual. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing residence data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los datos de residencia con la IA.',
      });
    }
  };

  const handleProcessEpidemiologicalData = async (transcription: string) => {
    try {
      const result = await processEpidemiologicalData({ transcription });
       Object.entries(result).forEach(([key, value]) => {
        setValue(`epidemiologicalHistory.${key as keyof ClinicalInvestigation_EpidemiologicalHistory}`, value);
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Antecedentes Epidemiológicos. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing epidemiological data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los antecedentes epidemiológicos con la IA.',
      });
    }
  };

  const handleProcessClinicalData = async (transcription: string) => {
    try {
      const result = await processClinicalData({ transcription });
      Object.entries(result).forEach(([key, value]) => {
        setValue(`clinicalData.${key as keyof ClinicalInvestigation_ClinicalData}`, value);
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Datos Clínicos. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing clinical data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los datos clínicos con la IA.',
      });
    }
  };

  const handleProcessLabData = async (transcription: string) => {
    try {
      const result = await processLabData({ transcription });
      Object.entries(result).forEach(([key, value]) => {
        if(key === 'resultado_serotipo') {
            setValue(`labExams.resultado_serotipo`, value);
        } else {
            setValue(`labExams.${key as keyof Omit<ClinicalInvestigation_LabExams, 'resultado_serotipo'>}.resultado`, value.resultado);
            setValue(`labExams.${key as keyof Omit<ClinicalInvestigation_LabExams, 'resultado_serotipo'>}.fecha_resultado`, value.fecha_resultado);
        }
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Exámenes de Laboratorio. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing lab data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los exámenes de laboratorio con la IA.',
      });
    }
  };

  const handleProcessEvolutionData = async (transcription: string) => {
    try {
      const result = await processEvolutionData({ transcription });
      Object.entries(result).forEach(([key, value]) => {
        setValue(`evolution.${key as keyof ClinicalInvestigation_Evolution}`, value);
      });
      toast({
        title: 'Datos procesados',
        description: 'La IA ha rellenado los campos de Evolución y Egreso. Por favor, verifica la información.',
      });
    } catch (error) {
      console.error('Error processing evolution data:', error);
      toast({
        variant: 'destructive',
        title: 'Error de procesamiento',
        description: 'No se pudieron procesar los datos de evolución con la IA.',
      });
    }
  };

  const onSubmit = (data: FormValues) => {
    console.log('Form data submitted:', data);
    setIsSuccessAlertOpen(true);
  };
  
  const handleCloseSuccessAlert = () => {
    setIsSuccessAlertOpen(false);
    router.push('/dashboard');
  }

  const totalSections = 7;
  const sectionTitles = ["Datos Generales", "Datos del Paciente", "Residencia Actual", "Antecedentes Epidemiológicos", "Datos Clínicos", "Exámenes de Laboratorio", "Evolución y Egreso"];

  const renderTooltip = (text: string) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
        </TooltipTrigger>
        <TooltipContent>
          <p>{text}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Ficha de Investigación Clínico Epidemiológica de Dengue</CardTitle>
            <CardDescription>Paso {currentSection + 1} de {totalSections}: {sectionTitles[currentSection]}</CardDescription>
            <Progress value={((currentSection + 1) / totalSections) * 100} className="mt-2" />
          </CardHeader>
          <CardContent>
            {currentSection === 0 && (
              <InvestigationSection
                title="Datos Generales"
                description="Dícta o ingresa manualmente la información general del caso."
                onProcessAudio={handleProcessGeneralData}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                  <FormField
                    control={form.control}
                    name="generalData.fecha_investigacion"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                           <FormLabel>Fecha de Investigación</FormLabel>
                           {renderTooltip("Día, mes y año en que se inició la investigación del caso.")}
                        </div>
                        <FormControl>
                          <Input placeholder="YYYY-MM-DD" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="generalData.fecha_notificacion"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Fecha de Notificación</FormLabel>
                           {renderTooltip("Día, mes y año en que el caso fue reportado oficialmente al sistema de vigilancia.")}
                        </div>
                        <FormControl>
                          <Input placeholder="YYYY-MM-DD" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="generalData.geresa_diresa_disa"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                            <FormLabel>GERESA/DIRESA/DISA</FormLabel>
                            {renderTooltip("Nombre de la Gerencia o Dirección Regional de Salud que registra el caso (ej: DIRESA Arequipa).")}
                         </div>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="generalData.red"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Red</FormLabel>
                           {renderTooltip("Red de salud a la que pertenece el establecimiento (ej: Red de Salud Cusco Norte).")}
                        </div>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="generalData.microred"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                            <FormLabel>Microred</FormLabel>
                            {renderTooltip("Subred o agrupación de centros de salud dentro de la red (ej: Micro Red San Jerónimo).")}
                         </div>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="generalData.eess_notificante"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>EESS Notificante</FormLabel>
                           {renderTooltip("Nombre del establecimiento de salud que reporta el caso (ej: Centro de Salud San Pedro).")}
                        </div>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="generalData.institucion_salud"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Institución de Salud</FormLabel>
                            {renderTooltip("Marca el sistema al que pertenece: MINSA, EsSalud, Sanidad PNP, Sanidad FA, Privados, u Otro.")}
                        </div>
                         <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar institución..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {HealthInstitutionEnum.options.map((option) => (
                                <SelectItem key={option} value={option}>{option}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </InvestigationSection>
            )}

            {currentSection === 1 && (
              <InvestigationSection
                title="Datos del Paciente"
                description="Dícta o ingresa manualmente la información del paciente."
                onProcessAudio={handleProcessPatientData}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                   <FormField
                    control={form.control}
                    name="patientData.apellidos_nombres"
                    render={({ field }) => (
                      <FormItem className="lg:col-span-2">
                         <div className="flex items-center gap-2">
                           <FormLabel>Apellidos y Nombres</FormLabel>
                           {renderTooltip("Apellido paterno, apellido materno y nombres completos del paciente.")}
                        </div>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.dni_pasaporte_cedula"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>DNI / Pasaporte / Cédula</FormLabel>
                           {renderTooltip("Número del documento de identidad del paciente.")}
                        </div>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.nacionalidad"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Nacionalidad</FormLabel>
                           {renderTooltip("País de origen o ciudadanía del paciente.")}
                        </div>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.telefono"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Teléfono</FormLabel>
                           {renderTooltip("Número telefónico de contacto del paciente.")}
                        </div>
                        <FormControl><Input type="tel" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.historia_clinica"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Historia Clínica</FormLabel>
                           {renderTooltip("Número de historia clínica del establecimiento (si existe).")}
                        </div>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.fecha_nacimiento"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Fecha de Nacimiento</FormLabel>
                           {renderTooltip("Día, mes y año de nacimiento.")}
                        </div>
                        <FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.edad"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Edad (años)</FormLabel>
                           {renderTooltip("Edad actual del paciente en años.")}
                        </div>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.genero"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Género</FormLabel>
                           {renderTooltip("Marcar 'M' si es masculino o 'F' si es femenino.")}
                        </div>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex items-center space-x-4"
                          >
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl><RadioGroupItem value="M" /></FormControl>
                              <FormLabel className="font-normal">Masculino</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl><RadioGroupItem value="F" /></FormControl>
                              <FormLabel className="font-normal">Femenino</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.ocupacion"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Ocupación</FormLabel>
                           {renderTooltip("Trabajo o actividad que realiza (ej. estudiante, comerciante, agricultor).")}
                        </div>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.etnia"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Etnia</FormLabel>
                           {renderTooltip("Grupo étnico al que pertenece (ej. quechua, aimara, mestizo, afroperuano).")}
                        </div>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.gestante"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Gestante</FormLabel>
                           {renderTooltip("Marcar si la paciente está embarazada.")}
                        </div>
                         <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex items-center space-x-4"
                          >
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl><RadioGroupItem value="Sí" /></FormControl>
                              <FormLabel className="font-normal">Sí</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl><RadioGroupItem value="No" /></FormControl>
                              <FormLabel className="font-normal">No</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.edad_gestacional_semanas"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Edad Gestacional (semanas)</FormLabel>
                           {renderTooltip("Número de semanas de embarazo (solo si es gestante).")}
                        </div>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="patientData.fecha_ultima_regla"
                    render={({ field }) => (
                      <FormItem>
                         <div className="flex items-center gap-2">
                           <FormLabel>Fecha de Última Regla</FormLabel>
                           {renderTooltip("Día, mes y año de la última menstruación. Sirve para calcular las semanas de gestación.")}
                        </div>
                        <FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </InvestigationSection>
            )}

            {currentSection === 2 && (
              <InvestigationSection
                title="Residencia Actual del Paciente"
                description="Dícta o ingresa manualmente la información de residencia del paciente."
                onProcessAudio={handleProcessResidenceData}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                  <FormField control={form.control} name="residenceData.pais" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>País</FormLabel>{renderTooltip("País donde vive actualmente.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.departamento" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Departamento</FormLabel>{renderTooltip("Región del Perú o país donde reside (ej. Arequipa).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.provincia" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Provincia</FormLabel>{renderTooltip("Provincia dentro del departamento (ej. Caylloma).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.distrito" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Distrito</FormLabel>{renderTooltip("Distrito donde vive (ej. Yanque).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.localidad_residencia_actual" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Localidad</FormLabel>{renderTooltip("Nombre del pueblo, barrio o comunidad.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.tipo_via" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Tipo de Vía</FormLabel>{renderTooltip("Tipo de calle: Alameda, Avenida, Calle, Jirón, Pasaje u Otros.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.nombre_via" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Nombre de la Vía</FormLabel>{renderTooltip("Nombre de la calle o avenida (ej. Av. Los Héroes).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.manzana" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Manzana</FormLabel>{renderTooltip("Número o letra de la manzana, si aplica.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.lote" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Lote</FormLabel>{renderTooltip("Número del lote o terreno.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.numero_puerta" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Número de Puerta</FormLabel>{renderTooltip("Número exacto de la casa o edificio.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.block" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Block</FormLabel>{renderTooltip("Bloque o edificio dentro del conjunto habitacional, si aplica.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.interior" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Interior</FormLabel>{renderTooltip("Número del departamento, habitación o piso.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.kilometro" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Kilómetro</FormLabel>{renderTooltip("Si vive a lo largo de una carretera, indicar el número de kilómetro.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.agrupamiento_humano" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Tipo de Agrupamiento</FormLabel>{renderTooltip("Tipo: AAHH, Asociación, Urbanización, Centro Poblado, Caserío, etc.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.nombre_agrupamiento_humano" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Nombre del Agrupamiento</FormLabel>{renderTooltip("Nombre del barrio, urbanización o asentamiento (ej. Urb. Santa Rosa).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="residenceData.sector" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Sector</FormLabel>{renderTooltip("Nombre o número del sector dentro del lugar (si aplica).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
              </InvestigationSection>
            )}

            {currentSection === 3 && (
              <InvestigationSection
                title="Antecedentes Epidemiológicos"
                description="Dícta o ingresa manualmente los antecedentes epidemiológicos del paciente."
                onProcessAudio={handleProcessEpidemiologicalData}
              >
                <div className="space-y-6 pt-4">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <h4 className="font-medium">¿Dónde estuvo en las últimas dos semanas (14 días) antes de enfermar?</h4>
                            {renderTooltip("Detallar todos los lugares donde el paciente estuvo los 14 días previos al inicio de los síntomas.")}
                        </div>
                         <div className="p-4 border rounded-md space-y-4 bg-slate-50/50">
                            <p className="text-sm text-muted-foreground">Añade uno o más lugares visitados por el paciente.</p>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.pais" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>País</FormLabel>{renderTooltip("País o países donde el paciente estuvo durante esos 14 días.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.departamento" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Departamento</FormLabel>{renderTooltip("Departamento o región (por ejemplo: Loreto, Cusco).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.provincia" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Provincia</FormLabel>{renderTooltip("Provincia dentro del departamento visitado.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.distrito" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Distrito</FormLabel>{renderTooltip("Distrito dentro de la provincia visitada.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.localidad" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Localidad</FormLabel>{renderTooltip("Pueblo, centro poblado o ciudad específica donde estuvo.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.direccion" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Dirección</FormLabel>{renderTooltip("Dirección exacta o aproximada del lugar (si se conoce).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="epidemiologicalHistory.travel_history.0.fecha_permanencia" render={({ field }) => (<FormItem className="lg:col-span-3"><div className="flex items-center gap-2"><FormLabel>Fecha de Permanencia</FormLabel>{renderTooltip("Indicar desde qué día hasta qué día estuvo en cada lugar (ej. desde 01/05/2025 hasta 10/05/2025).")}</div><FormControl><Input placeholder="YYYY-MM-DD a YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                             </div>
                             <Button type="button" variant="outline" size="sm" className="mt-2"><PlusCircle className="mr-2 h-4 w-4" />Añadir otro lugar</Button>
                         </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <FormField control={form.control} name="epidemiologicalHistory.caso_autoctono" render={({ field }) => (
                            <FormItem><div className="flex items-center gap-2"><FormLabel>Caso Autóctono</FormLabel>{renderTooltip("Marcar “Sí” si el contagio ocurrió en el mismo lugar donde vive, “No” si se contagió en otro sitio.")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="epidemiologicalHistory.caso_importado_nacional" render={({ field }) => (
                            <FormItem><div className="flex items-center gap-2"><FormLabel>Caso Importado Nacional</FormLabel>{renderTooltip("Marcar si el paciente se contagió en otra región del mismo país (por ejemplo, vive en Cusco pero se contagió en Piura).")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="epidemiologicalHistory.caso_importado_internacional" render={({ field }) => (
                            <FormItem><div className="flex items-center gap-2"><FormLabel>Caso Importado Internacional</FormLabel>{renderTooltip("Marcar si el paciente se contagió en otro país (por ejemplo, viajó a Brasil y se enfermó allí).")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="epidemiologicalHistory.tuvo_dengue_anteriormente" render={({ field }) => (
                            <FormItem><div className="flex items-center gap-2"><FormLabel>Tuvo dengue anteriormente</FormLabel>{renderTooltip("Indica si ya tuvo dengue antes. Sirve para evaluar riesgo de reinfección.")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="epidemiologicalHistory.ano_dengue_anterior" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Año</FormLabel>{renderTooltip("Año en que tuvo dengue anteriormente (si aplica).")}</div><FormControl><Input placeholder="YYYY" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="epidemiologicalHistory.recibio_vacuna_antiamarilica" render={({ field }) => (
                            <FormItem><div className="flex items-center gap-2"><FormLabel>Recibió vacuna antiamarílica</FormLabel>{renderTooltip("Marcar si ha recibido la vacuna contra la fiebre amarilla.")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="epidemiologicalHistory.ano_vacunacion_antiamarilica" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Año de vacunación</FormLabel>{renderTooltip("Indicar el año exacto o aproximado en que se aplicó la vacuna antiamarílica.")}</div><FormControl><Input placeholder="YYYY" {...field} /></FormControl><FormMessage /></FormItem>)} />
                         <FormField control={form.control} name="epidemiologicalHistory.tiene_comorbilidad" render={({ field }) => (
                            <FormItem><div className="flex items-center gap-2"><FormLabel>Tiene Comorbilidad</FormLabel>{renderTooltip("Marcar “Sí” si el paciente tiene alguna enfermedad adicional (como diabetes, hipertensión, etc.).")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="epidemiologicalHistory.comorbilidades" render={({ field }) => (
                            <FormItem className="lg:col-span-2"><div className="flex items-center gap-2"><FormLabel>¿Cuál?</FormLabel>{renderTooltip("Especificar las comorbilidades existentes: Hipertensión arterial, Obesidad, Diabetes, Otros.")}</div>
                                <FormControl><Textarea placeholder="Ej: Hipertensión, Diabetes..." {...field} /></FormControl><FormMessage />
                            </FormItem>
                         )} />
                        <FormField control={form.control} name="epidemiologicalHistory.acudio_otro_establecimiento" render={({ field }) => (
                            <FormItem className="lg:col-span-3"><div className="flex items-center gap-2"><FormLabel>¿Antes de acudir al establecimiento actual, usted acudió a otro establecimiento?</FormLabel>{renderTooltip("Indica si el paciente buscó atención médica en otro centro antes de llegar al actual.")}</div>
                                <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl>
                            </FormItem>
                        )} />
                    </div>
                </div>
              </InvestigationSection>
            )}
             {currentSection === 4 && (
              <InvestigationSection
                title="Datos Clínicos"
                description="Dícta o ingresa manually los datos clínicos del paciente."
                onProcessAudio={handleProcessClinicalData}
              >
                <div className="space-y-8 pt-4">
                  <div>
                    <h4 className="font-medium mb-4">Información General</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <FormField control={form.control} name="clinicalData.fecha_inicio_sintomas" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha de inicio de síntomas</FormLabel>{renderTooltip("Día en que el paciente empezó a sentirse mal.")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="clinicalData.fecha_toma_primera_muestra" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha 1ra muestra</FormLabel>{renderTooltip("Día en que se tomó la primera muestra de sangre.")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="clinicalData.fecha_toma_segunda_muestra" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha 2da muestra</FormLabel>{renderTooltip("Día en que se toma la segunda muestra de sangre (si aplica).")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="clinicalData.fecha_evaluacion_medica" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha evaluación médica</FormLabel>{renderTooltip("Día en que el médico examinó al paciente.")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    </div>
                  </div>

                  <Separator />

                  <div>
                     <div className="mb-4">
                        <h4 className="font-medium">Signos y Síntomas Frecuentes</h4>
                        <p className="text-sm text-muted-foreground">Marca los síntomas que presenta el paciente.</p>
                     </div>
                     <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {symptomFields.map((item) => (
                          <FormField
                            key={item.name}
                            control={form.control}
                            name={`clinicalData.${item.name}`}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                  <div className="flex items-center gap-2">
                                     <FormLabel className="font-normal">{item.label}</FormLabel>
                                     {renderTooltip(item.tooltip)}
                                  </div>
                                  {item.name === 'sintoma_fiebre' && (
                                     <FormDescription className="flex items-center gap-1 text-xs text-orange-600">
                                        <AlertTriangle className="h-3 w-3" />
                                        Dato obligatorio
                                     </FormDescription>
                                  )}
                                </div>
                              </FormItem>
                            )}
                          />
                        ))}
                     </div>
                  </div>

                   <Separator />

                   <div>
                      <div className="mb-4">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-yellow-500" />
                          <h4 className="font-medium">Signos de Alarma</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">Marcar si el paciente presenta alguno. Indican posible empeoramiento.</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {alarmSignFields.map((item) => (
                          <FormField
                            key={item.name}
                            control={form.control}
                            name={`clinicalData.${item.name}`}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-yellow-200 bg-yellow-50/50 p-4">
                                <FormControl>
                                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                  <div className="flex items-center gap-2">
                                    <FormLabel className="font-normal text-yellow-800">{item.label}</FormLabel>
                                    {renderTooltip(item.tooltip)}
                                  </div>
                                </div>
                              </FormItem>
                            )}
                          />
                        ))}
                         <FormField
                            control={form.control}
                            name="clinicalData.alarma_otros"
                            render={({ field }) => (
                              <FormItem className="md:col-span-3">
                                 <div className="flex items-center gap-2"><FormLabel>Otros signos de alarma</FormLabel>{renderTooltip("Dificultad para caminar, dolor torácico, ictericia.")}</div>
                                <FormControl><Textarea placeholder="Describir otros signos..." {...field} /></FormControl>
                              </FormItem>
                            )}
                          />
                      </div>
                   </div>

                   <Separator />

                    <div>
                      <div className="mb-4">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                            <h4 className="font-medium">Signos de Gravedad</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">Marcar si el paciente presenta alguno. ¡Requiere hospitalización urgente!</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {severitySignFields.map((item) => (
                            <FormField
                            key={item.name}
                            control={form.control}
                            name={`clinicalData.${item.name}`}
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-red-300 bg-red-50/50 p-4">
                                <FormControl>
                                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <div className="flex items-center gap-2">
                                    <FormLabel className="font-normal text-red-800">{item.label}</FormLabel>
                                    {renderTooltip(item.tooltip)}
                                    </div>
                                </div>
                                </FormItem>
                            )}
                            />
                        ))}
                      </div>
                    </div>
                    
                    <Separator />

                    <div>
                        <h4 className="font-medium mb-4">Evaluación Neurológica</h4>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <h5 className='font-normal'>Escala de Glasgow</h5>
                                    {renderTooltip("Evalúa el nivel de conciencia del paciente. 15 es normal.")}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md bg-slate-50/50">
                                    <FormField control={form.control} name="clinicalData.glasgow_apertura_ocular" render={({ field }) => (<FormItem><FormLabel>Apertura ocular (1-4)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                                    <FormField control={form.control} name="clinicalData.glasgow_respuesta_verbal" render={({ field }) => (<FormItem><FormLabel>Respuesta verbal (1-5)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                                    <FormField control={form.control} name="clinicalData.glasgow_respuesta_motora" render={({ field }) => (<FormItem><FormLabel>Respuesta motora (1-6)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>)} />
                                </div>
                            </div>
                             <FormField
                                control={form.control}
                                name="clinicalData.complicaciones_neurologicas_otras"
                                render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center gap-2"><FormLabel>Presentaciones neurológicas y otras complicaciones</FormLabel>{renderTooltip("Anota si hay convulsiones, encefalitis u otras complicaciones (ej. daño hepático o renal).")}</div>
                                    <FormControl><Textarea placeholder="Describir complicaciones..." {...field} /></FormControl>
                                </FormItem>
                                )}
                            />
                        </div>
                    </div>

                </div>
              </InvestigationSection>
            )}
            {currentSection === 5 && (
              <InvestigationSection
                title="Exámenes de Laboratorio"
                description="Dícta o ingresa manualmente los resultados de las pruebas de laboratorio."
                onProcessAudio={handleProcessLabData}
              >
                <div className="space-y-8 pt-4">
                  <div>
                    <h4 className="font-medium mb-4">Pruebas Solicitadas</h4>
                    <div className="space-y-6">
                      {labTestFields.map((test) => (
                        <div key={test.name} className="p-4 border rounded-md bg-slate-50/50">
                          <div className="flex items-center gap-2 mb-4">
                            <h5 className="font-medium">{test.label}</h5>
                            {renderTooltip(test.tooltip)}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <FormField
                                control={form.control}
                                name={`labExams.${test.name}.resultado`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Resultado</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar resultado..." />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {LabResultEnum.options.map((option) => (
                                            <SelectItem key={option} value={option}>{option}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                              control={form.control}
                              name={`labExams.${test.name}.fecha_resultado`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Fecha de Resultado</FormLabel>
                                  <FormControl>
                                    <Input placeholder="YYYY-MM-DD" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator />

                  <div>
                     <FormField
                        control={form.control}
                        name="labExams.resultado_serotipo"
                        render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center gap-2">
                                <FormLabel>Resultado de Serotipo</FormLabel>
                                {renderTooltip("Si se identificó el tipo de virus (DENV-1, 2, 3 o 4).")}
                            </div>
                            <FormControl><Input placeholder="Ej: DENV-1" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                  </div>
                </div>
              </InvestigationSection>
            )}
             {currentSection === 6 && (
              <InvestigationSection
                title="Evolución de Casos Graves y Egreso"
                description="Dícta o ingresa manualmente la información sobre la evolución del paciente hospitalizado."
                onProcessAudio={handleProcessEvolutionData}
              >
                <div className="space-y-8 pt-4">
                  <div className="p-4 border rounded-md bg-slate-50/50 space-y-6">
                    <div className="flex items-start gap-4">
                        <Hospital className="h-6 w-6 text-blue-600 mt-1" />
                        <div>
                            <h4 className="font-medium">Seguimiento de Hospitalización</h4>
                            <p className="text-sm text-muted-foreground">Solo llenar en pacientes hospitalizados.</p>
                        </div>
                    </div>
                     <FormField
                        control={form.control}
                        name="evolution.hospitalizado"
                        render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                            />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <div className="flex items-center gap-2">
                                    <FormLabel className="font-normal">Paciente Hospitalizado</FormLabel>
                                    {renderTooltip("Marcar si el paciente fue ingresado a un establecimiento de salud.")}
                                </div>
                            </div>
                        </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField control={form.control} name="evolution.fecha_ingreso_hospital" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha de Ingreso</FormLabel>{renderTooltip("Fecha en que el paciente ingresó al hospital.")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="evolution.lugar_hospitalizacion" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Lugar de Hospitalización</FormLabel>{renderTooltip("Nombre del hospital o centro de salud.")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="evolution.servicio_hospitalizacion" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Servicio</FormLabel>{renderTooltip("Área donde fue atendido (emergencia, UCI, etc.).")}</div><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                      <FormField control={form.control} name="evolution.ingreso_uci" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>¿Ingreso a UCI?</FormLabel>{renderTooltip("Marcar si fue necesario cuidados intensivos.")}</div><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl></FormItem>)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FormField control={form.control} name="evolution.referido" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>¿Fue Referido?</FormLabel>{renderTooltip("Estado final del paciente: si fue referido a otro establecimiento.")}</div><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl></FormItem>)} />
                     <FormField control={form.control} name="evolution.fallecido" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>¿Falleció?</FormLabel>{renderTooltip("Estado final del paciente: si falleció.")}</div><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="Sí" /></FormControl><FormLabel className="font-normal">Sí</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="No" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem></RadioGroup></FormControl></FormItem>)} />
                     <FormField control={form.control} name="evolution.fecha_defuncion" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha de Defunción</FormLabel>{renderTooltip("Fecha de fallecimiento, si aplica.")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                     <FormField control={form.control} name="evolution.fecha_alta" render={({ field }) => (<FormItem><div className="flex items-center gap-2"><FormLabel>Fecha de Alta</FormLabel>{renderTooltip("Fecha de alta si el paciente se recuperó.")}</div><FormControl><Input placeholder="YYYY-MM-DD" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                </div>
              </InvestigationSection>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            {currentSection > 0 ? (
              <Button type="button" variant="outline" onClick={() => setCurrentSection(currentSection - 1)}>
                Anterior
              </Button>
            ) : <div />}
            {currentSection < totalSections - 1 ? (
              <Button type="button" onClick={() => setCurrentSection(currentSection + 1)}>
                Siguiente
              </Button>
            ) : (
              <Button type="submit">Guardar Ficha</Button>
            )}
          </CardFooter>
        </Card>
      </form>
      <AlertDialog open={isSuccessAlertOpen} onOpenChange={setIsSuccessAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <AlertDialogTitle className="text-center">¡Éxito!</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              La Ficha de Investigación ha sido guardada correctamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleCloseSuccessAlert}>Aceptar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FormProvider>
  );
}