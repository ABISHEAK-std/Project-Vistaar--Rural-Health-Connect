import { useState } from 'react';
import { usePatients } from '../hooks/usePatients';
import * as PatientAPI from '../api/patients';

export function QuickPatientIntake() {
  //   const { addPatient } = usePatients();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', // Added Name field
    phone: '',
    age: '',
    bmi: '',
    symptoms: [] as string[],
  });

  const symptomsList = [
    'Fever',
    'Fatigue',
    'Headache',
    'Chest Pain',
    'Cough',
    'Difficulty Breathing',
    'Vomiting',
    'Weight Loss',
  ];

  const handleSymptomChange = (symptom: string) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) {
      alert("Name and Phone are required!");
      return;
    }

    setLoading(true);
    try {
      // 1. Get AI Diagnosis & Save Patient (Backend handles both)
      const result = await PatientAPI.diagnosePatient({
        name: formData.name,
        phone: formData.phone,
        village: 'Unknown',
        age: parseInt(formData.age),
        bmi: parseFloat(formData.bmi),
        symptoms: formData.symptoms
      });

      // The backend returns { patient, diagnosis_episode, risk_level }
      const diagnosis = {
        diagnosis: result.diagnosis_episode.disease,
        risk_level: result.risk_level
      };

      alert(`Patient Added!\nDiagnosis: ${diagnosis.diagnosis}\nRisk: ${diagnosis.risk_level}`);

      // Reset form
      setFormData({
        name: '',
        phone: '',
        age: '',
        bmi: '',
        symptoms: []
      });

      // Force refresh? The hook typically doesn't auto-refresh the *list* unless we invalidate query. 
      // For now, user will see it on refresh or if hook uses optimistic updates (it doesn't yet).
      window.location.reload(); // Simple refresh to show new data on dashboard

    } catch (e) {
      console.error(e);
      alert('Failed to add patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-[#E5E5E8] rounded-lg p-4">
      <h3 className="text-base text-[#030213] mb-1">Quick Patient Intake</h3>
      <p className="text-xs text-[#717182] mb-4">Enter patient details for an instant AI diagnosis.</p>

      <div className="space-y-4">
        <div>
          <label className="block text-xs text-[#030213] mb-1.5">Patient Name</label>
          <input
            type="text"
            placeholder="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 bg-[#F3F3F5] border border-[#E5E5E8] rounded-md text-sm text-[#030213] placeholder:text-[#717182] focus:outline-none focus:ring-2 focus:ring-[#030213]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#030213] mb-1.5">Phone Number (+91)</label>
          <input
            type="text"
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 bg-[#F3F3F5] border border-[#E5E5E8] rounded-md text-sm text-[#030213] placeholder:text-[#717182] focus:outline-none focus:ring-2 focus:ring-[#030213]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#030213] mb-1.5">Symptoms</label>
          <div className="grid grid-cols-2 gap-2">
            {symptomsList.map((symptom) => (
              <label key={symptom} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.symptoms.includes(symptom)}
                  onChange={() => handleSymptomChange(symptom)}
                  className="w-4 h-4 rounded border-[#E5E5E8] text-[#030213] focus:ring-[#030213]"
                />
                <span className="text-xs text-[#030213]">{symptom}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#030213] mb-1.5">Age (1-100)</label>
            <input
              type="text"
              placeholder="e.g. 35"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="w-full px-3 py-2 bg-[#F3F3F5] border border-[#E5E5E8] rounded-md text-sm text-[#030213] placeholder:text-[#717182] focus:outline-none focus:ring-2 focus:ring-[#030213]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#030213] mb-1.5">BMI (10-50)</label>
            <input
              type="text"
              placeholder="e.g. 22.5"
              value={formData.bmi}
              onChange={(e) => setFormData({ ...formData, bmi: e.target.value })}
              className="w-full px-3 py-2 bg-[#F3F3F5] border border-[#E5E5E8] rounded-md text-sm text-[#030213] placeholder:text-[#717182] focus:outline-none focus:ring-2 focus:ring-[#030213]"
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-2.5 bg-[#10B981] text-white rounded-md hover:bg-[#059669] transition-colors disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Get AI Diagnosis'}
        </button>
      </div>
    </div>
  );
}
