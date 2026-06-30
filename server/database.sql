-- Create Users Table (Handles Admins, Agents, Owners, and Tenants)
CREATE TABLE Users (
    user_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('Admin', 'Agent', 'Owner', 'Tenant')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Properties Table
CREATE TABLE Properties (
    property_id SERIAL PRIMARY KEY,
    owner_id INTEGER REFERENCES Users(user_id) ON DELETE CASCADE,
    agent_id INTEGER REFERENCES Users(user_id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    address VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Available' CHECK (status IN ('Available', 'Rented', 'Under Maintenance')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Leases Table (Links Tenants to Properties)
CREATE TABLE Leases (
    lease_id SERIAL PRIMARY KEY,
    property_id INTEGER REFERENCES Properties(property_id) ON DELETE CASCADE,
    tenant_id INTEGER REFERENCES Users(user_id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    rent_amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Terminated', 'Expired')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast property status filtering (Available vs Rented)
CREATE INDEX idx_properties_status ON Properties(status);

-- Index for location-based searches
CREATE INDEX idx_properties_location ON Properties(address);

-- Composite index for price filtering within specific locations
CREATE INDEX idx_properties_location_price ON Properties(address, price);

ALTER TABLE Properties SET (
    autovacuum_vacuum_scale_factor = 0.10, -- Trigger vacuum when 10% of rows change
    autovacuum_vacuum_threshold = 50       -- Plus an additional 50 rows
);

-- Create Payments Table to track rent collections
CREATE TABLE Payments (
    payment_id SERIAL PRIMARY KEY,
    lease_id INTEGER REFERENCES Leases(lease_id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('Bank Transfer', 'Cash', 'Mobile Money', 'Cheque')),
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed', 'Failed'))
);

-- Create MaintenanceRequests Table for Tenants and Agents
CREATE TABLE MaintenanceRequests (
    request_id SERIAL PRIMARY KEY,
    property_id INTEGER REFERENCES Properties(property_id) ON DELETE CASCADE,
    tenant_id INTEGER REFERENCES Users(user_id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    priority VARCHAR(50) DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Emergency')),
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Resolved')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step A: Create the function that modifies the property status
CREATE OR REPLACE FUNCTION auto_rent_property()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE Properties
    SET status = 'Rented'
    WHERE property_id = NEW.property_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step B: Link the function to the Leases table
CREATE TRIGGER trigger_on_lease_signed
AFTER INSERT ON Leases
FOR EACH ROW
EXECUTE FUNCTION auto_rent_property();

-- Sample Seed Data
-- 1. Insert the users first (if they aren't already there)
INSERT INTO Users (first_name, last_name, email, password_hash, role) VALUES
('Abebe', 'Balcha', 'admin@vitafirm.com', 'hash1', 'Admin'),
('Almaz', 'Ayana', 'almaz.agent@vitafirm.com', 'hash2', 'Agent'),
('Dawit', 'Kebede', 'dawit.owner@gmail.com', 'hash3', 'Owner'),
('Helen', 'Tadesse', 'helen.tenant@gmail.com', 'hash4', 'Tenant')
ON CONFLICT (email) DO NOTHING;

-- 2. Insert a property linked to Dawit (Owner) and Almaz (Agent)
INSERT INTO Properties (owner_id, agent_id, title, description, address, price, status) 
VALUES (
    (SELECT user_id FROM Users WHERE email = 'dawit.owner@gmail.com'),
    (SELECT user_id FROM Users WHERE email = 'almaz.agent@vitafirm.com'),
    'Luxury 3-Bedroom Apartment', 
    'Spacious apartment located in downtown Bole.', 
    'Bole, Addis Ababa', 
    45000.00, 
    'Available'
);
