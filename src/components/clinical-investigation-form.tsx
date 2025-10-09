'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ClinicalInvestigation_GeneralDataSchema, type ClinicalInvestigation_GeneralData, HealthInstitutionEnum } from '@/lib/types';
import { processGeneralData } from '@/ai/flows/process-general-data';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import InvestigationSection from './investigation-section';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

const formSchema = z.object({
  generalData: ClinicalInvestigation_GeneralDataSchema,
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

  const onSubmit = (data: FormValues) => {
    console.log('Form data submitted:', data);
    toast({
      title: 'Ficha de Investigación Guardada',
      description: 'Los datos han sido guardados exitosamente (simulado).',
    });
  };

  const totalSections = 1;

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
            <CardDescription>Paso {currentSection + 1} de {totalSections}: Datos Generales</CardDescription>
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
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button type="submit">Guardar Ficha</Button>
          </CardFooter>
        </Card>
      </form>
    </FormProvider>
  );
}
