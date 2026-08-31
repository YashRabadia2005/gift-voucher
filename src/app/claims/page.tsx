'use client';

import { useState, useEffect } from 'react';
import { useClaimsStore } from '@/store/claimsStore';
import { useCrmStore } from '@/store/crmStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldAlert, FlaskConical, CheckCircle2, XCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ClaimsPage() {
  const [mounted, setMounted] = useState(false);
  const { tests, claims, updateClaimStatus } = useClaimsStore();
  const { vendors } = useCrmStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Quality Control & Claims</h1>
        <p className="text-zinc-500">Mill spectrometer lab results and supplier warranty settlements.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Lab Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FlaskConical className="h-5 w-5" /> Lab Chemistry Results</CardTitle>
            <CardDescription>Spectrometer purity tests from receiving mills.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test ID</TableHead>
                  <TableHead>Ticket</TableHead>
                  <TableHead className="text-right">Fe %</TableHead>
                  <TableHead className="text-right">Carbon %</TableHead>
                  <TableHead className="text-right">Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tests.map(test => (
                  <TableRow key={test.id}>
                    <TableCell className="font-medium text-xs">#{test.id.toUpperCase()}</TableCell>
                    <TableCell className="text-xs">#{test.ticketId.toUpperCase()}</TableCell>
                    <TableCell className="text-right font-mono text-emerald-600 font-medium">{test.fePercent}%</TableCell>
                    <TableCell className="text-right font-mono">{test.carbonPercent}%</TableCell>
                    <TableCell className="text-right">
                      {test.passed ? (
                        <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">Passed</Badge>
                      ) : (
                        <Badge variant="destructive">Failed</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Warranty Claims */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5" /> Warranty & Debit Claims</CardTitle>
            <CardDescription>Settle claims for material rejections or quality failures.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {claims.map(claim => {
                const vendor = vendors.find(v => v.id === claim.vendorId);
                return (
                  <div key={claim.id} className="border rounded-md p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-red-600">{vendor?.name || 'Unknown Vendor'}</h4>
                        <p className="text-sm text-zinc-600">Ticket: #{claim.ticketId.toUpperCase()} • Reason: {claim.reason}</p>
                      </div>
                      <Badge variant={claim.status === 'Pending' ? 'destructive' : 'default'}>{claim.status}</Badge>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                      <div className="space-y-1">
                        <span className="text-xs text-zinc-500 uppercase font-semibold">Debit Amount</span>
                        <div className="font-bold font-mono text-lg">₹{claim.debitAmount.toLocaleString()}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {claim.status === 'Pending' && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => updateClaimStatus(claim.id, 'Renegotiated')}>Renegotiate</Button>
                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => updateClaimStatus(claim.id, 'Settled')}>Settle Debit Note</Button>
                          </>
                        )}
                        {claim.status === 'Settled' && (
                          <div className="flex items-center text-sm font-medium text-emerald-600">
                            <CheckCircle2 className="mr-1 h-4 w-4" /> Settled
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
