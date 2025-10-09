'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, AlertTriangle, Loader2, Save, Send, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { recordDengueCase } from '@/ai/flows/voice-based-case-entry';
import type { DengueCase, MedicalRecord } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const SpeechRecognition =
  (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));

interface VoiceRecorderProps {
  onNewCase: (newCase: DengueCase) => void;
}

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

export default function VoiceRecorder({ onNewCase }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [medicalRecord, setMedicalRecord] = useState<MedicalRecord | null>(null);
  const [hasRecorded, setHasRecorded] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const { toast } = useToast();

  const handleStartRecording = async () => {
    if (isRecording) return;
    setError(null);
    setTranscription('');
    setMedicalRecord(null);
    setHasRecorded(false);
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

      // Setup MediaRecorder for audio capture
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        setHasRecorded(true);
      };
      mediaRecorderRef.current.start();

      // Setup SpeechRecognition for real-time transcription
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'es-ES';
      recognitionRef.current.interimResults = true;
      recognitionRef.current.continuous = true;

      recognitionRef.current.onresult = (event) => {
        let interim_transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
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

      recognitionRef.current.start();

    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      setError('Acceso al micrófono denegado. Por favor, permite el acceso en la configuración de tu navegador.');
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (!isRecording || !mediaRecorderRef.current) return;
    
    if (mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    setIsRecording(false);
  };
  
  const handleProcessAudio = useCallback(async () => {
    if (audioChunksRef.current.length === 0) {
       // If there's transcription but no audio, use the transcription.
      if (transcription) {
        toast({
          variant: "destructive",
          title: "Advertencia de Audio",
          description: "No se encontró el archivo de audio. Procesando solo con la transcripción de texto. Los resultados pueden ser menos precisos."
        })
      } else {
        setError('No se grabó audio ni se transcribió texto.');
        return;
      }
    }
    
    setIsProcessing(true);
    setMedicalRecord(null);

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
           setIsProcessing(false);
           return;
        }

        setMedicalRecord(recordOutput.medicalRecord);
        // Use the more accurate transcription from the server if available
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
  }, [toast, transcription]);

  const handleSaveRecord = () => {
    if (!medicalRecord) return;

    const newCase: DengueCase = {
      id: medicalRecord.id_caso || new Date().toISOString(),
      patientName: medicalRecord.nombres_apellidos || 'Desconocido',
      dni: medicalRecord.documento_identidad || 'N/A',
      date: new Date().toISOString(),
      symptoms: 'Ver transcripción',
      severity: 'Pendiente', // Or derive from diagnosis
      transcription: transcription,
      age: 0, 
      medicalRecord: medicalRecord
    };

    onNewCase(newCase);
    setMedicalRecord(null);
    setTranscription('');
    setHasRecorded(false);
    finalTranscriptRef.current = '';

    toast({
      title: 'Caso Guardado',
      description: `El caso para ${newCase.patientName} ha sido guardado exitosamente.`,
    });
  };
  
  const handleMedicalRecordChange = (field: keyof MedicalRecord, value: string) => {
    if (medicalRecord) {
      setMedicalRecord({ ...medicalRecord, [field]: value });
    }
  };
  
  // Cleanup on unmount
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
    <div className="space-y-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Ficha de Notificación Rápida</CardTitle>
          <CardDescription>Presiona el micrófono para registrar un nuevo caso de Dengue usando tu voz.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <Button
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            disabled={isProcessing}
            size="icon"
            className={`h-24 w-24 rounded-full transition-all duration-300 ${
              isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isRecording ? <MicOff size={48} /> : <Mic size={48} />}
          </Button>

          <div className="w-full space-y-2">
            <Label htmlFor="transcription">Transcripción en Tiempo Real</Label>
            <Textarea
              id="transcription"
              placeholder={isRecording ? 'Escuchando...' : 'La transcripción aparecerá aquí.'}
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              readOnly={isRecording}
              className="h-28 text-base bg-gray-50"
            />
          </div>

          {error && (
            <Alert variant="destructive" className="w-full">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        {hasRecorded && !isProcessing && !medicalRecord && (
          <CardFooter>
            <Button onClick={handleProcessAudio} className="w-full" disabled={isProcessing}>
              {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Procesar con IA y Llenar Ficha
            </Button>
          </CardFooter>
        )}
      </Card>
      
      {isProcessing && (
         <Card>
            <CardContent className="pt-6 flex flex-col items-center justify-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
              <p className="mt-4 text-muted-foreground">La IA está procesando la información...</p>
            </CardContent>
         </Card>
      )}

      {medicalRecord && (
        <Card>
          <CardHeader>
            <CardTitle>Ficha de Notificación Editable</CardTitle>
            <CardDescription>Verifica y edita la información extraída por la IA antes de guardar.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {medicalRecordFields.map(({key, label, tooltip}) => (
              <div className="space-y-1.5" key={key}>
                <div className="flex items-center gap-2">
                    <Label htmlFor={key} className="text-xs font-medium capitalize text-muted-foreground">{label}</Label>
                    {renderTooltip(tooltip)}
                </div>
                <Input
                  id={key}
                  value={medicalRecord[key] || ''}
                  onChange={(e) => handleMedicalRecordChange(key, e.target.value)}
                />
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button onClick={handleSaveRecord} className="w-full bg-blue-600 hover:bg-blue-700">
              <Save className="mr-2 h-4 w-4" />
              Guardar Ficha de Notificación
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}