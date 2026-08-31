'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWeighbridgeStore } from '@/store/weighbridgeStore';
import { useYardStore } from '@/store/yardStore';
import { useSalesStore } from '@/store/salesStore';
import { Activity, ArrowDownToLine, ArrowUpFromLine, Scale, TrendingUp } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const tickets = useWeighbridgeStore(state => state.tickets);
  const bins = useYardStore(state => state.bins);
  const orders = useSalesStore(state => state.orders);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Hydration fix

  const today = new Date().toISOString().split('T')[0];
  
  // Calculations
  const todaysInward = tickets
    .filter(t => t.timestamp.startsWith(today))
    .reduce((sum, t) => sum + (t.netWeight || 0), 0);
    
  const dispatchedVolume = orders.reduce((sum, o) => sum + o.dispatchedWeightMT, 0) * 1000; // MT to Kg
  
  const totalYardKg = bins.reduce((sum, b) => sum + b.primaryWeightKg, 0);
  // Mock value calculation: Avg ₹40/kg
  const yardValue = totalYardKg * 40;

  const mockChartData = [
    { name: 'Mon', inward: 12000, dispatch: 10000 },
    { name: 'Tue', inward: 15000, dispatch: 13000 },
    { name: 'Wed', inward: 8000, dispatch: 14000 },
    { name: 'Thu', inward: 22000, dispatch: 19000 },
    { name: 'Fri', inward: todaysInward || 10000, dispatch: 5000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Executive Dashboard</h1>
        <p className="text-zinc-500">Real-time ScrapPulse ERP overview.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Inward</CardTitle>
            <ArrowDownToLine className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(todaysInward / 1000).toFixed(2)} MT</div>
            <p className="text-xs text-zinc-500">+12% from yesterday</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dispatched (MTD)</CardTitle>
            <ArrowUpFromLine className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(dispatchedVolume / 1000).toFixed(2)} MT</div>
            <p className="text-xs text-zinc-500">4 active orders pending</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yard Stock Value</CardTitle>
            <BoxIcon className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(yardValue / 100000).toFixed(2)} L</div>
            <p className="text-xs text-zinc-500">Across {bins.length} bays</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing Yield</CardTitle>
            <TrendingUp className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-zinc-500">Avg recovery this week</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Inward vs Dispatch Vol (Kg)</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockChartData}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip />
                  <Bar dataKey="inward" fill="#10b981" radius={[4, 4, 0, 0]} name="Inward" />
                  <Bar dataKey="dispatch" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Dispatch" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {tickets.slice(0, 4).map(t => (
                <div key={t.id} className="flex items-center">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">Ticket #{t.id.toUpperCase()}</p>
                    <p className="text-sm text-zinc-500">
                      {t.materialGrade} - {t.netWeight} Kg
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-sm">
                    {t.status}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BoxIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}
