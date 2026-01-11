import { LayoutGrid, Users, Bell, BookOpen, FileText, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  activeItem?: string;
}

export function Sidebar({ activeItem }: SidebarProps) {
  const menuItems = [
    { icon: LayoutGrid, label: 'Dashboard', href: '/' },
    { icon: FileText, label: 'Patient Intake', href: '/intake' },
    { icon: Users, label: 'Patients', href: '/patients' },
    { icon: Bell, label: 'Alerts', href: '/alerts' },
    { icon: BookOpen, label: 'Knowledge Base', href: '/knowledge' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  return (
    <aside className="w-40 bg-[#F9F9FB] border-r border-[#E5E5E8] h-screen fixed left-0 top-0 z-10">
      <div className="py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.label}
              to={item.href}
              className={({ isActive }) => `flex items-center gap-3 px-6 py-3 transition-colors ${isActive
                ? 'bg-white border-l-2 border-[#030213] text-[#030213]'
                : 'text-[#717182] hover:bg-white/50'
                }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm text-nowrap">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}
