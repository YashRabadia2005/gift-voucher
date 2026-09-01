'use client';

import { useState, useEffect } from 'react';
import { useYardStore } from '@/store/yardStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RefreshCcw, Box, Scale } from 'lucide-react';

export default function YardPage() {
  const [mounted, setMounted] = useState(false);
  const { bins, auditShrinkage } = useYardStore();
  
  // Audit Form State
  const [auditBinId, setAuditBinId] = useState('');
  const [actualWeight, setActualWeight] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleAudit = () => {
    if (auditBinId && actualWeight) {
      auditShrinkage(auditBinId, Number(actualWeight));
      setAuditBinId('');
      setActualWeight('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Yard Inventory & Bins</h1>
        <p className="text-zinc-500">Live dual-unit tracking, stock visualizer, and physical shrinkage audit.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {bins.map(bin => {
          const fillPercentage = Math.min(100, Math.round((bin.primaryWeightKg / bin.capacityKg) * 100));
          
          return (
            <Card key={bin.id} className="overflow-hidden border-t-4 border-t-zinc-900">
              <CardHeader className="bg-zinc-50 pb-4">
                <CardTitle className="flex justify-between items-center">
                  <span>{bin.name}</span>
                  <Badge variant="outline">{fillPercentage}% Full</Badge>
                </CardTitle>
                <CardDescription className="font-semibold text-zinc-900">{bin.material}</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                
                {/* Visualizer */}
                <div className="relative h-32 bg-zinc-100 rounded-md overflow-hidden border border-zinc-200">
                  <div 
                    className="absolute bottom-0 w-full bg-zinc-800 transition-all duration-1000 ease-in-out" 
                    style={{ height: `${fillPercentage}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none mix-blend-difference text-white">
                    <span className="font-bold text-2xl drop-shadow-md">{fillPercentage}%</span>
                  </div>
                </div>

                {/* Data */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500 uppercase font-semibold">Primary (Weight)</p>
                    <div className="flex items-center gap-2 font-mono text-lg font-medium">
                      <Scale className="h-4 w-4 text-zinc-400" />
                      {(bin.primaryWeightKg / 1000).toFixed(2)} MT
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500 uppercase font-semibold">Secondary (Count)</p>
                    <div className="flex items-center gap-2 font-mono text-lg font-medium">
                      <Box className="h-4 w-4 text-zinc-400" />
                      {bin.secondaryCount} {bin.secondaryUnit}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t flex justify-end">
                  <Dialog>
                    <DialogTrigger>
                      <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-8 px-3" onClick={() => setAuditBinId(bin.id)}>
                        <RefreshCcw className="mr-2 h-3 w-3" /> Audit Stock
                      </div>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Physical Stock Audit: {bin.name}</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
                          <Label className="md:text-right">System Kg</Label>
                          <div className="md:col-span-3 font-mono font-bold text-lg">{bin.primaryWeightKg.toLocaleString()}</div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
                          <Label htmlFor="actual" className="md:text-right">Actual Kg</Label>
                          <Input 
                            id="actual" 
                            className="md:col-span-3" 
                            type="number"
                            placeholder="Enter physical weight"
                            value={actualWeight}
                            onChange={e => setActualWeight(e.target.value)}
                          />
                        </div>
                        <div className="text-xs text-zinc-500 col-span-4 mt-2">
                          * Entering a new weight will calculate and log the shrinkage/gain variance automatically.
                        </div>
                        <Button className="mt-4" onClick={handleAudit} disabled={!actualWeight}>Confirm Audit & Adjust</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// Inline badge since it might not be imported if I forgot
import { Badge } from '@/components/ui/badge';
