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
  ClinicalInvestigation_PatientDataSchema, type ClinicalInvestigation_PatientData
} from '@/lib/types';
import { processGeneralData } from '@/ai/flows/process-general-data';
import { processPatientData } from '@/ai/flows/process-patient-data';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import InvestigationSection from './investigation-section';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

const formSchema = z.object({
  generalData: ClinicalInvestigation_GeneralDataSchema,
  patientData: ClinicalInvestigation_PatientDataSchema,
});

type FormValues = z.infer<typeof formSchema>;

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


  const onSubmit = (data: FormValues) => {
    console.log('Form data submitted:', data);
    toast({
      title: 'Ficha de Investigación Guardada',
      description: 'Los datos han sido guardados exitosamente (simulado).',
    });
  };

  const totalSections = 2;
  const sectionTitles = ["Datos Generales", "Datos del Paciente"];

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
