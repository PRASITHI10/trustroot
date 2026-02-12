-- TrustRoot Database Schema

-- Clear existing tables if any (for development reset, be careful in production!)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS health_checks CASCADE;
DROP TABLE IF EXISTS guardians CASCADE;
DROP TABLE IF EXISTS plots CASCADE;

-- 1. Guardians Table
-- Stores information about local protectors (fishermen/community members)
CREATE TABLE guardians (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    wallet_address VARCHAR(42) NOT NULL UNIQUE,  -- Ethereum address (0x...)
    phone VARCHAR(15),
    kyc_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Plots Table
-- Registers mangrove plots with their coordinates and assigned guardian
CREATE TABLE plots (
    id SERIAL PRIMARY KEY,
    coordinates JSON NOT NULL, -- GeoJSON or coordinate points array
    guardian_id INT REFERENCES guardians(id),
    status VARCHAR(20) DEFAULT 'Active', -- 'Healthy', 'At Risk', 'Inactive'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Health Checks Table
-- Stores periodic satellite monitoring results
CREATE TABLE health_checks (
    id SERIAL PRIMARY KEY,
    plot_id INT REFERENCES plots(id),
    ndvi_score DECIMAL(4,3) NOT NULL, -- -1.000 to 1.000
    satellite_image_hash VARCHAR(64), -- IPFS hash of the image
    blockchain_tx_hash VARCHAR(66),   -- Transaction hash on Polygon
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Payments Table
-- Records payments made to guardians
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    guardian_id INT REFERENCES guardians(id),
    amount DECIMAL(10,2) NOT NULL,
    plot_id INT REFERENCES plots(id),
    tx_hash VARCHAR(66) NOT NULL UNIQUE,
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Initial Mock Data (Optional, for testing)
INSERT INTO guardians (name, wallet_address, phone, kyc_verified) VALUES 
('Ravi Kumar', '0x1234567890123456789012345678901234567890', '+919876543210', TRUE),
('Lakshmi Devi', '0x0987654321098765432109876543210987654321', '+919876543211', TRUE);

INSERT INTO plots (coordinates, guardian_id, status) VALUES
('{"lat": 11.4, "lon": 79.8}', 1, 'Healthy'),
('{"lat": 11.5, "lon": 79.9}', 2, 'At Risk');
