// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./HealthVerification.sol";

/**
 * @title CreditPayment
 * @dev Manages payments to guardians based on health verification.
 */
contract CreditPayment {
    
    HealthVerification public healthContract;
    address public owner;
    
    // Plot ID => Guardian Address
    mapping(uint256 => address) public plotGuardians;
    
    // Guardian Address => Total Earned
    mapping(address => uint256) public guardianEarnings;
    
    // Guardian Address => Payment History (timestamps)
    mapping(address => uint256[]) public paymentTimestamps;
    
    // Payment amount in Wei (or Token units) - Setup for native currency (MATIC)
    uint256 public constant PAYMENT_AMOUNT = 5000 * 10**18; // Assuming generic standard, user wanted ₹5,000 equivalent
    // NOTE: In production, use Oracle for INR to MATIC conversion. Here we treat 1 Unit = 1 INR for simplicity or just a fixed amount.
    // Let's make it configurable.
    uint256 public paymentAmountVal; 

    event GuardianRegistered(uint256 plotId, address guardian);
    event PaymentReleased(address guardian, uint256 amount, uint256 plotId, uint256 timestamp);
    event FundsDeposited(address sender, uint256 amount);

    constructor(address _healthContractAddress, uint256 _paymentAmount) {
        owner = msg.sender;
        healthContract = HealthVerification(_healthContractAddress);
        paymentAmountVal = _paymentAmount;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    // Allow contract to receive funds
    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }

    /**
     * @dev Registers a guardian for a specific plot.
     */
    function registerGuardian(address _guardian, uint256 _plotId) public onlyOwner {
        plotGuardians[_plotId] = _guardian;
        emit GuardianRegistered(_plotId, _guardian);
    }

    /**
     * @dev Releases payment to the guardian if the plot is healthy.
     * @param _plotId ID of the plot
     */
    function releasePayment(uint256 _plotId) public {
        address guardian = plotGuardians[_plotId];
        require(guardian != address(0), "No guardian for this plot");
        
        // Verify health from HealthVerification contract
        bool isHealthy = healthContract.isHealthy(_plotId);
        require(isHealthy, "Plot is not healthy, payment withheld");
        
        // Check contract balance
        require(address(this).balance >= paymentAmountVal, "Insufficient funds in contract");
        
        // Transfer funds
        (bool sent, ) = guardian.call{value: paymentAmountVal}("");
        require(sent, "Failed to send cryptocurrency");
        
        // Update records
        guardianEarnings[guardian] += paymentAmountVal;
        paymentTimestamps[guardian].push(block.timestamp);
        
        emit PaymentReleased(guardian, paymentAmountVal, _plotId, block.timestamp);
    }
    
    /**
     * @dev Updates the payment amount.
     */
    function setPaymentAmount(uint256 _amount) public onlyOwner {
        paymentAmountVal = _amount;
    }
    
    /**
     * @dev Get total earnings of a guardian.
     */
    function getGuardianEarnings(address _guardian) public view returns (uint256) {
        return guardianEarnings[_guardian];
    }
}
