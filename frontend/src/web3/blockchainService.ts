import { ethers } from 'ethers';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const CONTRACT_ABI = [
    {
        "inputs": [
            { "name": "patientId", "type": "uint256" },
            { "name": "diagnosis", "type": "string" },
            { "name": "confidence", "type": "uint256" },
            { "name": "timestamp", "type": "uint256" }
        ],
        "name": "recordDiagnosis",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{ "name": "patientId", "type": "uint256" }],
        "name": "getDiagnosis",
        "outputs": [{ "name": "", "type": "string" }, { "name": "", "type": "uint256" }],
        "stateMutability": "view",
        "type": "function"
    }
];

export class BlockchainService {
    contract: ethers.Contract | null = null;
    provider: ethers.BrowserProvider | null = null;
    signer: ethers.JsonRpcSigner | null = null;

    constructor(provider?: any) {
        if (provider) {
            this.provider = new ethers.BrowserProvider(provider);
        }
    }

    async connect() {
        if (this.provider) {
            this.signer = await this.provider.getSigner();
            if (CONTRACT_ADDRESS) {
                this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.signer);
            }
        }
    }

    async recordDiagnosis(patientId: number, diagnosis: string, confidence: number, timestamp: number) {
        if (!this.contract) throw new Error("Contract not initialized");
        try {
            const tx = await this.contract.recordDiagnosis(patientId, diagnosis, confidence, timestamp);
            return tx;
        } catch (error) {
            console.error("Blockchain Write Error:", error);
            throw error;
        }
    }

    async getDiagnosis(patientId: number) {
        if (!this.contract) throw new Error("Contract not initialized");
        try {
            const result = await this.contract.getDiagnosis(patientId);
            return {
                diagnosis: result[0],
                confidence: Number(result[1])
            };
        } catch (error) {
            console.error("Blockchain Read Error:", error);
            throw error;
        }
    }
}
