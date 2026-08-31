'use client';

import { useState, useEffect } from 'react';
import { useHrmsStore, ShiftStatus } from '@/store/hrmsStore';
import { useProductionStore } from '@/store/productionStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle2, UserCheck, Receipt, Download } from 'lucide-react';

export function YardLabourRoster() {
  const { employees, markYardAttendance, yardAttendances } = useHrmsStore();
  const { batches } = useProductionStore();
  
  const yardWorkers = employees.filter(e => e.workforceType === 'YARD_LABOUR' && e.isActive);
  const activeBatches = batches.filter(b => b.status === 'In Progress');
  
  // Local state for the daily roster before committing
  const [roster, setRoster] = useState<{
    [empId: string]: {
      status: ShiftStatus;
      mtHandled: number;
      cashAdvance: number;
      batchId?: string;
    }
  }>(
    Object.fromEntries(yardWorkers.map(w => [w.id, { status: 'ABSENT', mtHandled: 0, cashAdvance: 0 }]))
  );

  const today = new Date().toISOString().split('T')[0];

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleMarkAllPresent = () => {
    const updated = { ...roster };
    yardWorkers.forEach(w => {
      updated[w.id] = { ...updated[w.id], status: 'FULL_DAY' };
    });
    setRoster(updated);
  };

  const handleUpdate = (empId: string, field: string, value: any) => {
    setRoster(prev => ({
      ...prev,
      [empId]: { ...prev[empId], [field]: value }
    }));
  };

  const getStatusMultiplier = (status: ShiftStatus) => {
    switch (status) {
      case 'FULL_DAY': return 1.0;
      case 'HALF_DAY': return 0.5;
      case 'OVERTIME': return 1.5;
      case 'ABSENT': default: return 0.0;
    }
  };

  const calculateEarnings = (empId: string) => {
    const emp = yardWorkers.find(w => w.id === empId);
    if (!emp) return 0;
    const rec = roster[empId];
    
    let baseEarnings = 0;
    if (emp.wageModel === 'DAILY_WAGE') {
      baseEarnings = getStatusMultiplier(rec.status) * emp.baseRate;
    }
    
    const pieceRateEarnings = rec.mtHandled * (emp.wageModel === 'PIECE_RATE_MT' ? emp.baseRate : 0);
    return Math.max(0, baseEarnings + pieceRateEarnings - rec.cashAdvance);
  };

  const handleFinalize = () => {
    // Only commit those marked present or with earnings
    yardWorkers.forEach(emp => {
      const rec = roster[emp.id];
      if (rec.status !== 'ABSENT' || rec.mtHandled > 0 || rec.cashAdvance > 0) {
        markYardAttendance({
          date: today,
          employeeId: emp.id,
          status: rec.status,
          tonnageHandledMT: rec.mtHandled,
          cashAdvanceDeduction: rec.cashAdvance,
          sortingBatchId: rec.batchId,
          computedEarnings: calculateEarnings(emp.id)
        });
      }
    });
    // In a real app, show a toast here.
  };

  // Check if today's attendance already marked (simple check)
  const isAlreadyMarked = yardAttendances.some(a => a.date === today);

  const totalPayoutToday = yardWorkers.reduce((sum, emp) => sum + calculateEarnings(emp.id), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Daily Yard Roster</h2>
          <p className="text-zinc-500">Date: {new Date().toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleMarkAllPresent} disabled={isAlreadyMarked}>
            <UserCheck className="mr-2 h-4 w-4" /> Mark All Full-Day
          </Button>
          
          <Dialog>
            <DialogTrigger>
              <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium h-9 px-4 text-white bg-emerald-600 hover:bg-emerald-700 shadow">
                <Receipt className="mr-2 h-4 w-4" /> Generate Settlement
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Daily Cash Disbursement Voucher</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="rounded-md border p-4 bg-zinc-50 font-mono text-sm space-y-2">
                  <div className="text-center font-bold text-lg border-b pb-2 mb-2">SCRAPPULSE ERP</div>
                  <div>Date: {new Date().toLocaleDateString()}</div>
                  <div className="flex justify-between border-b pb-1">
                    <span>Worker</span>
                    <span>Payout</span>
                  </div>
                  {yardWorkers.map(emp => {
                    const pay = calculateEarnings(emp.id);
                    if (pay === 0) return null;
                    return (
                      <div key={emp.id} className="flex justify-between">
                        <span>{emp.name} ({emp.code})</span>
                        <span>₹{pay.toLocaleString()}</span>
                      </div>
                    )
                  })}
                  <div className="flex justify-between border-t pt-2 mt-2 font-bold text-base">
                    <span>TOTAL DISBURSEMENT</span>
                    <span>₹{totalPayoutToday.toLocaleString()}</span>
                  </div>
                </div>
                <Button className="w-full" onClick={handleFinalize} disabled={isAlreadyMarked}>
                  <CheckCircle2 className="mr-2 h-4 w-4" /> 
                  {isAlreadyMarked ? 'Already Finalized Today' : 'Confirm & Lock Roster'}
                </Button>
                <Button variant="outline" className="w-full"><Download className="mr-2 h-4 w-4" /> Download PDF</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50">
                  <TableHead className="w-[200px]">Worker</TableHead>
                  <TableHead className="w-[150px]">Attendance</TableHead>
                  <TableHead className="w-[120px]">MT Handled</TableHead>
                  <TableHead className="w-[200px]">Link Batch (Cost Alloc)</TableHead>
                  <TableHead className="w-[120px]">Advance (₹)</TableHead>
                  <TableHead className="text-right">Net Payout</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {yardWorkers.map(emp => {
                  const rec = roster[emp.id];
                  const earnings = calculateEarnings(emp.id);
                  
                  return (
                    <TableRow key={emp.id}>
                      <TableCell>
                        <div className="font-bold">{emp.name}</div>
                        <div className="text-xs text-zinc-500">{emp.role} • {emp.wageModel === 'PIECE_RATE_MT' ? `₹${emp.baseRate}/MT` : `₹${emp.baseRate}/Day`}</div>
                      </TableCell>
                      <TableCell>
                        <Select value={rec.status} onValueChange={(val) => handleUpdate(emp.id, 'status', val as ShiftStatus)}>
                          <SelectTrigger className={`h-8 text-xs ${rec.status === 'ABSENT' ? 'text-red-500' : 'text-emerald-700'}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="FULL_DAY">Full Day (1.0)</SelectItem>
                            <SelectItem value="HALF_DAY">Half Day (0.5)</SelectItem>
                            <SelectItem value="OVERTIME">Overtime (1.5)</SelectItem>
                            <SelectItem value="ABSENT">Absent</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          className="h-8 font-mono text-xs" 
                          value={rec.mtHandled || ''} 
                          onChange={(e) => handleUpdate(emp.id, 'mtHandled', Number(e.target.value))}
                          placeholder="0.0"
                          disabled={emp.wageModel !== 'PIECE_RATE_MT' && rec.status === 'ABSENT'}
                        />
                      </TableCell>
                      <TableCell>
                        <Select value={rec.batchId || 'none'} onValueChange={(val) => handleUpdate(emp.id, 'batchId', val === 'none' ? undefined : val)}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder="No Batch" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">-- Not Tagged --</SelectItem>
                            {activeBatches.map(b => (
                              <SelectItem key={b.id} value={b.id}>#{b.id} ({b.inputMaterial})</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          className="h-8 font-mono text-xs text-red-600" 
                          value={rec.cashAdvance || ''} 
                          onChange={(e) => handleUpdate(emp.id, 'cashAdvance', Number(e.target.value))}
                          placeholder="0"
                        />
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-lg">
                        ₹{earnings.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {isAlreadyMarked && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 text-amber-700 rounded text-sm">
          <strong>Note:</strong> Attendance for today has already been finalized and locked. You can view the records in the Reports module.
        </div>
      )}
    </div>
  );
}
