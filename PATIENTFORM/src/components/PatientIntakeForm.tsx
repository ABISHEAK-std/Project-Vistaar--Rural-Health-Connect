import { useState } from 'react';

interface Symptoms {
  fever: boolean;
  fatigue: boolean;
  headache: boolean;
  chestPain: boolean;
  cough: boolean;
  difficultyBreathing: boolean;
  vomiting: boolean;
  weightLoss: boolean;
}

export function PatientIntakeForm() {
  const [symptoms, setSymptoms] = useState<Symptoms>({
    fever: false,
    fatigue: false,
    headache: false,
    chestPain: false,
    cough: false,
    difficultyBreathing: false,
    vomiting: false,
    weightLoss: false,
  });

  const handleSymptomChange = (symptom: keyof Symptoms) => {
    setSymptoms((prev) => ({
      ...prev,
      [symptom]: !prev[symptom],
    }));
  };

  return (
    <div className="flex-1 bg-white overflow-auto">
      <div className="max-w-[900px] mx-auto px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-[28px] text-[#1F2937] mb-2">
            New Patient Intake & AI Diagnosis
          </h2>
          <p className="text-[#6B7280] text-sm">
            Fill in patient details, symptoms, and vitals to get an AI-powered diagnosis.
          </p>
        </div>

        <form className="space-y-10">
          {/* Patient Information */}
          <div>
            <h3 className="text-[18px] text-[#1F2937] mb-6">
              Patient Information
            </h3>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm text-[#374151] mb-2">
                  Name
                </label>
                <input
                  type="text"
                  placeholder="Patient's Full Name"
                  className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
                />
              </div>
              
              <div>
                <label className="block text-sm text-[#374151] mb-2">
                  Phone
                </label>
                <input
                  type="text"
                  placeholder="+91 XXXXXXXXXX"
                  className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm text-[#374151] mb-2">
                Village
              </label>
              <input
                type="text"
                placeholder="Patient's Village Name"
                className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
              />
            </div>
          </div>

          {/* Symptoms */}
          <div>
            <h3 className="text-[18px] text-[#1F2937] mb-6">
              Symptoms
            </h3>
            
            <div className="grid grid-cols-2 gap-x-20 gap-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.fever}
                  onChange={() => handleSymptomChange('fever')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Fever</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.cough}
                  onChange={() => handleSymptomChange('cough')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Cough</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.fatigue}
                  onChange={() => handleSymptomChange('fatigue')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Fatigue</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.difficultyBreathing}
                  onChange={() => handleSymptomChange('difficultyBreathing')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Difficulty Breathing</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.headache}
                  onChange={() => handleSymptomChange('headache')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Headache</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.vomiting}
                  onChange={() => handleSymptomChange('vomiting')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Vomiting</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.chestPain}
                  onChange={() => handleSymptomChange('chestPain')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Chest Pain</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={symptoms.weightLoss}
                  onChange={() => handleSymptomChange('weightLoss')}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#10B981] focus:ring-[#10B981]"
                />
                <span className="text-sm text-[#374151]">Weight Loss</span>
              </label>
            </div>
          </div>

          {/* Vitals */}
          <div>
            <h3 className="text-[18px] text-[#1F2937] mb-6">
              Vitals
            </h3>
            
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-sm text-[#374151] mb-2">
                  Age
                </label>
                <input
                  type="text"
                  placeholder="e.g., 30"
                  className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
                />
              </div>
              
              <div>
                <label className="block text-sm text-[#374151] mb-2">
                  BMI
                </label>
                <input
                  type="text"
                  placeholder="e.g., 22.5"
                  className="w-full px-4 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
                />
              </div>
              
              <div>
                <label className="block text-sm text-[#374151] mb-2">
                  Blood Pressure
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Systolic"
                    className="w-full px-3 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
                  />
                  <input
                    type="text"
                    placeholder="Diastolic"
                    className="w-full px-3 py-3 border border-[#D1D5DB] rounded-lg text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 bg-[#10B981] hover:bg-[#059669] text-white rounded-lg transition-colors text-sm"
          >
            Get AI Diagnosis
          </button>
        </form>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-[#9CA3AF]">
          © 2028 Rural Health Connect. All rights reserved.
        </div>
      </div>
    </div>
  );
}
