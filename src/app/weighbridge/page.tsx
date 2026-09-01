'use client';

import { useState, useEffect } from 'react';
import { useWeighbridgeStore } from '@/store/weighbridgeStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Printer, Save, Scale } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function WeighbridgePage() {
  const [mounted, setMounted] = useState(false);
  const { tickets, addTicket, updateTicket, calculateNetWeight } = useWeighbridgeStore();
  const [liveWeight, setLiveWeight] = useState(0);
  const [isStable, setIsStable] = useState(true);

  // Form State for new ticket
  const [vehicle, setVehicle] = useState('');
  const [transporter, setTransporter] = useState('');
  const [grade, setGrade] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleCaptureGross = () => {
    if (!isStable || liveWeight <= 0) return;
    addTicket({
      vehicleNumber: vehicle,
      transporter,
      driverPhone: 'N/A',
      materialGrade: grade,
      supplierId: 'v1', // mock
      grossWeight: liveWeight,
      tareWeight: null,
      netWeight: null,
      moisturePercent: 0,
      slagCutPercent: 0,
      payableWeight: null,
      status: 'Inward'
    });
    setVehicle(''); setTransporter(''); setGrade('');
  };

  const handleCaptureTare = (ticketId: string) => {
    if (!isStable || liveWeight <= 0) return;
    updateTicket(ticketId, { tareWeight: liveWeight });
    calculateNetWeight(ticketId);
  };

  const simulateScaleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsStable(false);
    setLiveWeight(Number(e.target.value));
    // Auto stabilize after 1s
    setTimeout(() => setIsStable(true), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Gate & Weighbridge Automation</h1>
        <p className="text-zinc-500">Live scale capturing, ticket generation, and yard quality deductions.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Simulator Panel */}
        <div className="md:col-span-4 space-y-6 min-w-0">
          <Card className="border-4 border-zinc-900 overflow-hidden shadow-xl">
            <div className="bg-zinc-900 text-center py-6 px-2 sm:px-4">
              <div className="text-emerald-400 font-mono text-4xl sm:text-5xl tracking-wider sm:tracking-widest tabular-nums truncate">
                {liveWeight.toString().padStart(6, '0')} <span className="text-xl sm:text-2xl text-zinc-500">KG</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-2">
                <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${isStable ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="text-[10px] sm:text-xs text-zinc-400 uppercase tracking-wider font-semibold">
                  {isStable ? 'Scale Stable' : 'Motion'}
                </span>
              </div>
            </div>
            <CardContent className="bg-zinc-100 p-4 pt-6">
              <Label className="text-xs font-semibold uppercase text-zinc-500">Scale Hardware Simulator</Label>
              <input 
                type="range" 
                min="0" max="40000" step="50" 
                className="w-full mt-2"
                value={liveWeight}
                onChange={simulateScaleChange}
              />
              <div className="flex justify-between text-xs text-zinc-500 mt-1">
                <span>0 Kg (Tare)</span>
                <span>40,000 Kg (Loaded)</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>New Inward Ticket</CardTitle>
              <CardDescription>Capture Gross Weight at entry gate.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Vehicle Number</Label>
                <Input placeholder="e.g. MH 12 AB 1234" value={vehicle} onChange={e => setVehicle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Transporter</Label>
                <Input placeholder="Transport Company" value={transporter} onChange={e => setTransporter(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Material Grade</Label>
                <Select value={grade} onValueChange={(val) => setGrade(val || '')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HMS 1">HMS 1</SelectItem>
                    <SelectItem value="HMS 2">HMS 2</SelectItem>
                    <SelectItem value="Mixed Auto Scrap">Mixed Auto Scrap</SelectItem>
                    <SelectItem value="CRC Bales">CRC Bales</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" size="lg" disabled={!isStable || !vehicle || !grade || liveWeight === 0} onClick={handleCaptureGross}>
                <Scale className="mr-2 h-4 w-4" />
                Capture Gross: {liveWeight} Kg
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Ticket Log */}
        <div className="md:col-span-8 min-w-0">
          <Card className="h-full overflow-hidden">
            <CardHeader>
              <CardTitle>Active Tickets & Dispatch Queue</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket ID</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Material</TableHead>
                    <TableHead className="text-right">Gross</TableHead>
                    <TableHead className="text-right">Tare</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.map(ticket => (
                    <TableRow key={ticket.id}>
                      <TableCell className="font-medium text-xs">#{ticket.id.toUpperCase()}</TableCell>
                      <TableCell>{ticket.vehicleNumber}</TableCell>
                      <TableCell>{ticket.materialGrade}</TableCell>
                      <TableCell className="text-right">{ticket.grossWeight} Kg</TableCell>
                      <TableCell className="text-right">
                        {ticket.status === 'Inward' ? (
                           <Button size="sm" variant="outline" onClick={() => handleCaptureTare(ticket.id)} disabled={!isStable || liveWeight === 0 || liveWeight >= ticket.grossWeight}>
                             Capture Tare
                           </Button>
                        ) : `${ticket.tareWeight} Kg`}
                      </TableCell>
                      <TableCell className="text-right font-bold text-emerald-600">
                        {ticket.netWeight ? `${ticket.netWeight} Kg` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={ticket.status === 'Completed' ? 'default' : 'secondary'}>{ticket.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" disabled={ticket.status !== 'Completed'}>
                          <Printer className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
