import { useEffect, useState } from 'react';
import { PatientCard } from '../components/PatientCard';
import * as PatientAPI from '../api/patients';

export default function PatientCardsPage() {
    const [patients, setPatients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPatients();
    }, []);

    const loadPatients = async () => {
        try {
            setLoading(true);
            const data = await PatientAPI.getRecentPatients(); // This calls /api/patients/recent or /api/patients
            // We might need a generic getPatients(limit) method
            // For now assuming getRecentPatients returns list
            setPatients(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Patient Records</h2>
                <button
                    onClick={loadPatients}
                    className="px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="text-center py-12">Loading records...</div>
            ) : patients.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No patients found. Add a new patient to see them here.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {patients.map((patient) => (
                        <PatientCard key={patient.id} patient={patient} />
                    ))}
                </div>
            )}
        </div>
    );
}
