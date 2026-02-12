const hre = require("hardhat");

async function main() {
    console.log("🚀 Deploying BlueCarbon Unified Contract...\n");

    // Get deployer
    const [deployer] = await hre.ethers.getSigners();
    console.log("📍 Deployer address:", deployer.address);
    
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Deployer balance:", hre.ethers.formatEther(balance), "MATIC\n");

    // Contract parameters
    const metadataURI = "https://api.bluecarbon.mrv/metadata/{id}.json";
    
    // Payment amounts in wei
    // ₹5,000 ≈ 5 MATIC (test rate) = 5 * 10^18 wei
    const monthlyPayment = hre.ethers.parseEther("5"); // 5 MATIC
    const bonusPayment = hre.ethers.parseEther("1");   // 1 MATIC bonus

    console.log("📋 Deployment Parameters:");
    console.log("   Metadata URI:", metadataURI);
    console.log("   Monthly Payment:", hre.ethers.formatEther(monthlyPayment), "MATIC");
    console.log("   Bonus Payment:", hre.ethers.formatEther(bonusPayment), "MATIC\n");

    // Deploy contract
    console.log("⏳ Deploying contract...");
    const BlueCarbon = await hre.ethers.getContractFactory("BlueCarbon");
    const blueCarbon = await BlueCarbon.deploy(
        metadataURI,
        monthlyPayment,
        bonusPayment
    );

    await blueCarbon.waitForDeployment();
    const contractAddress = await blueCarbon.getAddress();

    console.log("\n✅ BlueCarbon deployed to:", contractAddress);

    // Check remaining balance for optional funding
    const remainingBalance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Remaining deployer balance:", hre.ethers.formatEther(remainingBalance), "MATIC");
    
    // Only fund if we have enough balance (skip on low balance)
    if (remainingBalance > hre.ethers.parseEther("1")) {
        const initialFunding = hre.ethers.parseEther("0.5"); // Small amount for testing
        console.log("\n💸 Funding contract with", hre.ethers.formatEther(initialFunding), "MATIC...");
        
        const fundTx = await deployer.sendTransaction({
            to: contractAddress,
            value: initialFunding
        });
        await fundTx.wait();
        
        const contractBalance = await hre.ethers.provider.getBalance(contractAddress);
        console.log("📊 Contract balance:", hre.ethers.formatEther(contractBalance), "MATIC");
    } else {
        console.log("⚠️  Low balance - skipping contract funding. Fund manually later.");
    }

    // Set up additional roles (optional - for demo)
    console.log("\n🔐 Setting up roles...");
    
    // The deployer already has all roles, but we can add more verifiers here
    // const VERIFIER_ROLE = await blueCarbon.VERIFIER_ROLE();
    // await blueCarbon.grantRole(VERIFIER_ROLE, "0xADDRESS");

    console.log("   Deployer has: ADMIN, VERIFIER, MINTER, ORACLE roles");

    // Verification info
    console.log("\n" + "=".repeat(60));
    console.log("📝 DEPLOYMENT SUMMARY");
    console.log("=".repeat(60));
    console.log("Contract Address:", contractAddress);
    console.log("Network:", hre.network.name);
    console.log("Block Explorer:", getExplorerUrl(hre.network.name, contractAddress));
    console.log("=".repeat(60));

    // Write deployment info to file
    const deploymentInfo = {
        contractAddress,
        network: hre.network.name,
        deployer: deployer.address,
        deployedAt: new Date().toISOString(),
        parameters: {
            metadataURI,
            monthlyPayment: monthlyPayment.toString(),
            bonusPayment: bonusPayment.toString()
        }
    };

    const fs = require("fs");
    const deploymentPath = "./deployments";
    if (!fs.existsSync(deploymentPath)) {
        fs.mkdirSync(deploymentPath, { recursive: true });
    }
    fs.writeFileSync(
        `${deploymentPath}/${hre.network.name}-deployment.json`,
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("\n💾 Deployment info saved to:", `${deploymentPath}/${hre.network.name}-deployment.json`);

    // Verify contract on block explorer (if not localhost)
    if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
        console.log("\n⏳ Waiting for block confirmations before verification...");
        await new Promise(resolve => setTimeout(resolve, 30000)); // Wait 30 seconds

        try {
            console.log("🔍 Verifying contract on block explorer...");
            await hre.run("verify:verify", {
                address: contractAddress,
                constructorArguments: [metadataURI, monthlyPayment, bonusPayment],
            });
            console.log("✅ Contract verified!");
        } catch (error) {
            console.log("⚠️ Verification failed (may already be verified):", error.message);
        }
    }

    console.log("\n🎉 Deployment complete!\n");
}

function getExplorerUrl(network, address) {
    const explorers = {
        "polygon_amoy": `https://amoy.polygonscan.com/address/${address}`,
        "polygon_mumbai": `https://mumbai.polygonscan.com/address/${address}`,
        "polygon": `https://polygonscan.com/address/${address}`,
        "localhost": `http://localhost (no explorer)`,
        "hardhat": `http://localhost (no explorer)`
    };
    return explorers[network] || `Unknown network: ${network}`;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });
