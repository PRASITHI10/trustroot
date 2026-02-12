const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // Deploy HealthVerification
    const HealthVerification = await hre.ethers.getContractFactory("HealthVerification");
    const healthVerification = await HealthVerification.deploy();
    await healthVerification.waitForDeployment();
    const healthVerificationAddress = await healthVerification.getAddress();
    console.log("HealthVerification deployed to:", healthVerificationAddress);

    // Deploy CreditPayment (needs HealthVerification address and payment amount)
    const CreditPayment = await hre.ethers.getContractFactory("CreditPayment");
    // Assuming 5000 units (scaled) or just 5000 WEI for test
    const paymentAmount = hre.ethers.parseEther("0.005"); // Example: 0.005 MATIC ~ ₹5 (scaled down for testnet)
    // Or use 5000 if using custom token logic

    const creditPayment = await CreditPayment.deploy(healthVerificationAddress, paymentAmount);
    await creditPayment.waitForDeployment();
    console.log("CreditPayment deployed to:", await creditPayment.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
