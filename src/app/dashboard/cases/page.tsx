'use client';

import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { MOCK_CASES } from '@/lib/data';
import type { DengueCase, CaseSeverity } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Calendar, Stethoscope, FlaskConical, AlertTriangle, Search } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function CasesPage() {
  const [cases, setCases] = useState<DengueCase[]>(MOCK_CASES);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<CaseSeverity | 'all'>('all');
  const [selectedCase, setSelectedCase] = useState<DengueCase | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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
          c.dni.toLowerCase().includes(search) ||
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

  const getBadgeVariant = (severity: DengueCase['severity']) => {
    switch (severity) {
      case 'Severe': return 'destructive';
      case 'Non-severe': return 'secondary';
      case 'Pending': return 'outline';
      default: return 'default';
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Case History</h1>
        <p className="text-muted-foreground">Review, manage, and update Dengue case records.</p>
      </header>
      
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Search by name, DNI, or keywords..."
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
            <SelectValue placeholder="Filter by severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="Severe">Severe</SelectItem>
            <SelectItem value="Non-severe">Non-severe</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ScrollArea className="flex-1 -mx-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4">
            {filteredCases.map((dcase) => (
            <Card key={dcase.id} className="flex flex-col">
                <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{dcase.patientName === "Unknown" ? `Case #${dcase.id.slice(0,4)}` : dcase.patientName}</CardTitle>
                    <Badge variant={getBadgeVariant(dcase.severity)}>{dcase.severity}</Badge>
                </div>
                <CardDescription>DNI: {dcase.dni} | Age: {dcase.age}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">{dcase.transcription}</p>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">{format(new Date(dcase.date), "PPP")}</p>
                    <Button variant="outline" size="sm" onClick={() => openDialog(dcase)}>View Details</Button>
                </CardFooter>
            </Card>
            ))}
        </div>
        {filteredCases.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
              <p>No cases found matching your criteria.</p>
          </div>
        )}
      </ScrollArea>
      
      {selectedCase && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Case Details: {selectedCase.patientName}</DialogTitle>
              <DialogDescription>Review and update case information. Click save when you're done.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="patient-name" className="text-right">Patient Name</Label>
                <Input id="patient-name" value={selectedCase.patientName} onChange={(e) => setSelectedCase({...selectedCase, patientName: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="dni" className="text-right">DNI</Label>
                <Input id="dni" value={selectedCase.dni} onChange={(e) => setSelectedCase({...selectedCase, dni: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="transcription" className="text-right">Transcription</Label>
                <Textarea id="transcription" value={selectedCase.transcription} readOnly className="col-span-3 h-24" />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="netlab-result" className="text-right">NETLAB Result</Label>
                <Input id="netlab-result" value={selectedCase.netlabResult || ''} onChange={(e) => setSelectedCase({...selectedCase, netlabResult: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="severity" className="text-right">Severity</Label>
                <Select
                    value={selectedCase.severity}
                    onValueChange={(value) => setSelectedCase({...selectedCase, severity: value as CaseSeverity})}
                >
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Severe">Severe</SelectItem>
                        <SelectItem value="Non-severe">Non-severe</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                    </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" onClick={handleUpdateCase} className="bg-blue-500 hover:bg-blue-600 text-white">Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
