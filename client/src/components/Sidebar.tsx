import { Link, useLocation } from "wouter";
import { LayoutDashboard, List, Upload, Settings, Package2 } from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/items", label: "All Items", icon: List },
    { href: "/upload", label: "Import CSV", icon: Upload },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r border-border hidden md:flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25">
          <Package2 className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="font-display font-bold text-xl tracking-tight leading-none text-foreground">
            ShelfLife
          </h1>
          <span className="text-xs font-medium text-muted-foreground mt-1">Expiry Tracker</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          
          return (
            <Link key={link.href} href={link.href}>
              <div className={`nav-item cursor-pointer ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                {link.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 m-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/10">
        <p className="text-xs font-semibold text-primary mb-1">Pro Tip</p>
        <p className="text-xs text-muted-foreground">Upload CSV files for bulk item tracking.</p>
      </div>
    </div>
  );
}
