'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Scale, 
  Box, 
  Factory, 
  Truck, 
  FileCheck, 
  UserCircle, 
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'CRM & Vendors', href: '/crm', icon: Users },
  { name: 'Weighbridge', href: '/weighbridge', icon: Scale },
  { name: 'Yard Inventory', href: '/yard', icon: Box },
  { name: 'Production', href: '/production', icon: Factory },
  { name: 'Sales & Dispatch', href: '/sales', icon: Truck },
  { name: 'Quality & Claims', href: '/claims', icon: FileCheck },
  { name: 'HRMS & Labor', href: '/hrms', icon: UserCircle },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden md:flex h-full w-64 flex-col border-r bg-zinc-950 text-zinc-300">
      <div className="flex h-14 items-center border-b border-zinc-800 px-4 font-bold text-white">
        <span className="text-xl tracking-tight">ScrapPulse ERP</span>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-2">
          {navigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center rounded-md px-2 py-2 text-sm font-medium',
                  isActive 
                    ? 'bg-zinc-800 text-white' 
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white'
                )}
              >
                <item.icon
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    isActive ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300'
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
