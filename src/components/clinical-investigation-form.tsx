'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  ClinicalInvestigation_GeneralDataSchema, type ClinicalInvestigation_GeneralData, HealthInstitutionEnum,
  ClinicalInvestigation_PatientDataSchema, type ClinicalInvestigation_PatientData,
  ClinicalInvestigation_ResidenceDataSchema, type ClinicalInvestigation_ResidenceData,
  ClinicalInvestigation_EpidemiologicalHistorySchema, type ClinicalInvestigation_EpidemiologicalHistory,
  ClinicalInvestigation_ClinicalDataSchema, type ClinicalInvestigation_ClinicalData,
} from '@/lib/types';
import { processGeneralData } from '@/ai/flows/process-general-data';
import { processPatientData } from '@/ai/flows/process-patient-data';
import { processResidenceData } from '@/ai/flows/process-residence-data';
import { processEpidemiologicalData } from '@/ai/flows/process-epidemiological-data';
import { processClinicalData } from '@/ai/flows/process-clinical-data';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import InvestigationSection from './investigation-section';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info, PlusCircle, AlertTriangle } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { Checkbox } from './ui/checkbox';

const formSchema = z.object({
  generalData: ClinicalInvestigation_GeneralDataSchema,
  patientData: ClinicalInvestigation_PatientDataSchema,
  residenceData: ClinicalInvestigation_ResidenceDataSchema,
  epidemiologicalHistory: ClinicalInvestigation_EpidemiologicalHistorySchema,
  clinicalData: ClinicalInvestigation_ClinicalDataSchema,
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


export default function ClinicalInvestigationForm() {
  const [currentSection, setCurrentSection] = useState(0);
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
      clinicalData: {}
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


  const onSubmit = (data: FormValues) => {
    console.log('Form data submitted:', data);
    toast({
      title: 'Ficha de Investigación Guardada',
      description: 'Los datos han sido guardados exitosamente (simulado).',
    });
  };

  const totalSections = 5;
  const sectionTitles = ["Datos Generales", "Datos del Paciente", "Residencia Actual", "Antecedentes Epidemiológicos", "Datos Clínicos"];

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
                description="Dícta o ingresa manualmente los datos clínicos del paciente."
                onProcessAudio={handleProcessClinicalData}
              >
                <div className="space-y-6 pt-4">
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
    </FormProvider>
  );
}
