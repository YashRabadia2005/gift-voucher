'use client';

import { useState, useEffect } from 'react';
import { useSalesStore } from '@/store/salesStore';
import { useCrmStore } from '@/store/crmStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Truck, FileText, Send } from 'lucide-react';

export default function SalesPage() {
  const [mounted, setMounted] = useState(false);
  const { orders, updateDispatch } = useSalesStore();
  const { vendors } = useCrmStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Sales & Dispatch</h1>
        <p className="text-zinc-500">Manage dispatch orders, back-to-back drop-shipping, and E-Way bills.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sales Orders & Dispatch Queue</CardTitle>
            <CardDescription>Track fulfillment against contracted sales orders.</CardDescription>
          </div>
          <Button><Truck className="mr-2 h-4 w-4" /> New Dispatch</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Material</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Ordered (MT)</TableHead>
                <TableHead className="text-right">Dispatched (MT)</TableHead>
                <TableHead className="text-right">Rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const buyer = vendors.find(v => v.id === order.buyerId);
                const supplier = vendors.find(v => v.id === order.linkedSupplierId);
                const progress = (order.dispatchedWeightMT / order.orderedWeightMT) * 100;
                
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.id.toUpperCase()}</TableCell>
                    <TableCell>
                      <div className="font-medium">{buyer?.name || 'Unknown'}</div>
                      {order.isDropShip && (
                        <div className="text-xs text-blue-600 flex items-center mt-1">
                          Drop-ship from: {supplier?.name}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{order.material}</TableCell>
                    <TableCell>
                      {order.isDropShip ? (
                        <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50">Back-to-Back</Badge>
                      ) : (
                        <Badge variant="outline">Yard Dispatch</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono">{order.orderedWeightMT}</TableCell>
                    <TableCell className="text-right">
                      <div className="font-mono">{order.dispatchedWeightMT}</div>
                      <div className="w-full bg-zinc-200 rounded-full h-1.5 mt-1">
                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">₹{order.ratePerMT.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === 'Fulfilled' ? 'default' : 'secondary'}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" title="Generate E-Way Bill" disabled={order.dispatchedWeightMT === 0}>
                          <FileText className="h-4 w-4 text-zinc-500" />
                        </Button>
                        <Button variant="outline" size="sm" disabled={order.status === 'Fulfilled'} onClick={() => updateDispatch(order.id, 15)}>
                          <Send className="mr-2 h-3 w-3" /> Load
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
