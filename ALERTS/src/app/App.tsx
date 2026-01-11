// Define simple icon components since lucide-react may not be installed
const Bell = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

const LayoutDashboard = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <rect x="3" y="3" width="7" height="9" rx="1" strokeWidth={2} />
    <rect x="14" y="3" width="7" height="5" rx="1" strokeWidth={2} />
    <rect x="14" y="12" width="7" height="9" rx="1" strokeWidth={2} />
    <rect x="3" y="16" width="7" height="5" rx="1" strokeWidth={2} />
  </svg>
);

const Users = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const AlertTriangle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

const BookOpen = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const Phone = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const MessageCircle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const Ambulance = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
  </svg>
);

const X = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="24" height="24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// Simple Button component
const Button = ({ 
  children, 
  variant = 'default', 
  size = 'default',
  className = '',
  ...props 
}: { 
  children: React.ReactNode; 
  variant?: 'default' | 'outline' | 'ghost'; 
  size?: 'default' | 'sm';
  className?: string;
  [key: string]: unknown;
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none disabled:opacity-50';
  const variants = {
    default: 'bg-blue-600 text-white hover:bg-blue-700',
    outline: 'border border-gray-300 bg-white hover:bg-gray-50 text-gray-700',
    ghost: 'hover:bg-gray-100 text-gray-600'
  };
  const sizes = {
    default: 'h-10 px-4 py-2 text-sm',
    sm: 'h-9 px-3 text-sm'
  };
  
  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// Simple Badge component
const Badge = ({ 
  children, 
  variant = 'default',
  className = '' 
}: { 
  children: React.ReactNode; 
  variant?: 'default' | 'outline';
  className?: string;
}) => {
  const baseStyles = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold';
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    outline: 'border'
  };
  
  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

interface Patient {
  id: number;
  name: string;
  condition: string;
  confidence: number;
  diagnosed: string;
  escalateTime: string;
  riskLevel: 'high' | 'medium' | 'low';
  location: string;
  avatar: string;
}

const patients: Patient[] = [
  {
    id: 1,
    name: 'Rohan Patel',
    condition: 'Dengue Fever',
    confidence: 92,
    diagnosed: '3 hours ago',
    escalateTime: 'in 15 min',
    riskLevel: 'high',
    location: 'Village A, Sector 3',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop'
  },
  {
    id: 2,
    name: 'Priya Sharma',
    condition: 'Severe Pneumonia',
    confidence: 88,
    diagnosed: '1 hour ago',
    escalateTime: 'in 30 min',
    riskLevel: 'high',
    location: 'Village A, Sector 3',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop'
  },
  {
    id: 3,
    name: 'Amit Singh',
    condition: 'Malaria with Complications',
    confidence: 75,
    diagnosed: '6 hours ago',
    escalateTime: '',
    riskLevel: 'medium',
    location: 'Village B, Ward 7',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop'
  },
  {
    id: 4,
    name: 'Neha Gupta',
    condition: 'Typhoid Fever',
    confidence: 60,
    diagnosed: '12 hours ago',
    escalateTime: '',
    riskLevel: 'low',
    location: 'Village A, Sector 3',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop'
  }
];

export default function App() {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-40 bg-white border-r border-gray-200 shrink-0">
        <nav className="py-6">
          <button className="w-full flex items-center gap-3 px-6 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors">
            <LayoutDashboard className="w-4 h-4" />
            <span className="text-sm">Dashboard</span>
          </button>
          <button className="w-full flex items-center gap-3 px-6 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors">
            <Users className="w-4 h-4" />
            <span className="text-sm">Patients</span>
          </button>
          <button className="w-full flex items-center gap-3 px-6 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">Alerts</span>
          </button>
          <button className="w-full flex items-center gap-3 px-6 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors">
            <BookOpen className="w-4 h-4" />
            <span className="text-sm">Knowledge Base</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-emerald-500 rounded flex items-center justify-center">
              <div className="w-3.5 h-3.5 border-2 border-white rounded-full" />
            </div>
            <h1 className="text-[28px] leading-none" style={{ fontFamily: 'Chakra Petch, sans-serif', fontWeight: 700, color: '#2563EB' }}>
              VISTAAR
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <img 
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop" 
              alt="User"
              className="w-8 h-8 rounded-full object-cover"
            />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">Alerts</h2>
              <div className="flex gap-3">
                <Button variant="outline" className="text-sm">
                  <Bell className="w-4 h-4 mr-2" />
                  Acknowledge All Alerts
                </Button>
                <Button variant="outline" className="text-sm">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Mass Notification
                </Button>
              </div>
            </div>

            {/* Alert Cards */}
            <div className="space-y-4">
              {patients.map((patient) => (
                <div key={patient.id} className="bg-white rounded-lg border-l-4 border-l-red-500 shadow-sm border border-gray-200">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex gap-4">
                        <img 
                          src={patient.avatar} 
                          alt={patient.name}
                          className="w-11 h-11 rounded-full object-cover shrink-0"
                        />
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">{patient.name}</h3>
                          <p className="text-sm text-gray-600 mt-0.5">{patient.condition}</p>
                        </div>
                      </div>
                      <Badge 
                        variant="outline" 
                        className={`
                          ${patient.riskLevel === 'high' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                          ${patient.riskLevel === 'medium' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                          ${patient.riskLevel === 'low' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                        `}
                      >
                        {patient.riskLevel === 'high' ? 'High Risk' : patient.riskLevel === 'medium' ? 'Medium Risk' : 'Low Risk'}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-8 mb-3 text-sm">
                      <div>
                        <span className="text-gray-600">Confidence: </span>
                        <span className="font-semibold text-gray-900">{patient.confidence}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Diagnosed: </span>
                        <span className="text-gray-900">{patient.diagnosed}</span>
                      </div>
                    </div>

                    {patient.escalateTime && (
                      <div className="mb-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-700 rounded-md text-sm">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="font-medium">Escalate: {patient.escalateTime}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2.5 mb-3">
                      <Button variant="outline" size="sm" className="text-sm h-9">
                        <Phone className="w-4 h-4 mr-2" />
                        Call Patient Now
                      </Button>
                      <Button variant="outline" size="sm" className="text-sm h-9">
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Send Urgent WhatsApp
                      </Button>
                      <Button variant="outline" size="sm" className="text-sm h-9">
                        <Ambulance className="w-4 h-4 mr-2" />
                        Dispatch Health Worker
                      </Button>
                    </div>

                    <div className="flex gap-3 pt-3 border-t border-gray-100">
                      <Button variant="ghost" size="sm" className="text-sm text-gray-600 h-9 px-3">
                        <X className="w-4 h-4 mr-2" />
                        Dismiss Alert
                      </Button>
                      <Button variant="ghost" size="sm" className="text-sm text-gray-600 h-9 px-3">
                        <Ambulance className="w-4 h-4 mr-2" />
                        Escalate to Hospital
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>© 2026 Rural Health Connect</div>
            <div>© 2026 Rural Health Connect. All rights reserved.</div>
          </div>
        </footer>
      </div>
    </div>
  );
}