'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { MOCK_CASES } from '@/lib/data';
import type { DengueCase } from '@/lib/types';
import VoiceRecorder from '@/components/voice-recorder';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function DashboardPage() {
  const [cases, setCases] = useState<DengueCase[]>(MOCK_CASES);

  const handleNewCase = (newCase: DengueCase) => {
    setCases((prevCases) => [newCase, ...prevCases]);
  };

  const getBadgeVariant = (severity: DengueCase['severity']) => {
    switch (severity) {
      case 'Grave':
        return 'destructive';
      case 'No Grave':
        return 'secondary';
      case 'Pendiente':
        return 'outline';
      default:
        return 'default';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-2">
        <VoiceRecorder onNewCase={handleNewCase} />
      </div>
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Casos Recientes</CardTitle>
            <CardDescription>Una lista de los casos registrados más recientemente.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[450px]">
              <div className="space-y-4">
                {cases.slice(0, 5).map((dcase) => (
                  <div key={dcase.id} className="p-3 rounded-lg border bg-card flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold">{dcase.patientName === "Desconocido" ? `Caso #${dcase.id.slice(0,4)}` : dcase.patientName}</h4>
                      <p className="text-sm text-muted-foreground truncate max-w-xs">{dcase.transcription}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(dcase.date), { addSuffix: true, locale: es })}
                      </p>
                    </div>
                    <Badge variant={getBadgeVariant(dcase.severity)} className="ml-2 whitespace-nowrap">
                      {dcase.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
