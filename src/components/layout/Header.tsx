import { Bell, Search, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4 py-2 shadow-sm">
      <div className="flex items-center flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-zinc-500" />
          <Input 
            type="search" 
            placeholder="Search tickets, vendors, batches..." 
            className="pl-9 h-9 w-full bg-zinc-50 border-zinc-200 text-sm focus-visible:ring-zinc-400"
          />
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" className="h-9 w-9 text-zinc-500 hover:text-zinc-900">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600">
            <User className="h-5 w-5" />
          </div>
          <div className="text-sm">
            <p className="font-medium text-zinc-900 leading-none">Admin</p>
            <p className="text-xs text-zinc-500 mt-1">Super User</p>
          </div>
        </div>
      </div>
    </header>
  );
}
