'use client';

import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { DengueCase } from '@/lib/types';

interface RecentCasesProps {
  cases: DengueCase[];
}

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

export default function RecentCases({ cases }: RecentCasesProps) {
  return (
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
             {cases.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No hay casos recientes para mostrar.</p>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
