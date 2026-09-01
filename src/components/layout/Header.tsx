'use client';

import { Bell, Search, User, Menu } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { navigation } from './Sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4 py-2 shadow-sm">
      <div className="flex items-center gap-2 flex-1 max-w-md">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 bg-zinc-950 p-0 text-zinc-300 border-r-zinc-800">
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
          </SheetContent>
        </Sheet>
        <div className="relative w-full hidden sm:block">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-zinc-500" />
          <Input 
            type="search" 
            placeholder="Search tickets, vendors, batches..." 
            className="pl-9 h-9 w-full bg-zinc-50 border-zinc-200 text-sm focus-visible:ring-zinc-400"
          />
        </div>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
        <Button variant="ghost" size="icon" className="h-9 w-9 text-zinc-500 hover:text-zinc-900">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600">
            <User className="h-5 w-5" />
          </div>
          <div className="text-sm hidden sm:block">
            <p className="font-medium text-zinc-900 leading-none">Admin</p>
            <p className="text-xs text-zinc-500 mt-1">Super User</p>
          </div>
        </div>
      </div>
    </header>
  );
}
