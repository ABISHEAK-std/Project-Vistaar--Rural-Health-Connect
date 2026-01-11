import client from './client';

export const getHighRiskAlerts = async (limit?: number) => {
    const response = await client.get('/api/alerts', { params: { limit } });
    return response.data;
};

export const getAlerts = async (params?: any) => {
    const response = await client.get('/alerts', { params });
    return response.data;
};

export const dismissAlert = async (id: string) => {
    const response = await client.post(`/alerts/${id}/dismiss`);
    return response.data;
};

export const escalateAlert = async (id: string) => {
    const response = await client.post(`/alerts/${id}/escalate`);
    return response.data;
};

export const acknowledgeAllAlerts = async () => {
    const response = await client.post('/alerts/acknowledge-all');
    return response.data;
};
