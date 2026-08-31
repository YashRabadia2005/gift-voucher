'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HardHat, Briefcase } from 'lucide-react';
import { YardLabourRoster } from '@/components/hrms/YardLabourRoster';
import { OfficeStaffWorkspace } from '@/components/hrms/OfficeStaffWorkspace';

export default function HRMSPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Hybrid Attendance & Workforce</h1>
        <p className="text-zinc-500">Manage piece-rate yard labor payouts and professional staff workspaces.</p>
      </div>

      <Tabs defaultValue="yard" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
          <TabsTrigger value="yard"><HardHat className="mr-2 h-4 w-4" /> Yard Supervisor App</TabsTrigger>
          <TabsTrigger value="office"><Briefcase className="mr-2 h-4 w-4" /> Office Workspace</TabsTrigger>
        </TabsList>

        <TabsContent value="yard" className="mt-0">
          <YardLabourRoster />
        </TabsContent>

        <TabsContent value="office" className="mt-0">
          <OfficeStaffWorkspace />
        </TabsContent>
      </Tabs>
    </div>
  );
}
