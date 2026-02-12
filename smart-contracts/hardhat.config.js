require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config(); // Allow using .env for keys

module.exports = {
    solidity: "0.8.24",
    networks: {
        // We'll configure Mumbai (now Amoy or just Polygon Testnet)
        // Using placeholder for now, user will need to add keys
        mumbai: {
            url: process.env.MUMBAI_RPC_URL || "https://rpc-mumbai.maticvigil.com",
            accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
        },
        polygon_amoy: {
            url: "https://rpc-amoy.polygon.technology/",
            chainId: 80002,
            accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
        },
        hardhat: {
            chainId: 1337 // Local network
        }
    },
    paths: {
        sources: "./contracts",
        tests: "./test",
        cache: "./cache",
        artifacts: "./artifacts"
    }
};
