import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    const artifactPath = path.join(__dirname, "../artifacts/contracts/DiagnosisRegistry.sol/DiagnosisRegistry.json");
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

    // Connect to local Hardhat node
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const signer = await provider.getSigner();

    console.log("Deploying with account:", await signer.getAddress());

    const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, signer);
    const contract = await factory.deploy();

    await contract.waitForDeployment();
    const address = await contract.getAddress();

    console.log("DiagnosisRegistry deployed to:", address);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
