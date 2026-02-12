const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BlueCarbon Unified Contract", function () {
    let blueCarbon;
    let owner, admin, verifier, oracle, guardian1, guardian2, buyer;
    
    const MONTHLY_PAYMENT = ethers.parseEther("5");
    const BONUS_PAYMENT = ethers.parseEther("1");
    const METADATA_URI = "https://api.bluecarbon.mrv/metadata/{id}.json";

    beforeEach(async function () {
        [owner, admin, verifier, oracle, guardian1, guardian2, buyer] = await ethers.getSigners();

        const BlueCarbon = await ethers.getContractFactory("BlueCarbon");
        blueCarbon = await BlueCarbon.deploy(METADATA_URI, MONTHLY_PAYMENT, BONUS_PAYMENT);
        await blueCarbon.waitForDeployment();

        // Fund the contract
        await owner.sendTransaction({
            to: await blueCarbon.getAddress(),
            value: ethers.parseEther("100")
        });

        // Grant roles
        const VERIFIER_ROLE = await blueCarbon.VERIFIER_ROLE();
        const ORACLE_ROLE = await blueCarbon.ORACLE_ROLE();
        await blueCarbon.grantRole(VERIFIER_ROLE, verifier.address);
        await blueCarbon.grantRole(ORACLE_ROLE, oracle.address);
    });

    describe("Deployment", function () {
        it("Should set the correct owner with all roles", async function () {
            const ADMIN_ROLE = await blueCarbon.ADMIN_ROLE();
            expect(await blueCarbon.hasRole(ADMIN_ROLE, owner.address)).to.be.true;
        });

        it("Should set correct payment amounts", async function () {
            expect(await blueCarbon.monthlyPaymentAmount()).to.equal(MONTHLY_PAYMENT);
            expect(await blueCarbon.bonusPaymentAmount()).to.equal(BONUS_PAYMENT);
        });

        it("Should have contract funded", async function () {
            expect(await blueCarbon.getContractBalance()).to.equal(ethers.parseEther("100"));
        });
    });

    describe("Guardian Management", function () {
        it("Should register a new guardian", async function () {
            const tx = await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            const receipt = await tx.wait();
            const block = await ethers.provider.getBlock(receipt.blockNumber);
            
            await expect(tx)
                .to.emit(blueCarbon, "GuardianRegistered")
                .withArgs(guardian1.address, "Ravi Kumar", block.timestamp);
            
            const guardian = await blueCarbon.guardians(guardian1.address);
            expect(guardian.name).to.equal("Ravi Kumar");
            expect(guardian.kycVerified).to.be.false;
            expect(guardian.isActive).to.be.true;
        });

        it("Should approve guardian KYC", async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            
            await expect(blueCarbon.approveGuardianKYC(guardian1.address))
                .to.emit(blueCarbon, "GuardianKYCApproved")
                .withArgs(guardian1.address, owner.address);
            
            const guardian = await blueCarbon.guardians(guardian1.address);
            expect(guardian.kycVerified).to.be.true;
        });

        it("Should prevent duplicate guardian registration", async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            
            await expect(blueCarbon.registerGuardian(guardian1.address, "Different Name"))
                .to.be.revertedWith("Guardian already registered");
        });

        it("Should deactivate guardian", async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            
            await expect(blueCarbon.deactivateGuardian(guardian1.address, "Violation"))
                .to.emit(blueCarbon, "GuardianDeactivated")
                .withArgs(guardian1.address, "Violation");
            
            const guardian = await blueCarbon.guardians(guardian1.address);
            expect(guardian.isActive).to.be.false;
        });
    });

    describe("Plot Management", function () {
        beforeEach(async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            await blueCarbon.approveGuardianKYC(guardian1.address);
        });

        it("Should create a new plot", async function () {
            const lat = 11410000; // 11.41 * 1e6
            const lon = 79790000; // 79.79 * 1e6
            
            await expect(blueCarbon.createPlot(guardian1.address, lat, lon, "Pichavaram Plot A"))
                .to.emit(blueCarbon, "PlotCreated")
                .withArgs(1, guardian1.address, lat, lon);
            
            const plot = await blueCarbon.plots(1);
            expect(plot.guardian).to.equal(guardian1.address);
            expect(plot.locationName).to.equal("Pichavaram Plot A");
            expect(plot.status).to.equal(0); // PlotStatus.Active
        });

        it("Should require verified guardian for plot creation", async function () {
            await blueCarbon.registerGuardian(guardian2.address, "Unverified User");
            // Not approving KYC
            
            await expect(blueCarbon.createPlot(guardian2.address, 0, 0, "Test"))
                .to.be.revertedWith("Guardian KYC not verified");
        });

        it("Should update plot status", async function () {
            await blueCarbon.createPlot(guardian1.address, 0, 0, "Test Plot");
            
            await expect(blueCarbon.updatePlotStatus(1, 1)) // 1 = AtRisk
                .to.emit(blueCarbon, "PlotStatusChanged")
                .withArgs(1, 0, 1);
        });
    });

    describe("Health Verification", function () {
        beforeEach(async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            await blueCarbon.approveGuardianKYC(guardian1.address);
            await blueCarbon.createPlot(guardian1.address, 11410000, 79790000, "Test Plot");
        });

        it("Should record health check", async function () {
            const tx = await blueCarbon.connect(oracle).recordHealthCheck(
                1, 
                800, // 0.8 NDVI = Healthy
                "QmTestHash123",
                "Sentinel-2"
            );
            const receipt = await tx.wait();
            const block = await ethers.provider.getBlock(receipt.blockNumber);
            
            await expect(tx)
                .to.emit(blueCarbon, "HealthCheckRecorded")
                .withArgs(1, 800, 0, "QmTestHash123", block.timestamp); // 0 = HealthStatus.Healthy
        });

        it("Should evaluate health correctly", async function () {
            // Healthy (>= 750)
            await blueCarbon.connect(oracle).recordHealthCheck(1, 800, "hash1", "Sentinel-2");
            expect(await blueCarbon.isPlotHealthy(1)).to.be.true;
            
            // At Risk (< 500)
            await blueCarbon.connect(oracle).recordHealthCheck(1, 400, "hash2", "Sentinel-2");
            expect(await blueCarbon.isPlotHealthy(1)).to.be.false;
        });

        it("Should auto-update plot status based on health", async function () {
            // Record unhealthy check
            await blueCarbon.connect(oracle).recordHealthCheck(1, 300, "hash1", "Sentinel-2");
            
            const plot = await blueCarbon.plots(1);
            expect(plot.status).to.equal(1); // PlotStatus.AtRisk
        });

        it("Should get health history", async function () {
            await blueCarbon.connect(oracle).recordHealthCheck(1, 800, "hash1", "Sentinel-2");
            await blueCarbon.connect(oracle).recordHealthCheck(1, 750, "hash2", "Sentinel-2");
            
            const history = await blueCarbon.getHealthHistory(1);
            expect(history.length).to.equal(2);
            expect(history[0].ndviScore).to.equal(800);
            expect(history[1].ndviScore).to.equal(750);
        });
    });

    describe("MRV Reports", function () {
        beforeEach(async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            await blueCarbon.approveGuardianKYC(guardian1.address);
            await blueCarbon.createPlot(guardian1.address, 11410000, 79790000, "Test Plot");
        });

        it("Should submit MRV report", async function () {
            const dataHash = ethers.keccak256(ethers.toUtf8Bytes("test data"));
            
            await expect(blueCarbon.submitReport(1, "QmIpfsCID123", dataHash, 1250)) // 12.50 tonnes
                .to.emit(blueCarbon, "ReportSubmitted")
                .withArgs(1, 1, owner.address, dataHash);
            
            const report = await blueCarbon.reports(1);
            expect(report.status).to.equal(0); // Pending
            expect(report.carbonEstimateTonnes).to.equal(1250);
        });

        it("Should verify report and mint carbon credits", async function () {
            const dataHash = ethers.keccak256(ethers.toUtf8Bytes("test data"));
            await blueCarbon.submitReport(1, "QmIpfsCID123", dataHash, 1250);
            
            await expect(blueCarbon.connect(verifier).verifyReport(1, true, 1200))
                .to.emit(blueCarbon, "ReportVerified")
                .withArgs(1, verifier.address, true, 1200)
                .to.emit(blueCarbon, "CarbonCreditMinted")
                .withArgs(1, guardian1.address, 1200);
            
            // Check ERC-1155 balance
            expect(await blueCarbon.balanceOf(guardian1.address, 1)).to.equal(1200);
        });

        it("Should reject report without minting", async function () {
            const dataHash = ethers.keccak256(ethers.toUtf8Bytes("test data"));
            await blueCarbon.submitReport(1, "QmIpfsCID123", dataHash, 1250);
            
            await expect(blueCarbon.connect(verifier).verifyReport(1, false, 0))
                .to.emit(blueCarbon, "ReportVerified")
                .withArgs(1, verifier.address, false, 0);
            
            const report = await blueCarbon.reports(1);
            expect(report.status).to.equal(2); // Rejected
            
            // No tokens minted
            expect(await blueCarbon.balanceOf(guardian1.address, 1)).to.equal(0);
        });
    });

    describe("Payments", function () {
        beforeEach(async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            await blueCarbon.approveGuardianKYC(guardian1.address);
            await blueCarbon.createPlot(guardian1.address, 11410000, 79790000, "Test Plot");
            // Record healthy check
            await blueCarbon.connect(oracle).recordHealthCheck(1, 800, "hash1", "Sentinel-2");
        });

        it("Should release payment for healthy plot", async function () {
            const guardianBalanceBefore = await ethers.provider.getBalance(guardian1.address);
            
            const tx = await blueCarbon.releasePayment(1);
            const receipt = await tx.wait();
            const block = await ethers.provider.getBlock(receipt.blockNumber);
            
            await expect(tx)
                .to.emit(blueCarbon, "PaymentReleased")
                .withArgs(guardian1.address, 1, MONTHLY_PAYMENT, 0, block.timestamp); // 0 = MonthlyMaintenance
            
            const guardianBalanceAfter = await ethers.provider.getBalance(guardian1.address);
            expect(guardianBalanceAfter - guardianBalanceBefore).to.equal(MONTHLY_PAYMENT);
        });

        it("Should reject payment for unhealthy plot", async function () {
            // Record unhealthy check
            await blueCarbon.connect(oracle).recordHealthCheck(1, 400, "hash2", "Sentinel-2");
            
            await expect(blueCarbon.releasePayment(1))
                .to.be.revertedWith("Plot is not healthy, payment withheld");
        });

        it("Should track payment history", async function () {
            await blueCarbon.releasePayment(1);
            
            const history = await blueCarbon.getPaymentHistory(guardian1.address);
            expect(history.length).to.equal(1);
            expect(history[0].amount).to.equal(MONTHLY_PAYMENT);
        });

        it("Should update guardian total earnings", async function () {
            await blueCarbon.releasePayment(1);
            
            const earnings = await blueCarbon.getGuardianEarnings(guardian1.address);
            expect(earnings).to.equal(MONTHLY_PAYMENT);
        });
    });

    describe("Carbon Credit Operations", function () {
        beforeEach(async function () {
            await blueCarbon.registerGuardian(guardian1.address, "Ravi Kumar");
            await blueCarbon.approveGuardianKYC(guardian1.address);
            await blueCarbon.createPlot(guardian1.address, 11410000, 79790000, "Test Plot");
            
            // Submit and verify report to mint credits
            const dataHash = ethers.keccak256(ethers.toUtf8Bytes("test data"));
            await blueCarbon.submitReport(1, "QmIpfsCID123", dataHash, 1000);
            await blueCarbon.connect(verifier).verifyReport(1, true, 1000);
        });

        it("Should allow credit transfer", async function () {
            await blueCarbon.connect(guardian1).safeTransferFrom(
                guardian1.address,
                buyer.address,
                1, // tokenId = plotId
                500,
                "0x"
            );
            
            expect(await blueCarbon.balanceOf(guardian1.address, 1)).to.equal(500);
            expect(await blueCarbon.balanceOf(buyer.address, 1)).to.equal(500);
        });

        it("Should retire carbon credits", async function () {
            await expect(blueCarbon.connect(guardian1).retireCarbonCredits(1, 200, "Offset for Test Corp"))
                .to.emit(blueCarbon, "CarbonCreditRetired")
                .withArgs(1, guardian1.address, 200, "Offset for Test Corp");
            
            expect(await blueCarbon.balanceOf(guardian1.address, 1)).to.equal(800);
        });
    });

    describe("Emergency Controls", function () {
        it("Should pause contract", async function () {
            await expect(blueCarbon.emergencyPause("Security issue detected"))
                .to.emit(blueCarbon, "EmergencyPaused")
                .withArgs(owner.address, "Security issue detected");
            
            expect(await blueCarbon.paused()).to.be.true;
        });

        it("Should prevent operations when paused", async function () {
            await blueCarbon.emergencyPause("Test pause");
            
            await expect(blueCarbon.registerGuardian(guardian1.address, "Test"))
                .to.be.revertedWithCustomError(blueCarbon, "EnforcedPause");
        });

        it("Should unpause contract", async function () {
            await blueCarbon.emergencyPause("Test pause");
            
            await expect(blueCarbon.emergencyUnpause())
                .to.emit(blueCarbon, "EmergencyUnpaused")
                .withArgs(owner.address);
            
            expect(await blueCarbon.paused()).to.be.false;
        });
    });

    describe("Configuration", function () {
        it("Should update monthly payment amount", async function () {
            const newAmount = ethers.parseEther("10");
            
            await expect(blueCarbon.setMonthlyPaymentAmount(newAmount))
                .to.emit(blueCarbon, "ConfigurationUpdated")
                .withArgs("monthlyPaymentAmount", MONTHLY_PAYMENT, newAmount);
            
            expect(await blueCarbon.monthlyPaymentAmount()).to.equal(newAmount);
        });

        it("Should update bonus payment amount", async function () {
            const newAmount = ethers.parseEther("2");
            
            await expect(blueCarbon.setBonusPaymentAmount(newAmount))
                .to.emit(blueCarbon, "ConfigurationUpdated")
                .withArgs("bonusPaymentAmount", BONUS_PAYMENT, newAmount);
            
            expect(await blueCarbon.bonusPaymentAmount()).to.equal(newAmount);
        });
    });

    describe("Fund Management", function () {
        it("Should receive funds", async function () {
            const amount = ethers.parseEther("10");
            
            await expect(owner.sendTransaction({
                to: await blueCarbon.getAddress(),
                value: amount
            })).to.emit(blueCarbon, "FundsDeposited")
               .withArgs(owner.address, amount);
        });

        it("Should withdraw funds (admin only)", async function () {
            const amount = ethers.parseEther("10");
            const recipientBalanceBefore = await ethers.provider.getBalance(admin.address);
            
            await expect(blueCarbon.withdrawFunds(amount, admin.address))
                .to.emit(blueCarbon, "FundsWithdrawn")
                .withArgs(admin.address, amount);
            
            const recipientBalanceAfter = await ethers.provider.getBalance(admin.address);
            expect(recipientBalanceAfter - recipientBalanceBefore).to.equal(amount);
        });
    });

    // Helper function to get block timestamp
    async function getBlockTimestamp() {
        const block = await ethers.provider.getBlock("latest");
        return block.timestamp;
    }
});
