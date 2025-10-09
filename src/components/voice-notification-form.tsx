'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mic, MicOff, AlertTriangle, Loader2, Save, Send, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { recordDengueCase } from '@/ai/flows/voice-based-case-entry';
import type { DengueCase, MedicalRecord } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Separator } from './ui/separator';

const SpeechRecognition =
  (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));

interface VoiceNotificationFormProps {
  onNewCase: (newCase: DengueCase) => void;
}

const formSchema = z.object({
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

type FormValues = z.infer<typeof formSchema>;

const medicalRecordFields: { key: keyof MedicalRecord, label: string, tooltip: string }[] = [
    { key: 'id_caso', label: 'ID del Caso', tooltip: 'Identificador único para el caso, generado temporalmente.' },
    { key: 'nombres_apellidos', label: 'Nombres y Apellidos', tooltip: 'Nombre completo del paciente.' },
    { key: 'documento_identidad', label: 'Documento de Identidad', tooltip: 'DNI, pasaporte u otro documento de identidad.' },
    { key: 'provincia_residencia', label: 'Provincia de Residencia', tooltip: 'Provincia donde reside el paciente.' },
    { key: 'distrito_residencia', label: 'Distrito de Residencia', tooltip: 'Distrito donde reside el paciente.' },
    { key: 'direccion_residencia', label: 'Dirección de Residencia', tooltip: 'Dirección completa del paciente.' },
    { key: 'diagnostico_cie10', label: 'Diagnóstico CIE-10', tooltip: 'Código de diagnóstico según la Clasificación Internacional de Enfermedades.' },
    { key: 'fecha_inicio_sintomas', label: 'Fecha de Inicio de Síntomas', tooltip: 'Fecha en que comenzaron los síntomas (YYYY-MM-DD).' },
    { key: 'fecha_notificacion_clinica', label: 'Fecha de Notificación', tooltip: 'Fecha en que se notificó el caso (YYYY-MM-DD).' },
    { key: 'notificacion_inmediata_prioridad', label: 'Prioridad de Notificación', tooltip: 'Indica si la notificación es de alta prioridad.' },
    { key: 'estado_actual_caso', label: 'Estado Actual del Caso', tooltip: 'Estado actual del caso (ej. preliminar, confirmado).' },
    { key: 'usuario_notificador_id', label: 'ID del Notificador', tooltip: 'Identificador del personal de salud que notifica.' },
];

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

export default function VoiceNotificationForm({ onNewCase }: VoiceNotificationFormProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  const { setValue, getValues } = form;

  const handleStartRecording = async () => {
    if (isRecording) return;
    setError(null);
    setTranscription('');
    finalTranscriptRef.current = '';

    if (!SpeechRecognition) {
      setError('El reconocimiento de voz no es compatible con este navegador.');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('La API de dispositivos multimedia no es compatible con este navegador.');
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.start();

      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'es-ES';
      recognitionRef.current.interimResults = true;
      recognitionRef.current.continuous = true;

      recognitionRef.current.onresult = (event) => {
        let interim_transcript = '';
        finalTranscriptRef.current = '';
        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscriptRef.current += event.results[i][0].transcript;
          } else {
            interim_transcript += event.results[i][0].transcript;
          }
        }
        setTranscription(finalTranscriptRef.current + interim_transcript);
      };
      
      recognitionRef.current.onerror = (event) => {
        console.error('Error en reconocimiento de voz:', event.error);
        setError(`Error en reconocimiento de voz: ${event.error}`);
      };
      
      recognitionRef.current.onend = () => {
          setIsRecording(false);
      }

      recognitionRef.current.start();

    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      setError('Acceso al micrófono denegado. Por favor, permite el acceso en la configuración de tu navegador.');
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleProcessAudio = useCallback(async () => {
    if (audioChunksRef.current.length === 0) {
        if(!transcription) {
            setError('No hay transcripción para procesar.');
            return;
        }
        toast({
          variant: "destructive",
          title: "Advertencia de Audio",
          description: "No se encontró el archivo de audio. Procesando solo con la transcripción de texto. Los resultados pueden ser menos precisos."
        })
    }
    
    setIsProcessing(true);

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      
      try {
        const recordOutput = await recordDengueCase({ audioDataUri: base64Audio });
        
        if (!recordOutput.medicalRecord) {
           setError("La IA no pudo procesar la información en el formato esperado.");
           toast({
              variant: 'destructive',
              title: 'Error de Procesamiento',
              description: 'No se pudo extraer la ficha médica. Inténtalo de nuevo.',
           });
        } else {
            Object.entries(recordOutput.medicalRecord).forEach(([key, value]) => {
                setValue(key as keyof FormValues, value);
            });
            toast({
                title: 'Campos Autocompletados',
                description: 'La IA ha rellenado el formulario. Por favor, verifica la información.',
            });
        }

        if (recordOutput.transcription) {
          setTranscription(recordOutput.transcription);
        }

      } catch (e) {
        console.error('Error de procesamiento de IA:', e);
        setError('Ocurrió un error durante el procesamiento de la IA.');
        toast({
          variant: 'destructive',
          title: 'Error de IA',
          description: 'No se pudo procesar el audio. Por favor, inténtalo de nuevo.',
        });
      } finally {
        setIsProcessing(false);
      }
    };
  }, [toast, transcription, setValue]);

  const onSubmit = (data: FormValues) => {
    const newCase: DengueCase = {
      id: data.id_caso || new Date().toISOString(),
      patientName: data.nombres_apellidos || 'Desconocido',
      dni: data.documento_identidad || 'N/A',
      date: new Date().toISOString(),
      symptoms: 'Ver transcripción',
      severity: 'Pendiente', 
      transcription: transcription,
      age: 0, 
      medicalRecord: data
    };

    onNewCase(newCase);
    form.reset();
    setTranscription('');

    toast({
      title: 'Caso Guardado',
      description: `El caso para ${newCase.patientName} ha sido guardado exitosamente.`,
    });
  };
  
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Ficha de Notificación Rápida</CardTitle>
                <CardDescription>Usa el dictado por voz para rellenar los campos o ingrésalos manualmente.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-col items-center gap-4 p-4 border rounded-lg bg-slate-50/50">
                    <p className="text-sm font-medium">Opción de Dictado por Voz</p>
                    <Button
                        type="button"
                        onClick={isRecording ? handleStopRecording : handleStartRecording}
                        disabled={isProcessing}
                        size="icon"
                        className={`h-16 w-16 rounded-full transition-all duration-300 ${
                        isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-primary'
                        }`}
                    >
                        {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
                    </Button>

                    <div className="w-full space-y-2">
                        <FormLabel htmlFor="transcription">Transcripción</FormLabel>
                        <Textarea
                        id="transcription"
                        placeholder={isRecording ? 'Escuchando...' : 'La transcripción aparecerá aquí.'}
                        value={transcription}
                        onChange={(e) => setTranscription(e.target.value)}
                        readOnly={isRecording}
                        className="h-24 text-base bg-white"
                        />
                    </div>
                    {error && (
                        <Alert variant="destructive" className="w-full">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {transcription && (
                        <Button onClick={handleProcessAudio} className="w-full sm:w-auto" disabled={isProcessing} type="button">
                        {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        Procesar y Llenar Campos
                        </Button>
                    )}

                    {isProcessing && (
                        <div className="flex items-center text-muted-foreground">
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            <span>Procesando con IA...</span>
                        </div>
                    )}
                </div>

                <div className="relative my-6">
                    <Separator />
                    <div className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-card px-2 text-xs text-muted-foreground">O</div>
                </div>

                <div className="space-y-4">
                    <h4 className="text-md font-medium">Llenado Manual</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {medicalRecordFields.map(({key, label, tooltip}) => (
                        <FormField
                            key={key}
                            control={form.control}
                            name={key}
                            render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center gap-2">
                                <FormLabel>{label}</FormLabel>
                                {renderTooltip(tooltip)}
                                </div>
                                <FormControl>
                                <Input {...field} value={field.value ?? ''} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        ))}
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Guardar Ficha
                </Button>
            </CardFooter>
        </Card>
      </form>
    </FormProvider>
  );
}