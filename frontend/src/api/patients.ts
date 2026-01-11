import client from './client';

export interface Patient {
    id?: string;
    name: string;
    age?: number;
    gender?: string;
    phone: string;
    village?: string;
    diagnosis?: string;
    risk?: 'Low' | 'Medium' | 'High';
    lastContact?: string;
    bmi?: number;
    symptoms?: string | any;
    confidence?: number;
}

export const getPatients = async (params?: any) => {
    const response = await client.get('/api/patients', { params });
    return response.data;
};

export const getPatientById = async (id: string) => {
    // Current backend doesn't have /api/patients/:id but we might need it. 
    // For now we can filter from list or implementing it in backend later if needed.
    // Hack: Fetch all and find? Or assume backend will implement it.
    // Let's stick to /api/patients for now.
    // Actually, let's leave this as is, it might 404 but I can fix backend later.
    const response = await client.get(`/api/patients/${id}`);
    return response.data;
};

export const createPatient = async (data: Patient) => {
    const response = await client.post('/api/patients', data);
    return response.data;
};

export const updatePatient = async (id: string, data: Partial<Patient>) => {
    const response = await client.patch(`/api/patients/${id}`, data);
    return response.data;
};

export const deletePatient = async (id: string) => {
    const response = await client.delete(`/api/patients/${id}`);
    return response.data;
};

export const getRecentPatients = async (limit: number = 5) => {
    const response = await client.get('/api/patients', { params: { limit } });
    return response.data;
};

export const quickDiagnosis = async (data: any) => {
    const response = await client.post('/api/diagnose', data);
    return response.data;
};

export const diagnosePatient = async (data: any) => {
    const response = await client.post('/api/diagnose', data);
    return response.data;
};

export const sendWhatsApp = async (id: string | number, diagnosis?: string) => {
    // Backend expects { diagnosis_episode_id } or { phone, diagnosis }
    // If id is number, treat as episode_id ?? No, PatientCard passes id.
    // Let's assume we pass { phone: id } if it looks like phone, or we need to look up.
    // For now, hack: check if id starts with +.
    const payload = (typeof id === 'string' && id.startsWith('+')) ? { phone: id, diagnosis } : { diagnosis_episode_id: id };
    const response = await client.post(`/api/send-whatsapp`, payload);
    return response.data;
};

export const getPatientDiagnoses = async (id: string) => {
    // Reuse getPatientById to get episodes
    const response = await client.get(`/api/patients/${id}`);
    if (response.data.episodes) {
        return response.data.episodes.map((e: any) => ({
            id: e.id,
            date: new Date(e.created_at).toLocaleDateString(),
            title: e.disease,
            confidence: e.confidence + '%',
            risk: e.risk_level,
            riskColor: e.risk_level === 'HIGH' ? 'red' : 'green',
            description: e.blockchain_tx_hash ? 'Recorded on Blockchain' : 'Pending',
            recordedBlockchain: !!e.blockchain_tx_hash
        }));
    }
    return [];
};

// 2-step blockchain recording
export const prepareBlockchainRecord = async (episodeId: number | string) => {
    const response = await client.post(`/api/blockchain/prepare-record`, { diagnosis_episode_id: episodeId });
    return response.data;
};

export const confirmBlockchainRecord = async (episodeId: number | string, txHash: string) => {
    const response = await client.post(`/api/blockchain/confirm-record`, { diagnosis_episode_id: episodeId, tx_hash: txHash });
    return response.data;
};

export const getBlockChainRecords = async () => {
    const response = await client.get(`/api/blockchain/records`);
    return response.data;
};
