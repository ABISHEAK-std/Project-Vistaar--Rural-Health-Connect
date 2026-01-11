import hre from "hardhat";

async function main() {
    console.log("HRE Ethers available:", !!hre.ethers);
    if (!hre.ethers) {
        console.log("HRE keys:", Object.keys(hre));
        throw new Error("hre.ethers is missing");
    }
    const DiagnosisRegistry = await hre.ethers.getContractFactory("DiagnosisRegistry");
    const registry = await DiagnosisRegistry.deploy();

    await registry.waitForDeployment();

    console.log("DiagnosisRegistry deployed to:", await registry.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
