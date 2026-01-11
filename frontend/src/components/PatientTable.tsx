interface Patient {
  name: string;
  phone: string;
  diagnosis: string;
  risk?: string;
  risk_level?: string;
}

interface PatientTableProps {
  patients: Patient[];
}

export function PatientTable({ patients }: PatientTableProps) {
  const riskColors: any = {
    Low: 'bg-[#D1FAE5] text-[#065F46]',
    Medium: 'bg-[#FEF3C7] text-[#92400E]',
    High: 'bg-[#FEE2E2] text-[#991B1B]'
  };

  return (
    <div className="bg-white border border-[#E5E5E8] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E5E5E8]">
        <h3 className="text-sm text-[#030213]">Recent 5 Patients</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#F9F9FB]">
            <tr>
              <th className="px-4 py-2 text-left text-xs text-[#717182]">Name</th>
              <th className="px-4 py-2 text-left text-xs text-[#717182]">Phone</th>
              <th className="px-4 py-2 text-left text-xs text-[#717182]">Diagnosis</th>
              <th className="px-4 py-2 text-left text-xs text-[#717182]">Risk</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient: any, index) => {
              const risk = patient.risk || patient.risk_level || patient.latest_risk || 'Low';
              // Normalize risk to Title Case for color mapping
              const riskKey = risk.charAt(0).toUpperCase() + risk.slice(1).toLowerCase();
              const diagnosis = patient.diagnosis || patient.latest_diagnosis;
              return (
                <tr key={index} className="border-t border-[#E5E5E8] hover:bg-[#F9F9FB] transition-colors">
                  <td className="px-4 py-3 text-sm text-[#030213]">{patient.name}</td>
                  <td className="px-4 py-3 text-sm text-[#717182]">{patient.phone}</td>
                  <td className="px-4 py-3 text-sm text-[#030213]">{diagnosis}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${riskColors[riskKey] || riskColors.Low}`}>
                      {riskKey}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t border-[#E5E5E8] text-center">
        <button className="text-sm text-[#030213] hover:underline">
          View All Patients
        </button>
      </div>
    </div>
  );
}
