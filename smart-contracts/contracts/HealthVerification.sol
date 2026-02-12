// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title HealthVerification
 * @dev Stores health check data (NDVI scores) for mangrove plots on-chain.
 */
contract HealthVerification {
    
    // Struct to store health check data
    struct HealthCheck {
        uint256 checkId;
        uint256 plotId;
        uint256 ndviScore; // Stored as integer (e.g., 0.75 would be 750 or 7500 depending on precision) - usually * 1000
        uint256 timestamp;
        string imageHash; // IPFS hash
    }
    
    // Mapping from Plot ID to array of HealthChecks
    mapping(uint256 => HealthCheck[]) public plotHistory;
    
    // Event emitted when a new health check is recorded
    event HealthRecorded(uint256 indexed plotId, uint256 ndviScore, uint256 timestamp, string imageHash);
    
    // Owner address (Admin)
    address public owner;
    
    constructor() {
        owner = msg.sender;
    }
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    /**
     * @dev Records a new health check for a plot.
     * @param _plotId ID of the plot
     * @param _ndviScore NDVI score scaled by 1000 (e.g., 750 for 0.75)
     * @param _imageHash IPFS hash of the satellite image
     */
    function recordHealthCheck(uint256 _plotId, uint256 _ndviScore, string memory _imageHash) public onlyOwner {
        uint256 checkId = plotHistory[_plotId].length;
        
        HealthCheck memory newCheck = HealthCheck({
            checkId: checkId,
            plotId: _plotId,
            ndviScore: _ndviScore,
            timestamp: block.timestamp,
            imageHash: _imageHash
        });
        
        plotHistory[_plotId].push(newCheck);
        
        emit HealthRecorded(_plotId, _ndviScore, block.timestamp, _imageHash);
    }
    
    /**
     * @dev Returns the entire history of health checks for a plot.
     * @param _plotId ID of the plot
     */
    function getHealthHistory(uint256 _plotId) public view returns (HealthCheck[] memory) {
        return plotHistory[_plotId];
    }
    
    /**
     * @dev Checks if the latest health check for a plot is considered "Healthy".
     * @param _plotId ID of the plot
     * @return bool True if healthy (NDVI > 750), False otherwise
     */
    function isHealthy(uint256 _plotId) public view returns (bool) {
        if (plotHistory[_plotId].length == 0) {
            return false;
        }
        
        HealthCheck memory latestCheck = plotHistory[_plotId][plotHistory[_plotId].length - 1];
        
        // Threshold: 0.75 * 1000 = 750
        return latestCheck.ndviScore >= 750;
    }
    
    /**
     * @dev Gets the latest NDVI score for a plot.
     */
    function getLatestNDVI(uint256 _plotId) public view returns (uint256) {
        if (plotHistory[_plotId].length == 0) {
            return 0;
        }
        return plotHistory[_plotId][plotHistory[_plotId].length - 1].ndviScore;
    }
}
