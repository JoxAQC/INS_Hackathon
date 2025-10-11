'use client';

import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { MOCK_CASES } from '@/lib/data';
import type { DengueCase, CaseSeverity, MedicalRecord } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Calendar, Stethoscope, FlaskConical, AlertTriangle, Search, FileText } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import Chatbot from '@/components/chatbot';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';


export default function CasesPage() {
  const [cases, setCases] = useState<DengueCase[]>(MOCK_CASES);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<CaseSeverity | 'all'>('all');
  const [selectedCase, setSelectedCase] = useState<DengueCase | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const pageImage = PlaceHolderImages.find(img => img.id === 'cases-banner');

  const filteredCases = useMemo(() => {
    return cases
      .filter((c) => {
        if (filterSeverity === 'all') return true;
        return c.severity === filterSeverity;
      })
      .filter((c) => {
        const search = searchTerm.toLowerCase();
        return (
          c.patientName.toLowerCase().includes(search) ||
          (c.dni && c.dni.toLowerCase().includes(search)) ||
          c.transcription.toLowerCase().includes(search)
        );
      });
  }, [cases, searchTerm, filterSeverity]);

  const openDialog = (dcase: DengueCase) => {
    setSelectedCase(dcase);
    setIsDialogOpen(true);
  };

  const handleUpdateCase = () => {
    if (!selectedCase) return;
    setCases(cases.map(c => c.id === selectedCase.id ? selectedCase : c));
    setIsDialogOpen(false);
    setSelectedCase(null);
  }
  
  const handleMedicalRecordChange = (field: keyof MedicalRecord, value: string) => {
    if (selectedCase && selectedCase.medicalRecord) {
      const updatedRecord = { ...selectedCase.medicalRecord, [field]: value };
      const updatedCase = { ...selectedCase, medicalRecord: updatedRecord };
      setSelectedCase(updatedCase);
    }
  };


  const getBadgeVariant = (severity: DengueCase['severity']) => {
    switch (severity) {
      case 'Grave': return 'destructive';
      case 'No Grave': return 'secondary';
      case 'Pendiente': return 'outline';
      default: return 'default';
    }
  };
  
  const getSeverityIcon = (severity: DengueCase['severity']) => {
    switch (severity) {
      case 'Grave': return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case 'No Grave': return <Stethoscope className="h-5 w-5 text-green-500" />;
      case 'Pendiente': return <FlaskConical className="h-5 w-5 text-muted-foreground" />;
      default: return null;
    }
  }


  return (
    <div className="flex flex-col h-full relative py-8 space-y-8">
      {pageImage && (
        <Card className="relative overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-500 text-white shadow-lg h-48">
          <Image 
              src={pageImage.imageUrl} 
              alt={pageImage.description}
              layout="fill"
              objectFit="cover"
              className="opacity-20"
              data-ai-hint={pageImage.imageHint}
          />
          <div className="relative p-8 md:p-12">
              <h1 className="text-4xl font-bold tracking-tight">Historial de Casos</h1>
              <p className="mt-4 text-lg max-w-3xl">
                Revisa, gestiona y actualiza los registros de casos de Dengue.
              </p>
          </div>
        </Card>
      )}
      
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Buscar por nombre, DNI, o palabras clave..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
            />
        </div>
        <Select
          value={filterSeverity}
          onValueChange={(value) => setFilterSeverity(value as CaseSeverity | 'all')}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filtrar por severidad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las Severidades</SelectItem>
            <SelectItem value="Grave">Grave</SelectItem>
            <SelectItem value="No Grave">No Grave</SelectItem>
            <SelectItem value="Pendiente">Pendiente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ScrollArea className="flex-1 -mx-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4">
            {filteredCases.map((dcase) => (
            <Card key={dcase.id} className={`flex flex-col border-l-4 ${dcase.severity === 'Grave' ? 'border-destructive' : 'border-transparent'} hover:shadow-md transition-shadow`}>
                <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-5 w-5 text-muted-foreground" /> 
                      {dcase.patientName === "Desconocido" ? `Caso #${dcase.id.slice(0,4)}` : dcase.patientName}
                    </CardTitle>
                    {getSeverityIcon(dcase.severity)}
                </div>
                <CardDescription>DNI: {dcase.dni} | Edad: {dcase.age}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-2">
                  <p className="text-sm text-muted-foreground line-clamp-3">{dcase.transcription}</p>
                  <Badge variant={getBadgeVariant(dcase.severity)}>{dcase.severity}</Badge>
                </CardContent>
                <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
                    <div className='flex items-center gap-1'>
                      <Calendar className="h-4 w-4" />
                      <span>{format(new Date(dcase.date), "PPP", { locale: es })}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => openDialog(dcase)}>Ver Detalles</Button>
                </CardFooter>
            </Card>
            ))}
        </div>
        {filteredCases.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-2" />
              <p>No se encontraron casos que coincidan con tus criterios.</p>
          </div>
        )}
      </ScrollArea>
      
      {selectedCase && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>Detalles del Caso: {selectedCase.patientName}</DialogTitle>
              <DialogDescription>Revisa y actualiza la información del caso. Haz clic en guardar cuando hayas terminado.</DialogDescription>
            </DialogHeader>
            <ScrollArea className='max-h-[70vh]'>
              <div className="grid gap-6 py-4 px-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Ficha Médica</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {selectedCase.medicalRecord && Object.entries(selectedCase.medicalRecord).map(([key, value]) => (
                      <div className="space-y-1.5" key={key}>
                        <Label htmlFor={key} className="text-xs font-medium capitalize text-muted-foreground">{key.replace(/_/g, ' ')}</Label>
                        <Input
                          id={key}
                          value={value || ''}
                          onChange={(e) => handleMedicalRecordChange(key as keyof MedicalRecord, e.target.value)}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                     <CardTitle>Información Adicional</CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                     <div className="space-y-1.5">
                      <Label htmlFor="transcription">Transcripción Completa</Label>
                      <Textarea id="transcription" value={selectedCase.transcription} readOnly className="h-32 bg-gray-50" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <div className="space-y-1.5">
                        <Label htmlFor="severity">Severidad</Label>
                        <Select
                            value={selectedCase.severity}
                            onValueChange={(value) => setSelectedCase({...selectedCase, severity: value as CaseSeverity})}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar severidad" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Grave">Grave</SelectItem>
                                <SelectItem value="No Grave">No Grave</SelectItem>
                                <SelectItem value="Pendiente">Pendiente</SelectItem>
                            </SelectContent>
                        </Select>
                      </div>
                       <div className="space-y-1.5">
                        <Label htmlFor="netlab-result">Resultado NETLAB</Label>
                        <Input id="netlab-result" value={selectedCase.netlabResult || ''} onChange={(e) => setSelectedCase({...selectedCase, netlabResult: e.target.value})} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button type="button" onClick={handleUpdateCase} className="bg-blue-600 hover:bg-blue-700 text-white">Guardar cambios</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      <Chatbot />
    </div>
  );
}
