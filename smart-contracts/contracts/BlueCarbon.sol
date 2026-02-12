// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title BlueCarbon - Unified MRV Platform Smart Contract
 * @author Unified from Blue Carbon MRV + TrustRoot
 * @notice Complete solution for carbon credit MRV with guardian payments
 * @dev Combines ERC-1155 tokens, health verification, and payment distribution
 * 
 * Features:
 * - ERC-1155 Carbon Credit NFTs
 * - Guardian registration and plot management
 * - NDVI-based health verification
 * - Automated payment release (health-gated)
 * - Emergency pause functionality
 * - Role-based access control
 * - Complete event emission for indexing
 */
contract BlueCarbon is ERC1155, AccessControl, Pausable, ReentrancyGuard {
    
    // ============ ROLES ============
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant ORACLE_ROLE = keccak256("ORACLE_ROLE"); // For satellite data updates

    // ============ CONSTANTS ============
    uint256 public constant NDVI_HEALTHY_THRESHOLD = 750; // 0.75 * 1000
    uint256 public constant NDVI_MODERATE_THRESHOLD = 500; // 0.50 * 1000
    uint256 public constant PRECISION = 1000; // For NDVI scaling

    // ============ STRUCTS ============
    
    struct Guardian {
        address wallet;
        string name;
        bool kycVerified;
        bool isActive;
        uint256 registeredAt;
        uint256 totalEarnings;
        uint256[] assignedPlots;
    }

    struct Plot {
        uint256 id;
        address guardian;
        int256 latitude;  // Scaled by 1e6 (e.g., 11.410000 = 11410000)
        int256 longitude; // Scaled by 1e6
        string locationName;
        PlotStatus status;
        uint256 createdAt;
        uint256 lastHealthCheck;
    }

    struct HealthCheck {
        uint256 checkId;
        uint256 plotId;
        uint256 ndviScore; // Scaled by 1000 (0.75 = 750)
        uint256 timestamp;
        string ipfsImageHash;
        string satelliteSource;
        HealthStatus status;
    }

    struct MRVReport {
        uint256 id;
        uint256 plotId;
        address reporter;
        string ipfsCID;
        bytes32 dataHash;
        uint256 carbonEstimateTonnes; // Scaled by 100 (12.50 = 1250)
        ReportStatus status;
        uint256 submittedAt;
        uint256 verifiedAt;
        address verifier;
    }

    struct Payment {
        uint256 id;
        address guardian;
        uint256 plotId;
        uint256 amount;
        uint256 timestamp;
        PaymentReason reason;
    }

    // ============ ENUMS ============
    
    enum PlotStatus { Active, AtRisk, Inactive, Disputed }
    enum HealthStatus { Healthy, Moderate, AtRisk, Unknown }
    enum ReportStatus { Pending, Verified, Rejected }
    enum PaymentReason { MonthlyMaintenance, BonusHealthy, CarbonCreditSale }

    // ============ STATE VARIABLES ============
    
    // Counters
    uint256 private _plotIdCounter;
    uint256 private _reportIdCounter;
    uint256 private _paymentIdCounter;
    uint256 private _healthCheckIdCounter;

    // Payment configuration
    uint256 public monthlyPaymentAmount; // In wei
    uint256 public bonusPaymentAmount;   // Extra for consistently healthy plots

    // Mappings
    mapping(address => Guardian) public guardians;
    mapping(uint256 => Plot) public plots;
    mapping(uint256 => HealthCheck[]) public plotHealthHistory;
    mapping(uint256 => MRVReport) public reports;
    mapping(address => Payment[]) public guardianPayments;
    mapping(uint256 => uint256) public plotCarbonCredits; // plotId => total credits minted
    
    // Tracking arrays (for enumeration)
    address[] public guardianAddresses;
    uint256[] public allPlotIds;
    uint256[] public allReportIds;

    // Token ID tracking for ERC-1155
    // Token ID = plotId for plot-specific credits
    // Token ID = 0 is reserved for fungible carbon credits pool

    // ============ EVENTS ============
    
    // Guardian Events
    event GuardianRegistered(address indexed wallet, string name, uint256 timestamp);
    event GuardianKYCApproved(address indexed wallet, address indexed approver);
    event GuardianDeactivated(address indexed wallet, string reason);
    
    // Plot Events
    event PlotCreated(uint256 indexed plotId, address indexed guardian, int256 lat, int256 lon);
    event PlotStatusChanged(uint256 indexed plotId, PlotStatus oldStatus, PlotStatus newStatus);
    event PlotGuardianChanged(uint256 indexed plotId, address oldGuardian, address newGuardian);
    
    // Health Events
    event HealthCheckRecorded(
        uint256 indexed plotId, 
        uint256 ndviScore, 
        HealthStatus status,
        string ipfsHash,
        uint256 timestamp
    );
    
    // MRV Events
    event ReportSubmitted(uint256 indexed reportId, uint256 indexed plotId, address indexed reporter, bytes32 dataHash);
    event ReportVerified(uint256 indexed reportId, address indexed verifier, bool approved, uint256 carbonCredits);
    
    // Payment Events
    event PaymentReleased(
        address indexed guardian, 
        uint256 indexed plotId, 
        uint256 amount, 
        PaymentReason reason,
        uint256 timestamp
    );
    event FundsDeposited(address indexed sender, uint256 amount);
    event FundsWithdrawn(address indexed recipient, uint256 amount);
    
    // Carbon Credit Events
    event CarbonCreditMinted(uint256 indexed plotId, address indexed recipient, uint256 amount);
    event CarbonCreditTransferred(uint256 indexed plotId, address indexed from, address indexed to, uint256 amount);
    event CarbonCreditRetired(uint256 indexed plotId, address indexed holder, uint256 amount, string reason);

    // System Events
    event EmergencyPaused(address indexed by, string reason);
    event EmergencyUnpaused(address indexed by);
    event ConfigurationUpdated(string parameter, uint256 oldValue, uint256 newValue);

    // ============ CONSTRUCTOR ============
    
    constructor(
        string memory _metadataURI,
        uint256 _monthlyPayment,
        uint256 _bonusPayment
    ) ERC1155(_metadataURI) {
        // Set up roles
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(VERIFIER_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(ORACLE_ROLE, msg.sender);

        // Initialize payment amounts (in wei)
        // Default: ₹5,000 equivalent in MATIC (approx 5 MATIC at test rates)
        monthlyPaymentAmount = _monthlyPayment;
        bonusPaymentAmount = _bonusPayment;

        // Initialize counters
        _plotIdCounter = 1;
        _reportIdCounter = 1;
        _paymentIdCounter = 1;
        _healthCheckIdCounter = 1;
    }

    // ============ MODIFIERS ============
    
    modifier onlyActiveGuardian(address _guardian) {
        require(guardians[_guardian].isActive, "Guardian not active");
        require(guardians[_guardian].kycVerified, "Guardian KYC not verified");
        _;
    }

    modifier plotExists(uint256 _plotId) {
        require(plots[_plotId].id != 0, "Plot does not exist");
        _;
    }

    modifier reportExists(uint256 _reportId) {
        require(reports[_reportId].id != 0, "Report does not exist");
        _;
    }

    // ============ GUARDIAN MANAGEMENT ============
    
    /**
     * @notice Register a new guardian (local forest protector)
     * @param _wallet Guardian's wallet address
     * @param _name Guardian's name for identification
     */
    function registerGuardian(
        address _wallet, 
        string calldata _name
    ) external onlyRole(ADMIN_ROLE) whenNotPaused {
        require(_wallet != address(0), "Invalid wallet address");
        require(guardians[_wallet].wallet == address(0), "Guardian already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");

        guardians[_wallet] = Guardian({
            wallet: _wallet,
            name: _name,
            kycVerified: false,
            isActive: true,
            registeredAt: block.timestamp,
            totalEarnings: 0,
            assignedPlots: new uint256[](0)
        });

        guardianAddresses.push(_wallet);
        
        emit GuardianRegistered(_wallet, _name, block.timestamp);
    }

    /**
     * @notice Approve guardian KYC (required before payments)
     * @param _guardian Guardian's wallet address
     */
    function approveGuardianKYC(address _guardian) external onlyRole(ADMIN_ROLE) whenNotPaused {
        require(guardians[_guardian].wallet != address(0), "Guardian not registered");
        require(!guardians[_guardian].kycVerified, "KYC already approved");
        
        guardians[_guardian].kycVerified = true;
        
        emit GuardianKYCApproved(_guardian, msg.sender);
    }

    /**
     * @notice Deactivate a guardian
     * @param _guardian Guardian's wallet address
     * @param _reason Reason for deactivation
     */
    function deactivateGuardian(
        address _guardian, 
        string calldata _reason
    ) external onlyRole(ADMIN_ROLE) {
        require(guardians[_guardian].wallet != address(0), "Guardian not registered");
        
        guardians[_guardian].isActive = false;
        
        emit GuardianDeactivated(_guardian, _reason);
    }

    // ============ PLOT MANAGEMENT ============
    
    /**
     * @notice Create a new mangrove/seagrass plot
     * @param _guardian Guardian responsible for this plot
     * @param _latitude Latitude scaled by 1e6
     * @param _longitude Longitude scaled by 1e6
     * @param _locationName Human-readable location name
     */
    function createPlot(
        address _guardian,
        int256 _latitude,
        int256 _longitude,
        string calldata _locationName
    ) external onlyRole(ADMIN_ROLE) whenNotPaused onlyActiveGuardian(_guardian) returns (uint256) {
        uint256 plotId = _plotIdCounter++;
        
        plots[plotId] = Plot({
            id: plotId,
            guardian: _guardian,
            latitude: _latitude,
            longitude: _longitude,
            locationName: _locationName,
            status: PlotStatus.Active,
            createdAt: block.timestamp,
            lastHealthCheck: 0
        });

        guardians[_guardian].assignedPlots.push(plotId);
        allPlotIds.push(plotId);
        
        emit PlotCreated(plotId, _guardian, _latitude, _longitude);
        
        return plotId;
    }

    /**
     * @notice Update plot status
     * @param _plotId Plot ID
     * @param _newStatus New status
     */
    function updatePlotStatus(
        uint256 _plotId, 
        PlotStatus _newStatus
    ) external onlyRole(ADMIN_ROLE) plotExists(_plotId) {
        PlotStatus oldStatus = plots[_plotId].status;
        plots[_plotId].status = _newStatus;
        
        emit PlotStatusChanged(_plotId, oldStatus, _newStatus);
    }

    /**
     * @notice Transfer plot to a different guardian
     * @param _plotId Plot ID
     * @param _newGuardian New guardian address
     */
    function transferPlot(
        uint256 _plotId, 
        address _newGuardian
    ) external onlyRole(ADMIN_ROLE) plotExists(_plotId) onlyActiveGuardian(_newGuardian) {
        address oldGuardian = plots[_plotId].guardian;
        plots[_plotId].guardian = _newGuardian;
        
        // Update guardian's plot arrays (simplified - in production use more efficient removal)
        guardians[_newGuardian].assignedPlots.push(_plotId);
        
        emit PlotGuardianChanged(_plotId, oldGuardian, _newGuardian);
    }

    // ============ HEALTH VERIFICATION (SATELLITE DATA) ============
    
    /**
     * @notice Record satellite health check data
     * @dev Called by oracle/backend after processing satellite imagery
     * @param _plotId Plot ID
     * @param _ndviScore NDVI score scaled by 1000 (0.75 = 750)
     * @param _ipfsImageHash IPFS hash of satellite image
     * @param _satelliteSource Source satellite (e.g., "Sentinel-2")
     */
    function recordHealthCheck(
        uint256 _plotId,
        uint256 _ndviScore,
        string calldata _ipfsImageHash,
        string calldata _satelliteSource
    ) external onlyRole(ORACLE_ROLE) whenNotPaused plotExists(_plotId) {
        require(_ndviScore <= PRECISION, "Invalid NDVI score");
        
        HealthStatus status = _evaluateHealth(_ndviScore);
        
        HealthCheck memory newCheck = HealthCheck({
            checkId: _healthCheckIdCounter++,
            plotId: _plotId,
            ndviScore: _ndviScore,
            timestamp: block.timestamp,
            ipfsImageHash: _ipfsImageHash,
            satelliteSource: _satelliteSource,
            status: status
        });
        
        plotHealthHistory[_plotId].push(newCheck);
        plots[_plotId].lastHealthCheck = block.timestamp;
        
        // Auto-update plot status based on health
        if (status == HealthStatus.AtRisk && plots[_plotId].status == PlotStatus.Active) {
            plots[_plotId].status = PlotStatus.AtRisk;
            emit PlotStatusChanged(_plotId, PlotStatus.Active, PlotStatus.AtRisk);
        } else if (status == HealthStatus.Healthy && plots[_plotId].status == PlotStatus.AtRisk) {
            plots[_plotId].status = PlotStatus.Active;
            emit PlotStatusChanged(_plotId, PlotStatus.AtRisk, PlotStatus.Active);
        }
        
        emit HealthCheckRecorded(_plotId, _ndviScore, status, _ipfsImageHash, block.timestamp);
    }

    /**
     * @notice Check if a plot is currently healthy
     * @param _plotId Plot ID
     * @return True if healthy based on latest NDVI
     */
    function isPlotHealthy(uint256 _plotId) public view plotExists(_plotId) returns (bool) {
        HealthCheck[] storage history = plotHealthHistory[_plotId];
        if (history.length == 0) return false;
        
        return history[history.length - 1].ndviScore >= NDVI_HEALTHY_THRESHOLD;
    }

    /**
     * @notice Get latest NDVI score for a plot
     * @param _plotId Plot ID
     */
    function getLatestNDVI(uint256 _plotId) external view plotExists(_plotId) returns (uint256) {
        HealthCheck[] storage history = plotHealthHistory[_plotId];
        if (history.length == 0) return 0;
        return history[history.length - 1].ndviScore;
    }

    /**
     * @notice Get health check history for a plot
     * @param _plotId Plot ID
     */
    function getHealthHistory(uint256 _plotId) external view returns (HealthCheck[] memory) {
        return plotHealthHistory[_plotId];
    }

    // ============ MRV REPORT MANAGEMENT ============
    
    /**
     * @notice Submit an MRV report (field data collection)
     * @param _plotId Plot ID
     * @param _ipfsCID IPFS CID of report data/images
     * @param _dataHash SHA-256 hash of raw data for verification
     * @param _carbonEstimate Estimated carbon in tonnes (scaled by 100)
     */
    function submitReport(
        uint256 _plotId,
        string calldata _ipfsCID,
        bytes32 _dataHash,
        uint256 _carbonEstimate
    ) external whenNotPaused plotExists(_plotId) returns (uint256) {
        uint256 reportId = _reportIdCounter++;
        
        reports[reportId] = MRVReport({
            id: reportId,
            plotId: _plotId,
            reporter: msg.sender,
            ipfsCID: _ipfsCID,
            dataHash: _dataHash,
            carbonEstimateTonnes: _carbonEstimate,
            status: ReportStatus.Pending,
            submittedAt: block.timestamp,
            verifiedAt: 0,
            verifier: address(0)
        });
        
        allReportIds.push(reportId);
        
        emit ReportSubmitted(reportId, _plotId, msg.sender, _dataHash);
        
        return reportId;
    }

    /**
     * @notice Verify an MRV report and mint carbon credits if approved
     * @param _reportId Report ID
     * @param _approved Whether to approve the report
     * @param _adjustedCarbonAmount Verified carbon amount (can differ from estimate)
     */
    function verifyReport(
        uint256 _reportId,
        bool _approved,
        uint256 _adjustedCarbonAmount
    ) external onlyRole(VERIFIER_ROLE) whenNotPaused reportExists(_reportId) {
        MRVReport storage report = reports[_reportId];
        require(report.status == ReportStatus.Pending, "Report already processed");
        
        report.verifiedAt = block.timestamp;
        report.verifier = msg.sender;
        
        if (_approved) {
            report.status = ReportStatus.Verified;
            
            // Mint carbon credits to plot owner (guardian)
            address guardian = plots[report.plotId].guardian;
            uint256 creditAmount = _adjustedCarbonAmount > 0 ? _adjustedCarbonAmount : report.carbonEstimateTonnes;
            
            // Mint ERC-1155 tokens (token ID = plotId for plot-specific credits)
            _mint(guardian, report.plotId, creditAmount, "");
            plotCarbonCredits[report.plotId] += creditAmount;
            
            emit CarbonCreditMinted(report.plotId, guardian, creditAmount);
            emit ReportVerified(_reportId, msg.sender, true, creditAmount);
        } else {
            report.status = ReportStatus.Rejected;
            emit ReportVerified(_reportId, msg.sender, false, 0);
        }
    }

    // ============ PAYMENT MANAGEMENT ============
    
    /**
     * @notice Release monthly payment to guardian (only if plot is healthy)
     * @param _plotId Plot ID
     */
    function releasePayment(uint256 _plotId) 
        external 
        onlyRole(ADMIN_ROLE) 
        whenNotPaused 
        nonReentrant
        plotExists(_plotId) 
    {
        address guardian = plots[_plotId].guardian;
        require(guardians[guardian].isActive, "Guardian not active");
        require(guardians[guardian].kycVerified, "Guardian KYC not verified");
        require(isPlotHealthy(_plotId), "Plot is not healthy, payment withheld");
        require(address(this).balance >= monthlyPaymentAmount, "Insufficient contract balance");
        
        // Transfer payment
        (bool sent, ) = guardian.call{value: monthlyPaymentAmount}("");
        require(sent, "Payment transfer failed");
        
        // Record payment
        _recordPayment(guardian, _plotId, monthlyPaymentAmount, PaymentReason.MonthlyMaintenance);
        
        emit PaymentReleased(guardian, _plotId, monthlyPaymentAmount, PaymentReason.MonthlyMaintenance, block.timestamp);
    }

    /**
     * @notice Release bonus payment for consistently healthy plots
     * @param _plotId Plot ID
     */
    function releaseBonusPayment(uint256 _plotId) 
        external 
        onlyRole(ADMIN_ROLE) 
        whenNotPaused 
        nonReentrant
        plotExists(_plotId) 
    {
        address guardian = plots[_plotId].guardian;
        require(guardians[guardian].isActive && guardians[guardian].kycVerified, "Guardian not eligible");
        require(_isConsistentlyHealthy(_plotId), "Plot not consistently healthy");
        require(address(this).balance >= bonusPaymentAmount, "Insufficient contract balance");
        
        (bool sent, ) = guardian.call{value: bonusPaymentAmount}("");
        require(sent, "Bonus payment transfer failed");
        
        _recordPayment(guardian, _plotId, bonusPaymentAmount, PaymentReason.BonusHealthy);
        
        emit PaymentReleased(guardian, _plotId, bonusPaymentAmount, PaymentReason.BonusHealthy, block.timestamp);
    }

    /**
     * @notice Get payment history for a guardian
     * @param _guardian Guardian address
     */
    function getPaymentHistory(address _guardian) external view returns (Payment[] memory) {
        return guardianPayments[_guardian];
    }

    /**
     * @notice Get total earnings for a guardian
     * @param _guardian Guardian address
     */
    function getGuardianEarnings(address _guardian) external view returns (uint256) {
        return guardians[_guardian].totalEarnings;
    }

    // ============ CARBON CREDIT OPERATIONS ============
    
    /**
     * @notice Retire (burn) carbon credits
     * @param _plotId Plot/Token ID
     * @param _amount Amount to retire
     * @param _reason Reason for retirement (e.g., "Offset for XYZ Corp")
     */
    function retireCarbonCredits(
        uint256 _plotId,
        uint256 _amount,
        string calldata _reason
    ) external {
        require(balanceOf(msg.sender, _plotId) >= _amount, "Insufficient credits");
        
        _burn(msg.sender, _plotId, _amount);
        
        emit CarbonCreditRetired(_plotId, msg.sender, _amount, _reason);
    }

    // ============ EMERGENCY CONTROLS ============
    
    /**
     * @notice Pause all contract operations
     * @param _reason Reason for pausing
     */
    function emergencyPause(string calldata _reason) external onlyRole(ADMIN_ROLE) {
        _pause();
        emit EmergencyPaused(msg.sender, _reason);
    }

    /**
     * @notice Unpause contract operations
     */
    function emergencyUnpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
        emit EmergencyUnpaused(msg.sender);
    }

    // ============ CONFIGURATION ============
    
    /**
     * @notice Update monthly payment amount
     * @param _newAmount New payment amount in wei
     */
    function setMonthlyPaymentAmount(uint256 _newAmount) external onlyRole(ADMIN_ROLE) {
        uint256 oldAmount = monthlyPaymentAmount;
        monthlyPaymentAmount = _newAmount;
        emit ConfigurationUpdated("monthlyPaymentAmount", oldAmount, _newAmount);
    }

    /**
     * @notice Update bonus payment amount
     * @param _newAmount New bonus amount in wei
     */
    function setBonusPaymentAmount(uint256 _newAmount) external onlyRole(ADMIN_ROLE) {
        uint256 oldAmount = bonusPaymentAmount;
        bonusPaymentAmount = _newAmount;
        emit ConfigurationUpdated("bonusPaymentAmount", oldAmount, _newAmount);
    }

    /**
     * @notice Update metadata URI for ERC-1155 tokens
     * @param _newURI New URI
     */
    function setURI(string calldata _newURI) external onlyRole(ADMIN_ROLE) {
        _setURI(_newURI);
    }

    // ============ FUND MANAGEMENT ============
    
    /**
     * @notice Deposit funds for guardian payments
     */
    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }

    /**
     * @notice Withdraw excess funds (emergency only)
     * @param _amount Amount to withdraw
     * @param _recipient Recipient address
     */
    function withdrawFunds(
        uint256 _amount, 
        address payable _recipient
    ) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        require(_amount <= address(this).balance, "Insufficient balance");
        require(_recipient != address(0), "Invalid recipient");
        
        (bool sent, ) = _recipient.call{value: _amount}("");
        require(sent, "Withdrawal failed");
        
        emit FundsWithdrawn(_recipient, _amount);
    }

    // ============ VIEW FUNCTIONS ============
    
    /**
     * @notice Get all guardian addresses
     */
    function getAllGuardians() external view returns (address[] memory) {
        return guardianAddresses;
    }

    /**
     * @notice Get all plot IDs
     */
    function getAllPlots() external view returns (uint256[] memory) {
        return allPlotIds;
    }

    /**
     * @notice Get all report IDs
     */
    function getAllReports() external view returns (uint256[] memory) {
        return allReportIds;
    }

    /**
     * @notice Get guardian's assigned plots
     * @param _guardian Guardian address
     */
    function getGuardianPlots(address _guardian) external view returns (uint256[] memory) {
        return guardians[_guardian].assignedPlots;
    }

    /**
     * @notice Get contract balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @notice Get total carbon credits minted for a plot
     * @param _plotId Plot ID
     */
    function getTotalCreditsForPlot(uint256 _plotId) external view returns (uint256) {
        return plotCarbonCredits[_plotId];
    }

    // ============ INTERNAL FUNCTIONS ============
    
    function _evaluateHealth(uint256 _ndviScore) internal pure returns (HealthStatus) {
        if (_ndviScore >= NDVI_HEALTHY_THRESHOLD) return HealthStatus.Healthy;
        if (_ndviScore >= NDVI_MODERATE_THRESHOLD) return HealthStatus.Moderate;
        return HealthStatus.AtRisk;
    }

    function _isConsistentlyHealthy(uint256 _plotId) internal view returns (bool) {
        HealthCheck[] storage history = plotHealthHistory[_plotId];
        if (history.length < 3) return false;
        
        // Check last 3 health checks are all healthy
        for (uint i = history.length - 3; i < history.length; i++) {
            if (history[i].ndviScore < NDVI_HEALTHY_THRESHOLD) return false;
        }
        return true;
    }

    function _recordPayment(
        address _guardian,
        uint256 _plotId,
        uint256 _amount,
        PaymentReason _reason
    ) internal {
        Payment memory payment = Payment({
            id: _paymentIdCounter++,
            guardian: _guardian,
            plotId: _plotId,
            amount: _amount,
            timestamp: block.timestamp,
            reason: _reason
        });
        
        guardianPayments[_guardian].push(payment);
        guardians[_guardian].totalEarnings += _amount;
    }

    // ============ REQUIRED OVERRIDES ============
    
    function supportsInterface(bytes4 interfaceId) 
        public 
        view 
        override(ERC1155, AccessControl) 
        returns (bool) 
    {
        return super.supportsInterface(interfaceId);
    }
}
