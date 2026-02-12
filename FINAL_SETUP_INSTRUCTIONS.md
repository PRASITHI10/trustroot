# TrustRoot Project - Final Setup Instructions

Your TrustRoot Blue Carbon MRV Platform is ready! 
Follow these steps to run the complete system.

## 1. Backend Setup
The backend handles satellite data (GEE) and blockchain logic.

```bash
cd "/Users/sanjeeviutchav/btechalysyis /TrustRoot/backend"

# If venv is not set up:
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the API
python app.py
```
*Backend runs on: http://localhost:5000*

## 2. Frontend Setup
The Interface for Guardians, Corporate, and Admin.

```bash
cd "/Users/sanjeeviutchav/btechalysyis /TrustRoot/frontend"

# Install dependencies (if not done)
npm install

# Run the Development Server
npm run dev
```
*Frontend runs on: http://localhost:5173* (or similar port shown in terminal)

## 3. Configuration Notes
- **Google Earth Engine**: The code expects GEE auth. Run `earthengine authenticate` in your terminal if you haven't, or set `EE_SERVICE_ACCOUNT` path in `.env`.
- **Blockchain**: Configured for Polygon Amoy Testnet. You can set `PRIVATE_KEY` in `.env` for real transactions.
- **Database**: PostgreSQL schema is in `database/schema.sql`.

## 4. Demo Walkthrough
1. **Home**: Go to localhost:5173.
2. **Guardian**: Click "Guardian". Upload a photo (mock upload). Check "Map" tab for satellite view.
3. **Corporate**: Click "Corporate". View "Live Monitoring" and "Impact Overview".
4. **Admin**: Click "Admin". View "Plot Management" table.

## Troubleshooting
- **Backend Install Fails**: Ensure you are using a compatible Python version (3.10-3.12 recommended, 3.13 supported via psycopg 3).
- **Map Not Loading**: It uses a placeholder token. For real maps, set `VITE_MAPBOX_TOKEN` in frontend `.env`.

Enjoy your Hackathon Demo! 🚀
