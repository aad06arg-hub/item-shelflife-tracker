import { Link, useLocation } from "wouter";
import { LayoutDashboard, List, Upload, Settings } from "lucide-react";

export function MobileNav() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Dash", icon: LayoutDashboard },
    { href: "/items", label: "Items", icon: List },
    { href: "/upload", label: "Import", icon: Upload },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50 pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          
          return (
            <Link key={link.href} href={link.href}>
              <div className={`flex flex-col items-center justify-center w-full h-full space-y-1 cursor-pointer ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
