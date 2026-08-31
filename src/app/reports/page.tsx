'use client';

import { useState, useEffect } from 'react';
import { useProductionStore } from '@/store/productionStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { IndianRupee, Landmark } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false);
  const { batches } = useProductionStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Financial & Tax Reports</h1>
        <p className="text-zinc-500">Lot-wise profitability (P&L) and GST Tax Ledger (RCM/TCS).</p>
      </div>

      <Tabs defaultValue="pnl" className="w-full">
        <TabsList>
          <TabsTrigger value="pnl"><IndianRupee className="mr-2 h-4 w-4" /> Lot-wise P&L</TabsTrigger>
          <TabsTrigger value="tax"><Landmark className="mr-2 h-4 w-4" /> Tax Ledger</TabsTrigger>
        </TabsList>

        <TabsContent value="pnl" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profit & Loss per Production Batch</CardTitle>
              <CardDescription>Net profit calculated after purchase cost, labor, transport, and processing yield.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch ID</TableHead>
                    <TableHead>Input Material</TableHead>
                    <TableHead className="text-right">Material Cost (₹)</TableHead>
                    <TableHead className="text-right">Labor & Overhead (₹)</TableHead>
                    <TableHead className="text-right">Est. Output Value (₹)</TableHead>
                    <TableHead className="text-right">Net Margin (₹)</TableHead>
                    <TableHead className="text-center">Margin %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.filter(b => b.status === 'Completed').map(batch => {
                    const materialCost = batch.inputWeightKg * batch.inputCostRate;
                    const totalCost = materialCost + batch.totalLaborCost;
                    const estOutputValue = batch.outputs.reduce((sum, o) => sum + o.allocatedCost, 0);
                    const netMargin = estOutputValue - totalCost;
                    const marginPercent = ((netMargin / totalCost) * 100).toFixed(1);

                    return (
                      <TableRow key={batch.id}>
                        <TableCell className="font-medium text-xs">#{batch.id.toUpperCase()}</TableCell>
                        <TableCell>{batch.inputMaterial}</TableCell>
                        <TableCell className="text-right font-mono text-zinc-600">₹{materialCost.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono text-zinc-600">₹{batch.totalLaborCost.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono font-medium text-zinc-900">₹{estOutputValue.toLocaleString()}</TableCell>
                        <TableCell className={`text-right font-mono font-bold ${netMargin >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {netMargin >= 0 ? '+' : ''}₹{netMargin.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={netMargin >= 0 ? 'default' : 'destructive'} className={netMargin >= 0 ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100' : ''}>
                            {marginPercent}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>GST & Tax Liability Summary</CardTitle>
              <CardDescription>RCM (Reverse Charge Mechanism) and TCS compliance tracker for Scrap Metal.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-6 bg-amber-50/50">
                  <h3 className="text-lg font-bold text-amber-900 mb-2">Total RCM Liability</h3>
                  <p className="text-sm text-amber-700 mb-4">Payable on purchases from unregistered dealers (URD).</p>
                  <div className="text-3xl font-bold text-amber-600 font-mono">₹45,200.00</div>
                  <div className="text-xs text-amber-800 mt-2 font-medium">CGST: ₹22,600 | SGST: ₹22,600</div>
                </div>
                
                <div className="border rounded-lg p-6 bg-blue-50/50">
                  <h3 className="text-lg font-bold text-blue-900 mb-2">TCS (Tax Collected at Source)</h3>
                  <p className="text-sm text-blue-700 mb-4">TCS @ 1% collected on scrap sales exceeding limit.</p>
                  <div className="text-3xl font-bold text-blue-600 font-mono">₹12,450.00</div>
                  <div className="text-xs text-blue-800 mt-2 font-medium">To be deposited by 7th of next month</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
