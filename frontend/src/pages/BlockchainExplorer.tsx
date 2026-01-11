import { useEffect, useState } from 'react';
import client from '../api/client';
import { FileText, ExternalLink } from 'lucide-react';

interface BlockchainRecord {
    blockchain_tx_hash: string;
    created_at: string;
    disease: string;
    patient_name: string;
}

export default function BlockchainExplorer() {
    const [records, setRecords] = useState<BlockchainRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecords = async () => {
            try {
                const res = await client.get('/api/blockchain/records');
                setRecords(res.data);
            } catch (error) {
                console.error("Failed to fetch records", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecords();
    }, []);

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-xl text-[#030213] mb-1">Blockchain Explorer</h2>
                <p className="text-sm text-[#717182]">Immutable record of all diagnoses on the network.</p>
            </div>

            <div className="bg-white border border-[#E5E5E8] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-[#F8F8FA] border-b border-[#E5E5E8]">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-[#717182]">Transaction Hash</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-[#717182]">Patient</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-[#717182]">Diagnosis</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-[#717182]">Date Recorded</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-[#717182]">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E8]">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-[#717182]">Loading blockchain records...</td>
                                </tr>
                            ) : records.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-[#717182]">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="h-10 w-10 bg-[#F3F3F5] rounded-full flex items-center justify-center">
                                                <FileText className="h-5 w-5 text-[#717182]" />
                                            </div>
                                            <p>No records found on the blockchain yet.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                records.map((record, i) => (
                                    <tr key={i} className="hover:bg-[#F8F8FA] transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm font-mono text-[#030213]">
                                                <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                                                {record.blockchain_tx_hash.substring(0, 10)}...{record.blockchain_tx_hash.substring(60)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-[#030213] font-medium">{record.patient_name}</td>
                                        <td className="px-6 py-4 text-sm text-[#030213]">{record.disease}</td>
                                        <td className="px-6 py-4 text-sm text-[#717182]">{new Date(record.created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <a
                                                href={`https://sepolia.etherscan.io/tx/${record.blockchain_tx_hash}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-[#3B82F6] hover:text-[#2563EB] flex items-center gap-1 text-xs font-medium"
                                            >
                                                View <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
