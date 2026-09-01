'use client';

import { useState, useEffect } from 'react';
import { useCrmStore } from '@/store/crmStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, CheckCircle2, XCircle } from 'lucide-react';

export default function CRMPage() {
  const [mounted, setMounted] = useState(false);
  const { vendors, contracts } = useCrmStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">CRM & Vendor Management</h1>
        <p className="text-zinc-500">Manage supplier KYC, buyer directories, and index pricing contracts.</p>
      </div>

      <Tabs defaultValue="vendors" className="w-full">
        <TabsList>
          <TabsTrigger value="vendors">Vendor Directory</TabsTrigger>
          <TabsTrigger value="contracts">Contracts & Rate Matrix</TabsTrigger>
        </TabsList>
        
        <TabsContent value="vendors" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>All Vendors</CardTitle>
              <Dialog>
                <DialogTrigger>
                  <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium h-8 px-3 text-primary-foreground bg-primary shadow hover:bg-primary/90"><Plus className="mr-2 h-4 w-4" /> Add Vendor</div>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Vendor</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="md:text-right">Vendor Name</Label>
                      <Input id="name" placeholder="Enter vendor name" className="md:col-span-3" />
                    </div>
                    {/* Simplified form for demo */}
                    <Button>Save Vendor</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>GST</TableHead>
                    <TableHead className="text-center">KYC</TableHead>
                    <TableHead className="text-center">RCM</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendors.map((vendor) => (
                    <TableRow key={vendor.id}>
                      <TableCell className="font-medium">{vendor.id.toUpperCase()}</TableCell>
                      <TableCell>
                        <div className="font-medium">{vendor.name}</div>
                        <div className="text-xs text-zinc-500">{vendor.contactPerson} - {vendor.phone}</div>
                      </TableCell>
                      <TableCell><Badge variant="secondary">{vendor.type}</Badge></TableCell>
                      <TableCell>{vendor.gstNumber}</TableCell>
                      <TableCell className="text-center">
                        {vendor.kycVerified ? <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-500" /> : <XCircle className="mx-auto h-4 w-4 text-red-500" />}
                      </TableCell>
                      <TableCell className="text-center">
                        {vendor.rcmEligible ? <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Eligible</Badge> : <Badge variant="outline">N/A</Badge>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="contracts" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Rate Matrix</CardTitle>
              <Button size="sm" variant="outline"><Plus className="mr-2 h-4 w-4" /> New Contract</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contract ID</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Material</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Rate/Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contracts.map((contract) => {
                    const vendor = vendors.find(v => v.id === contract.vendorId);
                    return (
                      <TableRow key={contract.id}>
                        <TableCell className="font-medium">{contract.id.toUpperCase()}</TableCell>
                        <TableCell>{vendor?.name || 'Unknown'}</TableCell>
                        <TableCell>{contract.material}</TableCell>
                        <TableCell>
                          <Badge variant={contract.type === 'Spot' ? 'default' : 'secondary'}>{contract.type}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {contract.type === 'Spot' 
                            ? `₹${contract.baseRate}/kg` 
                            : `LME ${contract.indexMargin! > 0 ? '+' : ''}${contract.indexMargin}%`}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
