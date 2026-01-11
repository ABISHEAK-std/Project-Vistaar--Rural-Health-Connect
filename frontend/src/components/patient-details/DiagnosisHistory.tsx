import { MessageCircle, Link2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import * as PatientAPI from '../../api/patients';

export function DiagnosisHistory({ patientId }: { patientId?: any }) {
  const [activeTab, setActiveTab] = useState('diagnosis');
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'diagnosis', label: 'Diagnosis History' },
    { id: 'treatment', label: 'Treatment Plans' },
    { id: 'whatsapp', label: 'WhatsApp History' },
    { id: 'blockchain', label: 'Blockchain Records' },
  ];

  useEffect(() => {
    if (patientId) {
      setLoading(true);
      PatientAPI.getPatientDiagnoses(patientId)
        .then(data => {
          setHistory(data || []);
        })
        .catch(() => {
          // Fallback mock data
          setHistory([
            {
              date: '2024-07-20 10:30 AM',
              title: 'Common Cold',
              confidence: '92%',
              risk: 'Low Risk',
              riskColor: 'green',
              description: 'Mild cough and congestion. Advised rest and fluids.',
              sentWhatsApp: true,
              recordedBlockchain: true,
            }
          ]);
        })
        .finally(() => setLoading(false));
    }
  }, [patientId]);

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 text-sm font-medium transition-colors relative ${activeTab === tab.id
                  ? 'text-gray-900'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {activeTab === 'diagnosis' && (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Diagnosis History</h3>

            {loading ? <p>Loading...</p> : (
              <div className="space-y-6">
                {history.map((diagnosis: any, index: number) => (
                  <div key={index} className="relative pl-8">
                    {/* Timeline dot */}
                    <div className={`absolute left-0 top-1 w-3 h-3 rounded-full ${diagnosis.riskColor === 'green' ? 'bg-green-500' :
                        diagnosis.riskColor === 'yellow' ? 'bg-yellow-500' :
                          'bg-red-500'
                      }`} />

                    {/* Timeline line */}
                    {index < history.length - 1 && (
                      <div className="absolute left-1.5 top-4 w-0.5 h-[calc(100%+1.5rem)] bg-gray-200" />
                    )}

                    <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">{diagnosis.date}</p>
                          <h4 className="text-lg font-semibold text-gray-900">{diagnosis.title}</h4>
                        </div>
                        <div className="flex gap-2">
                          <span className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md text-xs font-medium">
                            Confidence: {diagnosis.confidence}
                          </span>
                          <span className={`px-3 py-1 rounded-md text-xs font-medium ${diagnosis.riskColor === 'green' ? 'bg-green-100 text-green-700' :
                              diagnosis.riskColor === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                            }`}>
                            {diagnosis.risk}
                          </span>
                        </div>
                      </div>

                      <p className="text-gray-700 text-sm mb-3">{diagnosis.description}</p>

                      <div className="flex gap-4 text-xs text-gray-500">
                        {diagnosis.sentWhatsApp && (
                          <div className="flex items-center gap-1">
                            <MessageCircle className="w-3.5 h-3.5 text-green-600" />
                            <span>Sent via WhatsApp</span>
                          </div>
                        )}
                        {diagnosis.recordedBlockchain && (
                          <div className="flex items-center gap-1">
                            <Link2 className="w-3.5 h-3.5 text-blue-600" />
                            <span>Recorded on Blockchain</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab !== 'diagnosis' && (
          <div className="text-center py-12 text-gray-500">
            {tabs.find(t => t.id === activeTab)?.label} content will appear here...
          </div>
        )}
      </div>
    </div>
  );
}
