import { Users, Bell, BookOpen, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function QuickActions() {
  const navigate = useNavigate();
  const actions = [
    { icon: Users, label: 'View All Patients', action: () => navigate('/patients') },
    { icon: Bell, label: 'View Alerts', action: () => navigate('/alerts') },
    { icon: BookOpen, label: 'Knowledge Base', action: () => navigate('/knowledge') },
    { icon: Download, label: 'Export Recent Data', action: () => alert('Exporting data...') },
  ];

  return (
    <div className="bg-white border border-[#E5E5E8] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E5E5E8]">
        <h3 className="text-sm text-[#030213]">Quick Actions</h3>
      </div>

      <div className="p-2">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={action.action}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[#F9F9FB] rounded-md transition-colors text-left"
            >
              <Icon className="w-4 h-4 text-[#717182]" />
              <span className="text-sm text-[#030213]">{action.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

