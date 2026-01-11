import { useState, useEffect, useCallback } from 'react';
import * as PatientAPI from '../api/patients';

export function usePatients() {
    const [patients, setPatients] = useState<PatientAPI.Patient[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchPatients = useCallback(async (params?: any) => {
        setLoading(true);
        try {
            const data = await PatientAPI.getPatients(params);
            setPatients(data);
            setError(null);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch patients');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchRecentPatients = useCallback(async () => {
        setLoading(true);
        try {
            const data = await PatientAPI.getRecentPatients();
            return data;
        } catch (err: any) {
            setError(err.message);
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const addPatient = async (data: PatientAPI.Patient) => {
        setLoading(true);
        try {
            const newPatient = await PatientAPI.createPatient(data);
            setPatients(prev => [...prev, newPatient]);
            return newPatient;
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        patients,
        loading,
        error,
        fetchPatients,
        fetchRecentPatients,
        addPatient
    };
}

export function usePatient(id: string) {
    const [patient, setPatient] = useState<PatientAPI.Patient | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchPatient = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const data = await PatientAPI.getPatientById(id);
            setPatient(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchPatient();
    }, [fetchPatient]);

    return { patient, loading, error, refetch: fetchPatient };
}
