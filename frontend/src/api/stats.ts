import client from './client';

export const getStatsSummary = async () => {
    const response = await client.get('/api/analytics/summary');
    return response.data;
};

export const getAnalyticsSummary = async () => {
    const response = await client.get('/analytics/summary');
    return response.data;
};
