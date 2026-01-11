import { Eye, Flag, Trash2, ChevronDown } from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  phone: string;
  diagnosis: string;
  riskLevel: 'High' | 'Low' | 'Medium';
  confidence: string;
  lastContact: string;
}

const patients: Patient[] = [
  {
    id: '1',
    name: 'Priya Sharma',
    phone: '+91-987654 3210',
    diagnosis: 'Malaria',
    riskLevel: 'High',
    confidence: '92%',
    lastContact: '2024-07-28',
  },
  {
    id: '2',
    name: 'Rahul Verma',
    phone: '+91-912345 6789',
    diagnosis: 'Dengue Fever',
    riskLevel: 'High',
    confidence: '88%',
    lastContact: '2024-07-27',
  },
  {
    id: '3',
    name: 'Anjali Singh',
    phone: '+91-876543 2109',
    diagnosis: 'Common Cold',
    riskLevel: 'Low',
    confidence: '75%',
    lastContact: '2024-07-29',
  },
  {
    id: '4',
    name: 'Amit Kumar',
    phone: '+91-765432 1098',
    diagnosis: 'Typhoid',
    riskLevel: 'Medium',
    confidence: '85%',
    lastContact: '2024-07-26',
  },
  {
    id: '5',
    name: 'Neha Gupta',
    phone: '+91-654321 0987',
    diagnosis: 'Tuberculosis',
    riskLevel: 'High',
    confidence: '95%',
    lastContact: '2024-07-25',
  },
  {
    id: '6',
    name: 'Suresh Rao',
    phone: '+91-598877 6655',
    diagnosis: 'Fever of Unknown Origin',
    riskLevel: 'Medium',
    confidence: '82%',
    lastContact: '2024-07-28',
  },
  {
    id: '7',
    name: 'Kavita Devi',
    phone: '+91-900011 2233',
    diagnosis: 'Viral Infection',
    riskLevel: 'Low',
    confidence: '68%',
    lastContact: '2024-07-29',
  },
  {
    id: '8',
    name: 'Manish Joshi',
    phone: '+91-812345 6789',
    diagnosis: 'Pneumonia',
    riskLevel: 'High',
    confidence: '90%',
    lastContact: '2024-07-27',
  },
  {
    id: '9',
    name: 'Pooja Das',
    phone: '+91-701922 3344',
    diagnosis: 'Gastritis',
    riskLevel: 'Low',
    confidence: '70%',
    lastContact: '2024-07-26',
  },
  {
    id: '10',
    name: 'Rajesh Sahu',
    phone: '+91-987065 4321',
    diagnosis: 'Dengue Fever',
    riskLevel: 'Medium',
    confidence: '86%',
    lastContact: '2024-07-28',
  },
];

function RiskBadge({ level }: { level: 'High' | 'Low' | 'Medium' }) {
  const styles = {
    High: 'bg-[#FEE2E2] text-[#EF4444] px-3 py-1 rounded-full text-xs',
    Low: 'bg-[#D1FAE5] text-[#10B981] px-3 py-1 rounded-full text-xs',
    Medium: 'bg-[#F3F4F6] text-[#6B7280] px-3 py-1 rounded-full text-xs',
  };

  return <span className={styles[level]}>{level}</span>;
}

export function PatientTable() {
  return (
    <div className="flex-1 bg-[#FAFAFA] overflow-auto">
      <div className="p-6">
        {/* Header Section */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl text-[#1F1F1F]">Patient List</h2>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name, phone, or village..."
                className="w-80 px-4 py-2 border border-[#E5E5E5] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0055FF]/20 focus:border-[#0055FF]"
              />
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            
            <button className="px-4 py-2 border border-[#E5E5E5] rounded-lg text-sm text-[#6B6B6B] hover:bg-gray-50 flex items-center gap-2">
              Risk Level: All
              <ChevronDown className="w-4 h-4" />
            </button>
            
            <button className="px-4 py-2 bg-[#10B981] text-white rounded-lg text-sm hover:bg-[#059669] transition-colors flex items-center gap-2">
              <span className="text-lg leading-none">+</span>
              New Patient
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-[#E5E5E5] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <th className="w-12 px-4 py-3">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">
                  Name
                  <ChevronDown className="inline w-3 h-3 ml-1" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">
                  Phone
                  <ChevronDown className="inline w-3 h-3 ml-1" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">
                  Diagnosis
                  <ChevronDown className="inline w-3 h-3 ml-1" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">
                  Risk Level
                  <ChevronDown className="inline w-3 h-3 ml-1" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">
                  Confidence
                  <ChevronDown className="inline w-3 h-3 ml-1" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">
                  Last Contact
                  <ChevronDown className="inline w-3 h-3 ml-1" />
                </th>
                <th className="px-4 py-3 text-left text-xs text-[#6B6B6B]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id} className="border-b border-[#E5E5E5] hover:bg-[#FAFAFA] transition-colors">
                  <td className="px-4 py-4">
                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                  </td>
                  <td className="px-4 py-4 text-sm text-[#1F1F1F]">{patient.name}</td>
                  <td className="px-4 py-4 text-sm text-[#6B6B6B]">{patient.phone}</td>
                  <td className="px-4 py-4 text-sm text-[#1F1F1F]">{patient.diagnosis}</td>
                  <td className="px-4 py-4">
                    <RiskBadge level={patient.riskLevel} />
                  </td>
                  <td className="px-4 py-4 text-sm text-[#1F1F1F]">{patient.confidence}</td>
                  <td className="px-4 py-4 text-sm text-[#6B6B6B]">{patient.lastContact}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                        <Eye className="w-4 h-4 text-[#6B6B6B]" />
                      </button>
                      <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                        <Flag className="w-4 h-4 text-[#6B6B6B]" />
                      </button>
                      <button className="p-1.5 bg-[#EF4444] hover:bg-[#DC2626] rounded transition-colors">
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button className="px-4 py-2 text-sm text-[#6B6B6B] hover:bg-gray-100 rounded-lg transition-colors">
            Previous
          </button>
          <button className="px-3 py-2 text-sm bg-[#10B981] text-white rounded-lg">
            1
          </button>
          <button className="px-3 py-2 text-sm text-[#6B6B6B] hover:bg-gray-100 rounded-lg transition-colors">
            2
          </button>
          <button className="px-4 py-2 text-sm text-[#6B6B6B] hover:bg-gray-100 rounded-lg transition-colors">
            Next
          </button>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-[#9CA3AF]">
          © 2028 Rural Health Connect. All rights reserved.
        </div>
      </div>
    </div>
  );
}
