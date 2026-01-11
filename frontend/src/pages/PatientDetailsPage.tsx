import { useParams } from 'react-router-dom';
import { PatientProfile } from '../components/patient-details/PatientProfile';
import { DiagnosisHistory } from '../components/patient-details/DiagnosisHistory';
import { usePatient } from '../hooks/usePatients';

export default function PatientDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const { patient, loading, error } = usePatient(id || '');

    if (loading) return <div>Loading patient details...</div>;
    if (error) return <div>Error loading patient: {error}</div>;
    if (!patient) return <div>Patient not found</div>;

    return (
        <>
            <div className="space-y-6">
                <PatientProfile patient={patient} />
                <DiagnosisHistory patientId={patient.id} />
            </div>

            {/* Footer */}
            <footer className="mt-8 pt-6 border-t border-[#E5E5E8]">
                <div className="flex justify-between items-center text-xs text-[#717182]">
                    <p>© 2026 Rural Health Connect</p>
                    <p>© 2026 Rural Health Connect. All rights reserved.</p>
                </div>
            </footer>
        </>
    );
}
