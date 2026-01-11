import { LayoutDashboard, Users, Bell, Book } from 'lucide-react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: false },
  { icon: Users, label: 'Patients', active: false },
  { icon: Bell, label: 'Alerts', active: false },
  { icon: Book, label: 'Knowledge Base', active: false },
];

export function Sidebar() {
  return (
    <div className="w-44 bg-[#F8F9FA] border-r border-[#E5E7EB] h-screen flex flex-col py-6">
      <div className="flex-1">
        {menuItems.map((item) => (
          <button
            key={item.label}
            className={`w-full px-6 py-3 flex items-center gap-3 text-sm transition-colors ${
              item.active
                ? 'bg-white text-[#1F1F1F]'
                : 'text-[#6B7280] hover:bg-white/50'
            }`}
          >
            <item.icon className="w-[18px] h-[18px]" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      
      <div className="px-6 text-[11px] text-[#9CA3AF]">
        © 2028 Rural Health Connect
      </div>
    </div>
  );
}
