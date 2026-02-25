# prasi test commit
from flask import Flask, jsonify, request
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Import Services
from services.satellite_service import satellite_service
from services.blockchain_service import blockchain_service

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Mock Database (In-memory for prototype phase if DB not connected)
plots_db = [
    {"id": 1, "lat": 11.41, "lon": 79.79, "name": "Pichavaram Plot A"},
    {"id": 2, "lat": 11.42, "lon": 79.80, "name": "Pichavaram Plot B"},
]

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "status": "success",
        "message": "TrustRoot Backend API v1.0",
        "services": {
            "satellite": "Active",
            "blockchain": "Active" if blockchain_service.health_contract else "Config Required"
        }
    })

# --- SATELLITE ENDPOINTS ---

@app.route('/api/satellite/check', methods=['POST'])
def trigger_health_check():
    """
    Triggers a satellite data fetch for a specific plot.
    Payload: { "plot_id": 1 }
    """
    data = request.json
    plot_id = data.get('plot_id')
    
    # Find plot coordinates (Mock DB lookup)
    plot = next((p for p in plots_db if p["id"] == plot_id), None)
    if not plot:
        return jsonify({"error": "Plot not found"}), 404

    # Fetch Satellite Data
    result = satellite_service.get_ndvi_data(plot['lat'], plot['lon'])
    
    if "error" in result:
        return jsonify(result), 500

    # In a full flow, we would save to DB here
    
    return jsonify({
        "plot_id": plot_id,
        "health_data": result,
        "message": "Health check completed successfully"
    })

# --- BLOCKCHAIN ENDPOINTS ---

@app.route('/api/blockchain/record', methods=['POST'])
def record_on_chain():
    """
    Records a health check result to the blockchain.
    Payload: { "plot_id": 1, "ndvi": 0.78 }
    """
    data = request.json
    plot_id = data.get('plot_id')
    ndvi = data.get('ndvi')
    
    # Call Blockchain Service
    tx_result = blockchain_service.record_health_on_chain(plot_id, ndvi)
    
    return jsonify(tx_result)

@app.route('/api/blockchain/verify/<int:plot_id>', methods=['GET'])
def verify_plot_health(plot_id):
    """
    Checks if a plot is healthy according to the smart contract.
    """
    is_healthy = blockchain_service.verify_payment_eligibility(plot_id)
    return jsonify({
        "plot_id": plot_id,
        "is_healthy_on_chain": is_healthy
    })

# --- MOCK DATA ENDPOINTS ---
@app.route('/api/plots', methods=['GET'])
def get_plots():
    return jsonify(plots_db)

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
