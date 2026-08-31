'use client';

import { useState, useEffect } from 'react';
import { useProductionStore } from '@/store/productionStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Flame, Play, ArrowRight, Settings2 } from 'lucide-react';

export default function ProductionPage() {
  const [mounted, setMounted] = useState(false);
  const { batches, addBatch } = useProductionStore();

  const [inputMaterial, setInputMaterial] = useState('');
  const [inputWeight, setInputWeight] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleStartBatch = () => {
    if (inputMaterial && inputWeight) {
      addBatch({
        inputMaterial,
        inputWeightKg: Number(inputWeight),
        inputCostRate: 35, // Mock default rate
        totalLaborCost: 0,
        outputs: [],
      });
      setInputMaterial('');
      setInputWeight('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Production & Reverse BOM</h1>
        <p className="text-zinc-500">Sorting, Disassembly, Melting Yields, and Dynamic Cost Allocation.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* New Batch Trigger */}
        <Card className="md:col-span-1 bg-zinc-900 text-zinc-50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg">Start New Batch</CardTitle>
            <CardDescription className="text-zinc-400">Initialize a sorting or melting process.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="material" className="text-zinc-300">Input Material</Label>
              <Input 
                id="material" 
                placeholder="e.g. Mixed Auto Scrap" 
                className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500" 
                value={inputMaterial}
                onChange={e => setInputMaterial(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight" className="text-zinc-300">Input Weight (Kg)</Label>
              <Input 
                id="weight" 
                type="number" 
                placeholder="0" 
                className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 font-mono"
                value={inputWeight}
                onChange={e => setInputWeight(e.target.value)}
              />
            </div>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white border-0" onClick={handleStartBatch} disabled={!inputMaterial || !inputWeight}>
              <Play className="mr-2 h-4 w-4" /> Start Processing
            </Button>
          </CardContent>
        </Card>

        {/* Active/Past Batches */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Reverse BOM / Batch Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {batches.map(batch => {
                const totalOutputWeight = batch.outputs.reduce((sum, o) => sum + o.weightKg, 0);
                const yieldPercent = batch.inputWeightKg > 0 ? ((totalOutputWeight / batch.inputWeightKg) * 100).toFixed(1) : 0;
                
                return (
                  <div key={batch.id} className="border rounded-lg p-4 bg-white shadow-sm">
                    <div className="flex justify-between items-start mb-4 pb-4 border-b">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg">{batch.inputMaterial}</h3>
                          <Badge variant={batch.status === 'Completed' ? 'default' : 'secondary'}>{batch.status}</Badge>
                        </div>
                        <div className="text-sm text-zinc-500 font-mono">Batch #{batch.id.toUpperCase()} • Input: {batch.inputWeightKg.toLocaleString()} Kg</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-emerald-600">Yield: {yieldPercent}%</div>
                        <div className="text-xs text-zinc-400 mt-1">Loss: {batch.inputWeightKg - totalOutputWeight} Kg</div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
                        <ArrowRight className="h-4 w-4 text-zinc-400" /> Multi-Output Allocation
                      </h4>
                      
                      {batch.outputs.length > 0 ? (
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-zinc-50">
                                <TableHead className="h-8 py-1">Output Material</TableHead>
                                <TableHead className="h-8 py-1 text-right">Recovered (Kg)</TableHead>
                                <TableHead className="h-8 py-1 text-right">% of Input</TableHead>
                                <TableHead className="h-8 py-1 text-right">Allocated Cost (₹)</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {batch.outputs.map((out, idx) => (
                                <TableRow key={idx}>
                                  <TableCell className="py-2 font-medium">{out.materialName}</TableCell>
                                  <TableCell className="py-2 text-right font-mono">{out.weightKg.toLocaleString()}</TableCell>
                                  <TableCell className="py-2 text-right">
                                    {((out.weightKg / batch.inputWeightKg) * 100).toFixed(1)}%
                                  </TableCell>
                                  <TableCell className="py-2 text-right text-zinc-600 font-mono">
                                    {out.allocatedCost === 0 ? '-' : `₹${out.allocatedCost.toLocaleString()}`}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-6 bg-zinc-50 border border-dashed rounded-md">
                          <Settings2 className="h-8 w-8 text-zinc-300 mb-2" />
                          <p className="text-sm text-zinc-500">Processing in progress...</p>
                          <Button variant="outline" size="sm" className="mt-4">Define Outputs</Button>
                        </div>
                      )}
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
