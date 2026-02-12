
from web3 import Web3
import os
import json

class BlockchainService:
    def __init__(self):
        # Initialize Web3
        self.rpc_url = os.environ.get('POLYGON_RPC_URL', 'https://rpc-amoy.polygon.technology/') # Default to Amoy testnet
        self.web3 = Web3(Web3.HTTPProvider(self.rpc_url))
        
        # Load Contract Details
        self.contract_address = os.environ.get('HEALTH_CONTRACT_ADDRESS')
        self.payment_contract_address = os.environ.get('PAYMENT_CONTRACT_ADDRESS')
        
        # In a real app, loading ABI from artifact file is better. 
        # For simplicity, we assume minimal ABIs here or load from compilation output if available.
        # This is a placeholder ABI for HealthVerification
        self.health_abi = [
            {
                "inputs": [
                    {"internalType": "uint256", "name": "_plotId", "type": "uint256"},
                    {"internalType": "uint256", "name": "_ndviScore", "type": "uint256"},
                    {"internalType": "string", "name": "_imageHash", "type": "string"}
                ],
                "name": "recordHealthCheck",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            },
            {
                "inputs": [{"internalType": "uint256", "name": "_plotId", "type": "uint256"}],
                "name": "isHealthy",
                "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
                "stateMutability": "view",
                "type": "function"
            }
        ]
        
        if self.contract_address:
            self.health_contract = self.web3.eth.contract(address=self.contract_address, abi=self.health_abi)
        else:
            print("Warning: HEALTH_CONTRACT_ADDRESS not set")
            self.health_contract = None

        # Admin Wallet (Wait for env vars)
        self.private_key = os.environ.get('PRIVATE_KEY')
        self.account_address = os.environ.get('WALLET_ADDRESS')

    def record_health_on_chain(self, plot_id, ndvi_score, image_hash="Qm..."):
        """
        Transactions to record health check on Polygon.
        ndvi_score should be 0-1000 (0.0 to 1.0)
        """
        if not self.health_contract or not self.private_key:
            return {"error": "Blockchain unconfigured"}

        try:
            # Scale NDVI integers (0.75 -> 750)
            scaled_ndvi = int(ndvi_score * 1000)
            
            # Build Transaction
            nonce = self.web3.eth.get_transaction_count(self.account_address)
            tx = self.health_contract.functions.recordHealthCheck(
                plot_id, 
                scaled_ndvi, 
                image_hash
            ).build_transaction({
                'chainId': 80002, # Amoy Testnet
                'gas': 2000000,
                'gasPrice': self.web3.to_wei('30', 'gwei'),
                'nonce': nonce,
            })
            
            # Sign & Send
            signed_tx = self.web3.eth.account.sign_transaction(tx, private_key=self.private_key)
            tx_hash = self.web3.eth.send_raw_transaction(signed_tx.rawTransaction)
            
            # Wait for receipt
            receipt = self.web3.eth.wait_for_transaction_receipt(tx_hash)
            
            return {
                "status": "Success",
                "tx_hash": self.web3.to_hex(tx_hash),
                "block": receipt['blockNumber']
            }
            
        except Exception as e:
            print(f"Blockchain Error: {e}")
            return {"error": str(e)}

    def verify_payment_eligibility(self, plot_id):
        """
        Check smart contract if plot is healthy
        """
        if not self.health_contract:
            return False
        try:
            return self.health_contract.functions.isHealthy(plot_id).call()
        except Exception as e:
            print(f"Contract Read Error: {e}")
            return False

blockchain_service = BlockchainService()
