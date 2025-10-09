'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, AlertTriangle, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

const SpeechRecognition =
  (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));

interface InvestigationSectionProps {
  title: string;
  description: string;
  onProcessAudio: (transcription: string) => Promise<void>;
  children: React.ReactNode;
}

export default function InvestigationSection({ title, description, onProcessAudio, children }: InvestigationSectionProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const { toast } = useToast();

  const handleStartRecording = () => {
    if (isRecording) return;
    setError(null);
    setTranscription('');
    finalTranscriptRef.current = '';

    if (!SpeechRecognition) {
      setError('El reconocimiento de voz no es compatible con este navegador.');
      return;
    }

    setIsRecording(true);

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
  };

  const handleStopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleProcessAudio = useCallback(async () => {
    if (!transcription) {
      setError('No hay transcripción para procesar.');
      return;
    }

    setIsProcessing(true);
    try {
      await onProcessAudio(transcription);
    } catch (e) {
      console.error('Error processing audio:', e);
    } finally {
      setIsProcessing(false);
    }
  }, [transcription, onProcessAudio]);
  
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      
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
            <Label htmlFor={`transcription-${title}`}>Transcripción</Label>
            <Textarea
              id={`transcription-${title}`}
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

          {transcription && !isProcessing && (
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


      <div className="space-y-2">
         <h4 className="text-md font-medium">Llenado Manual</h4>
         {children}
      </div>
    </div>
  );
}
