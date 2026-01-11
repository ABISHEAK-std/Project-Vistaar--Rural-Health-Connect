import { Bell, User } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { PatientProfile } from './components/PatientProfile';
import { DiagnosisHistory } from './components/DiagnosisHistory';

export default function App() {
  return (
    <div className="flex h-screen bg-[#FAFAFA]">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#10B981] rounded-lg flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-blue-550" style={{ fontFamily: "'Chakra Petch', sans-serif", color: '#3B82F6' }}>
              VISTAAR
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <button className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </button>
          </div>
        </header>
        
        {/* Content Area */}
        <main className="flex-1 overflow-auto px-8 py-6">
          <PatientProfile />
          <DiagnosisHistory />
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 px-8 py-4 text-center">
          <p className="text-sm text-gray-500">© 2026 Rural Health Connect. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
