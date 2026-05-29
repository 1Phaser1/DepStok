import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  PackageMinus,
  PackagePlus,
  Snowflake,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { cn, roleLabel } from '@/lib/utils';
import type { UserRole } from '@/types';

type MenuItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
};

const menuItems: MenuItem[] = [
  {
    to: '/dashboard',
    label: 'Kontrol Paneli',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'WAREHOUSE_STAFF', 'MANAGER'],
  },
  {
    to: '/products',
    label: 'Ürünler',
    icon: Boxes,
    roles: ['ADMIN', 'WAREHOUSE_STAFF', 'MANAGER'],
  },
  {
    to: '/stock-in',
    label: 'Stok Girişi',
    icon: PackagePlus,
    roles: ['ADMIN', 'WAREHOUSE_STAFF'],
  },
  {
    to: '/stock-out',
    label: 'Stok Çıkışı',
    icon: PackageMinus,
    roles: ['ADMIN', 'WAREHOUSE_STAFF'],
  },
  {
    to: '/stock-movements',
    label: 'Hareketler',
    icon: ClipboardList,
    roles: ['ADMIN', 'WAREHOUSE_STAFF', 'MANAGER'],
  },
  {
    to: '/suppliers',
    label: 'Tedarikçiler',
    icon: Building2,
    roles: ['ADMIN', 'WAREHOUSE_STAFF'],
  },
  {
    to: '/customers',
    label: 'Müşteriler',
    icon: Users,
    roles: ['ADMIN', 'WAREHOUSE_STAFF'],
  },
  {
    to: '/categories',
    label: 'Kategoriler',
    icon: FolderTree,
    roles: ['ADMIN', 'WAREHOUSE_STAFF'],
  },
  {
    to: '/warehouse-locations',
    label: 'Depo Lokasyonları',
    icon: MapPinned,
    roles: ['ADMIN', 'WAREHOUSE_STAFF'],
  },
  {
    to: '/reports',
    label: 'Raporlar',
    icon: BarChart3,
    roles: ['ADMIN', 'MANAGER'],
  },
  {
    to: '/users',
    label: 'Kullanıcılar',
    icon: UserCog,
    roles: ['ADMIN'],
  },
];

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const visibleItems = menuItems.filter((item) =>
    user ? item.roles.includes(user.role) : false,
  );

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7fafc_0%,#edf5f6_100%)]">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-72 -translate-x-full flex-col border-r bg-white/95 shadow-xl shadow-slate-200/60 backdrop-blur transition-transform lg:translate-x-0',
          open && 'translate-x-0',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Snowflake className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-primary">DepoStok</p>
              <p className="text-xs text-muted-foreground">Klima depo yönetimi</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Menüyü kapat"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                    isActive &&
                      'bg-primary text-primary-foreground shadow-sm hover:bg-primary hover:text-primary-foreground',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t bg-muted/40 p-4">
          <div className="rounded-lg border bg-white p-3 shadow-sm">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            <div className="mt-3">
              <Badge variant="outline">{user ? roleLabel(user.role) : ''}</Badge>
            </div>
          </div>
        </div>
      </aside>

      {open && (
        <button
          aria-label="Menü arka planını kapat"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white/85 px-4 shadow-sm shadow-slate-200/40 backdrop-blur sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Menüyü aç"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="hidden lg:block">
            <p className="text-sm font-semibold">Operasyon Paneli</p>
            <p className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString('tr-TR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Çıkış
          </Button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
