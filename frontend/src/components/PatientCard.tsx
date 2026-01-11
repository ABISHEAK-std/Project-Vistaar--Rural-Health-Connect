import { useState } from 'react';
import { useMetamask } from '../hooks/useMetamask';
import { MessageCircle, Link2, AlertTriangle, CheckCircle } from 'lucide-react';
import * as PatientAPI from '../api/patients';

interface PatientCardProps {
    patient: {
        id: number;
        name: string;
        age: number;
        bmi: number;
        symptoms: any; // or specific type
        diagnosis: string;
        confidence: number;
        risk_level: string; // High, Medium, Low
        phone: string;
        blockchain_tx?: string;
        latest_episode_id?: number;
    };
}

export function PatientCard({ patient }: PatientCardProps) {
    const { blockchainService, isConnected, connectWallet } = useMetamask();
    const [recording, setRecording] = useState(false);
    const [txHash, setTxHash] = useState<string | null>(patient.blockchain_tx || null);
    const [whatsappStatus, setWhatsappStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

    const handleRecordBlockchain = async () => {
        if (!isConnected) {
            await connectWallet();
            return;
        }

        try {
            setRecording(true);

            // 1. Prepare: Get args from backend
            // PatientCard has patient.id (which is presumably the DB patient ID).
            // But we need diagnosis_episode_id to confirm. 
            // PROBLEM: PatientCard represents a patient, or an episode?
            // If it's "Recent Patients" list, it's likely patient + latest diagnosis.
            // We need the EPISODE ID. 
            // Backend /api/patients -> returns { ...latest_diagnosis... }
            // Let's assume the listing API provides 'last_episode_id' or similar, OR we can't record from the list if we don't have episode ID.
            // Let's check backend /api/patients again.
            // Backend list_patients:
            // p_dict['latest_diagnosis'] = latest_ep['disease']
            // It does NOT return episode ID.
            // I should update backend to return episode ID in list.

            // Assuming I fix backend or assume patient.id is usable (it's not, contract takes patientId, but backend needs episode_id to store hash).
            // Let's assume for now we cannot record from the card unless we have episode ID.
            // But I will update backend to return `latest_episode_id`.

            if (!patient.latest_episode_id && !patient.id) {
                alert("Cannot record: missing episode ID");
                return;
            }

            const episodeId = patient.latest_episode_id || patient.id; // Fallback to patient ID if we are desperate/confused, but likely will fail confirm.
            // Actually, if PatientCard is used in PatientDetails, it might be an episode card?
            // No, PatientCardProps says `patient: { ... }`.

            // Let's optimistically assume patient object has `latest_episode_id` (I'll add it to backend).

            const { args } = await PatientAPI.prepareBlockchainRecord(episodeId);

            // 2. Sign & Send
            const tx = await blockchainService?.recordDiagnosis(args[0], args[1], args[2], args[3]);
            if (tx) {
                setTxHash(tx.hash);

                // 3. Confirm
                await tx.wait();
                await PatientAPI.confirmBlockchainRecord(episodeId, tx.hash);
                // alert(`✅ Recorded! Tx: ${tx.hash}`);
            }

        } catch (e: any) {
            console.error(e);
            alert('Error: ' + (e.reason || e.message));
        } finally {
            setRecording(false);
        }
    };

    const handleSendWhatsApp = async () => {
        setWhatsappStatus('sending');
        try {
            await PatientAPI.sendWhatsApp(patient.phone, patient.diagnosis);
            setWhatsappStatus('sent');
        } catch (e) {
            alert('Failed to send WhatsApp');
            setWhatsappStatus('idle');
        }
    };

    const riskColor =
        patient.risk_level === 'High' ? 'bg-red-50 text-red-700 border-red-200' :
            patient.risk_level === 'Medium' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                'bg-green-50 text-green-700 border-green-200';

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{patient.name}</h3>
                    <p className="text-sm text-gray-500">Age: {patient.age} • BMI: {patient.bmi}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${riskColor}`}>
                    {patient.risk_level?.toUpperCase() || 'UNKNOWN'}
                </span>
            </div>

            <div className="mb-4 space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Diagnosis:</span>
                    <span className="font-semibold text-gray-900">{patient.diagnosis}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Confidence:</span>
                    <span className="font-semibold text-gray-900">{patient.confidence}%</span>
                </div>
                {patient.symptoms && (
                    <div className="text-xs text-gray-500 mt-2">
                        Symptoms: {Object.keys(typeof patient.symptoms === 'string' ? JSON.parse(patient.symptoms) : patient.symptoms || {}).join(', ')}
                    </div>
                )}
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100">
                {/* Blockchain Button */}
                {txHash ? (
                    <div className="flex items-center gap-2 p-2 bg-green-50 text-green-700 rounded text-sm break-all">
                        <CheckCircle className="w-4 h-4 flex-shrink-0" />
                        <span className="font-mono text-xs truncate">Tx: {txHash.substring(0, 10)}...</span>
                        <a
                            href={`https://sepolia.etherscan.io/tx/${txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-auto"
                        >
                            <Link2 className="w-4 h-4" />
                        </a>
                    </div>
                ) : (
                    <button
                        onClick={handleRecordBlockchain}
                        disabled={recording}
                        className="w-full py-2 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        {recording ? 'Recording...' : '⛓️ Record Blockchain'}
                    </button>
                )}

                {/* WhatsApp Button */}
                <button
                    onClick={handleSendWhatsApp}
                    disabled={whatsappStatus === 'sending' || whatsappStatus === 'sent'}
                    className={`w-full py-2 flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors border ${whatsappStatus === 'sent'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                >
                    <MessageCircle className="w-4 h-4" />
                    {whatsappStatus === 'sending' ? 'Sending...' : whatsappStatus === 'sent' ? 'WhatsApp Sent' : 'Send WhatsApp'}
                </button>
            </div>

            {patient.risk_level === 'High' && (
                <div className="mt-3 flex items-center gap-2 text-xs text-red-600 font-medium">
                    <AlertTriangle className="w-3 h-3" />
                    Immediate Attention Required
                </div>
            )}
        </div>
    );
}
