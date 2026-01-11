import { useState, useEffect, useCallback } from 'react';
import * as AlertsAPI from '../api/alerts';

export function useAlerts() {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchHighRiskAlerts = useCallback(async () => {
        setLoading(true);
        try {
            const data = await AlertsAPI.getHighRiskAlerts();
            setAlerts(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        alerts,
        loading,
        error,
        fetchHighRiskAlerts
    };
}
