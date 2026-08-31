'use client';

import { useState, useEffect } from 'react';
import { useHrmsStore } from '@/store/hrmsStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { LogIn, LogOut, Clock, Activity, Coffee, ShieldCheck } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function OfficeStaffWorkspace() {
  const { employees, officeSessions, clockInOffice, clockOutOffice, updateIdleTime } = useHrmsStore();
  const [mounted, setMounted] = useState(false);
  const [activeEmpId, setActiveEmpId] = useState<string>('');
  const [eodNote, setEodNote] = useState('');
  
  const officeStaff = employees.filter(e => e.workforceType === 'OFFICE_STAFF' && e.isActive);
  const currentSession = officeSessions.find(s => s.employeeId === activeEmpId && s.isClockedIn);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Simulate active/idle time accumulation for demo purposes
  useEffect(() => {
    if (!currentSession) return;
    const interval = setInterval(() => {
      // For demo, we just arbitrarily increment active/idle by 1 minute every 10 seconds.
      const isIdle = Math.random() > 0.8; 
      updateIdleTime(
        currentSession.id, 
        currentSession.totalActiveMinutes + (isIdle ? 0 : 1), 
        currentSession.totalIdleMinutes + (isIdle ? 1 : 0)
      );
    }, 10000); // Demo interval
    return () => clearInterval(interval);
  }, [currentSession, updateIdleTime]);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight">Office & Staff Workspace</h2>
        <p className="text-zinc-500">Self-service portal for time tracking and session metrics.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Punch In / Out Panel */}
        <Card className="md:col-span-1 shadow-lg border-2">
          <CardHeader className="bg-zinc-50 pb-4">
            <CardTitle>Session Terminal</CardTitle>
            <CardDescription>Select identity and punch in.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {!currentSession ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Staff Identity</label>
                  <Select value={activeEmpId} onValueChange={(val) => setActiveEmpId(val || '')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Identity..." />
                    </SelectTrigger>
                    <SelectContent>
                      {officeStaff.map(emp => (
                        <SelectItem key={emp.id} value={emp.id}>{emp.name} ({emp.role})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700" 
                  disabled={!activeEmpId}
                  onClick={() => clockInOffice(activeEmpId)}
                >
                  <LogIn className="mr-2 h-5 w-5" /> Web Punch-In
                </Button>
                <div className="flex items-center justify-center text-xs text-zinc-500 gap-2 mt-4">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" /> Network: Office Secure IP
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col items-center p-4 bg-blue-50 border border-blue-100 rounded-lg">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                    <Clock className="h-8 w-8 text-blue-600 animate-pulse" />
                  </div>
                  <h3 className="font-bold text-lg text-blue-900">Session Active</h3>
                  <p className="text-sm text-blue-700">Started at {new Date(currentSession.clockInTime).toLocaleTimeString()}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="border p-3 rounded-md text-center">
                    <p className="text-xs text-zinc-500 font-semibold mb-1">Active Mins</p>
                    <p className="text-xl font-bold font-mono text-emerald-600">{currentSession.totalActiveMinutes}</p>
                  </div>
                  <div className="border p-3 rounded-md text-center bg-zinc-50">
                    <p className="text-xs text-zinc-500 font-semibold mb-1">Idle Mins</p>
                    <p className="text-xl font-bold font-mono text-amber-600">{currentSession.totalIdleMinutes}</p>
                  </div>
                </div>

                <Dialog>
                  <DialogTrigger>
                    <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 w-full h-12 text-lg">
                      <LogOut className="mr-2 h-5 w-5" /> Clock Out
                    </div>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>End of Day Timesheet Lock</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <p className="text-sm text-zinc-600">Please provide a brief summary of tasks accomplished and any blockers for tomorrow.</p>
                      <Textarea 
                        placeholder="1. Reconciled 40 weighbridge tickets... \n2. Processed vendor payments..." 
                        rows={5}
                        value={eodNote}
                        onChange={e => setEodNote(e.target.value)}
                      />
                      <Button className="w-full" onClick={() => {
                        clockOutOffice(currentSession.id, eodNote);
                        setEodNote('');
                        setActiveEmpId(''); // Reset selector
                      }}>
                        Submit Timesheet & Clock Out
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manager Overview */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Manager Overview & Live Transactions</CardTitle>
            <CardDescription>Real-time visibility into staff sessions and ERP interactions.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Member</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Active/Idle (m)</TableHead>
                  <TableHead className="text-right">ERP Transactions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {officeStaff.map(emp => {
                  const session = officeSessions.find(s => s.employeeId === emp.id && s.isClockedIn);
                  
                  return (
                    <TableRow key={emp.id}>
                      <TableCell>
                        <div className="font-medium">{emp.name}</div>
                        <div className="text-xs text-zinc-500">{emp.role}</div>
                      </TableCell>
                      <TableCell>
                        {session ? (
                          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200">
                            <Activity className="mr-1 h-3 w-3 animate-pulse" /> Active
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-zinc-500">Offline</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-center font-mono text-sm">
                        {session ? (
                          <span className="text-zinc-700">{session.totalActiveMinutes} <span className="text-zinc-400">/</span> {session.totalIdleMinutes}</span>
                        ) : '-'}
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {session ? (
                          <div className="space-y-1 text-zinc-600">
                            <div>Tickets: <strong>{session.transactionsCompleted.weighbridgeTickets}</strong></div>
                            <div>Invoices: <strong>{session.transactionsCompleted.invoicesCreated}</strong></div>
                          </div>
                        ) : '-'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
