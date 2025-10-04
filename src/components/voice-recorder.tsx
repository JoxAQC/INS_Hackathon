'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { recordDengueCase } from '@/ai/flows/voice-based-case-entry';
import { analyzeTranscriptionForSeverity } from '@/ai/flows/ai-driven-severity-alert';
import type { DengueCase } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Check if SpeechRecognition is available
const SpeechRecognition =
  (typeof window !== 'undefined' && window.SpeechRecognition) ||
  (typeof window !== 'undefined' && window.webkitSpeechRecognition);

interface VoiceRecorderProps {
  onNewCase: (newCase: DengueCase) => void;
}

export default function VoiceRecorder({ onNewCase }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const { toast } = useToast();

  const handleStartRecording = async () => {
    if (isRecording) return;
    setError(null);
    setTranscription('');

    if (!SpeechRecognition) {
      setError('El reconocimiento de voz no es compatible con este navegador.');
      return;
    }

    // Set recognition language to Spanish
    if (recognitionRef.current) {
        recognitionRef.current.lang = 'es-ES';
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('La API de dispositivos multimedia no es compatible con este navegador.');
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);

      // MediaRecorder for AI processing
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = handleProcessAudio;
      mediaRecorderRef.current.start();

      // SpeechRecognition for live transcription
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'es-ES';
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event) => {
        let interim = '';
        let final = '';
        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        setTranscription(final + interim);
      };
      recognitionRef.current.start();

    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      setError('Acceso al micrófono denegado. Por favor, permite el acceso en la configuración de tu navegador.');
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (!isRecording) return;
    
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
    setIsProcessing(true);
  };
  
  const handleProcessAudio = useCallback(async () => {
    if (audioChunksRef.current.length === 0) {
      setIsProcessing(false);
      setError('No se grabó audio.');
      return;
    }

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      
      try {
        const recordOutput = await recordDengueCase({ audioDataUri: base64Audio });
        const finalTranscription = recordOutput.transcription;
        setTranscription(finalTranscription);
        
        if (finalTranscription.trim().length === 0) {
          setIsProcessing(false);
          setError("No se pudo entender el audio. Por favor, inténtalo de nuevo.");
          return;
        }

        const analysisOutput = await analyzeTranscriptionForSeverity({ transcription: finalTranscription });

        const newCase: DengueCase = {
          id: new Date().toISOString(),
          patientName: 'Desconocido',
          dni: 'N/A',
          date: new Date().toISOString(),
          symptoms: analysisOutput.alertMessage,
          severity: analysisOutput.isSevere ? 'Grave' : 'No Grave',
          transcription: finalTranscription,
          age: 0,
        };

        onNewCase(newCase);

        toast({
          variant: analysisOutput.isSevere ? 'destructive' : 'default',
          title: analysisOutput.isSevere ? '¡Alerta de Caso Grave!' : 'Caso Registrado',
          description: analysisOutput.alertMessage,
          duration: analysisOutput.isSevere ? 9000 : 5000,
        });

      } catch (e) {
        console.error('Error de procesamiento de IA:', e);
        setError('Ocurrió un error durante el procesamiento de la IA.');
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo procesar el audio. Por favor, inténtalo de nuevo.',
        });
      } finally {
        setIsProcessing(false);
      }
    };
  }, [onNewCase, toast]);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Registro de Nuevo Caso de Dengue</CardTitle>
        <CardDescription>Presiona el micrófono para comenzar a grabar los detalles del paciente.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <Button
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          disabled={isProcessing}
          size="icon"
          className={`h-24 w-24 rounded-full transition-all duration-300 ${
            isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-primary hover:bg-primary/90'
          }`}
        >
          {isRecording ? <MicOff size={48} /> : <Mic size={48} />}
        </Button>

        {isProcessing && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Procesando...</span>
          </div>
        )}

        <div className="w-full space-y-2">
          <label htmlFor="transcription" className="font-medium">Transcripción</label>
          <Textarea
            id="transcription"
            placeholder={isRecording ? 'Escuchando...' : 'Esperando entrada de voz...'}
            value={transcription}
            readOnly
            className="h-40 text-base"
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
    </Card>
  );
}
