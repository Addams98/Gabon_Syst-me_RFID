-- ============================================
-- RFID Bus Ticketing System - Database Schema
-- For Gabon Public Transportation
-- ============================================

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS bus_surveillance CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS card_renewals CASCADE;
DROP TABLE IF EXISTS cards CASCADE;
DROP TABLE IF EXISTS approval_requests CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS buses CASCADE;

-- ============================================
-- Users Table
-- Stores all system users (passengers, admins, drivers)
-- ============================================
CREATE TABLE users (
    -- Primary key - unique identifier for each user
    id SERIAL PRIMARY KEY,
    
    -- User authentication credentials
    email VARCHAR(255) UNIQUE NOT NULL, -- Unique email for login
    password_hash VARCHAR(255) NOT NULL, -- Hashed password for security
    
    -- Personal information
    first_name VARCHAR(100) NOT NULL, -- User's first name
    last_name VARCHAR(100) NOT NULL, -- User's last name
    phone_number VARCHAR(20) NOT NULL, -- Contact phone number
    date_of_birth DATE NOT NULL, -- Date of birth for age verification
    
    -- Address information
    address TEXT, -- Full residential address
    city VARCHAR(100), -- City of residence
    country VARCHAR(100) DEFAULT 'Gabon', -- Default country
    
    -- Document verification
    document_type VARCHAR(50), -- Type of ID (passport, national ID, etc.)
    document_number VARCHAR(100), -- Document identification number
    document_image_url TEXT, -- URL to uploaded document image
    
    -- User role and status
    role VARCHAR(20) DEFAULT 'passenger', -- Role: passenger, admin, driver
    status VARCHAR(20) DEFAULT 'pending', -- Status: pending, active, suspended
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Account creation date
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Last update date
    
    -- Constraints
    CONSTRAINT check_role CHECK (role IN ('passenger', 'admin', 'driver')),
    CONSTRAINT check_status CHECK (status IN ('pending', 'active', 'suspended', 'rejected'))
);

-- ============================================
-- Cards Table
-- Stores RFID card information linked to users
-- ============================================
CREATE TABLE cards (
    -- Primary key - unique identifier for each card
    id SERIAL PRIMARY KEY,
    
    -- Card unique identifier (RFID chip ID)
    card_number VARCHAR(50) UNIQUE NOT NULL, -- Unique RFID card number
    
    -- Link to user who owns the card
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, -- Foreign key to users table
    
    -- Card financial information
    balance DECIMAL(10, 2) DEFAULT 0.00, -- Current balance in XAF (Central African Franc)
    
    -- Card status management
    status VARCHAR(20) DEFAULT 'pending', -- Status: pending, active, blocked, lost, replaced
    is_blocked BOOLEAN DEFAULT FALSE, -- Quick check if card is blocked
    
    -- Lost card information
    reported_lost_at TIMESTAMP, -- Timestamp when card was reported lost
    lost_reason TEXT, -- Reason provided for reporting card as lost
    
    -- Card lifecycle dates
    issued_at TIMESTAMP, -- Date when card was issued to user
    expires_at TIMESTAMP, -- Card expiration date
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Card creation date
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Last update date
    
    -- Constraints
    CONSTRAINT check_card_status CHECK (status IN ('pending', 'active', 'blocked', 'lost', 'replaced'))
);

-- ============================================
-- Card Renewals Table
-- Tracks card renewal requests and history
-- ============================================
CREATE TABLE card_renewals (
    -- Primary key - unique identifier for each renewal
    id SERIAL PRIMARY KEY,
    
    -- Link to the old card being renewed
    old_card_id INTEGER REFERENCES cards(id) ON DELETE SET NULL, -- Reference to old card
    
    -- Link to the new replacement card
    new_card_id INTEGER REFERENCES cards(id) ON DELETE SET NULL, -- Reference to new card
    
    -- Link to user requesting renewal
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, -- User requesting renewal
    
    -- Renewal details
    reason TEXT NOT NULL, -- Reason for renewal (lost, damaged, expired)
    status VARCHAR(20) DEFAULT 'pending', -- Status: pending, approved, rejected, completed
    
    -- Admin approval information
    approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Admin who approved
    approved_at TIMESTAMP, -- Timestamp of approval
    rejection_reason TEXT, -- Reason if renewal was rejected
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Renewal request date
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Last update date
    
    -- Constraints
    CONSTRAINT check_renewal_status CHECK (status IN ('pending', 'approved', 'rejected', 'completed'))
);

-- ============================================
-- Transactions Table
-- Records all financial transactions (recharges, bus fares)
-- ============================================
CREATE TABLE transactions (
    -- Primary key - unique identifier for each transaction
    id SERIAL PRIMARY KEY,
    
    -- Link to card used for transaction
    card_id INTEGER REFERENCES cards(id) ON DELETE CASCADE, -- Card involved in transaction
    
    -- Link to user who owns the card
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, -- User making transaction
    
    -- Transaction details
    transaction_type VARCHAR(20) NOT NULL, -- Type: recharge, fare_payment, refund
    amount DECIMAL(10, 2) NOT NULL, -- Transaction amount in XAF
    
    -- Balance tracking
    balance_before DECIMAL(10, 2), -- Balance before transaction
    balance_after DECIMAL(10, 2), -- Balance after transaction
    
    -- Payment method for recharges
    payment_method VARCHAR(50), -- Method: airtel_money, mobile_money, bank_transfer, cash
    payment_reference VARCHAR(100), -- External payment reference number
    
    -- Transaction status
    status VARCHAR(20) DEFAULT 'completed', -- Status: pending, completed, failed, refunded
    
    -- Bus ride information (for fare payments)
    bus_id INTEGER REFERENCES buses(id) ON DELETE SET NULL, -- Bus where fare was paid
    route_info TEXT, -- Route information for the trip
    
    -- Transaction metadata
    description TEXT, -- Additional transaction details
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Transaction timestamp
    
    -- Constraints
    CONSTRAINT check_transaction_type CHECK (transaction_type IN ('recharge', 'fare_payment', 'refund', 'transfer')),
    CONSTRAINT check_transaction_status CHECK (status IN ('pending', 'completed', 'failed', 'refunded'))
);

-- ============================================
-- Approval Requests Table
-- Manages all admin approval workflows
-- ============================================
CREATE TABLE approval_requests (
    -- Primary key - unique identifier for each request
    id SERIAL PRIMARY KEY,
    
    -- Link to user who made the request
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, -- User requesting approval
    
    -- Request details
    request_type VARCHAR(50) NOT NULL, -- Type: account_registration, card_creation, card_renewal
    request_data JSONB, -- JSON data with request details
    
    -- Approval status
    status VARCHAR(20) DEFAULT 'pending', -- Status: pending, approved, rejected
    
    -- Admin review information
    reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Admin who reviewed
    reviewed_at TIMESTAMP, -- Review timestamp
    review_notes TEXT, -- Admin's notes or rejection reason
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Request creation date
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Last update date
    
    -- Constraints
    CONSTRAINT check_request_type CHECK (request_type IN ('account_registration', 'card_creation', 'card_renewal')),
    CONSTRAINT check_approval_status CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- ============================================
-- Buses Table
-- Information about buses in the fleet
-- ============================================
CREATE TABLE buses (
    -- Primary key - unique identifier for each bus
    id SERIAL PRIMARY KEY,
    
    -- Bus identification
    bus_number VARCHAR(50) UNIQUE NOT NULL, -- Bus identification number
    license_plate VARCHAR(50) UNIQUE NOT NULL, -- Vehicle license plate
    
    -- Bus specifications
    capacity INTEGER NOT NULL, -- Maximum passenger capacity
    model VARCHAR(100), -- Bus model/make
    
    -- Driver assignment
    driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Assigned driver
    
    -- Bus operational status
    status VARCHAR(20) DEFAULT 'active', -- Status: active, maintenance, inactive
    
    -- Route information
    assigned_route TEXT, -- Currently assigned route
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Bus registration date
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Last update date
    
    -- Constraints
    CONSTRAINT check_bus_status CHECK (status IN ('active', 'maintenance', 'inactive'))
);

-- ============================================
-- Bus Surveillance Table
-- Real-time tracking of passengers and bus operations
-- ============================================
CREATE TABLE bus_surveillance (
    -- Primary key - unique identifier for each surveillance record
    id SERIAL PRIMARY KEY,
    
    -- Link to bus being monitored
    bus_id INTEGER REFERENCES buses(id) ON DELETE CASCADE, -- Bus being tracked
    
    -- Passenger counting
    passenger_count INTEGER DEFAULT 0, -- Current number of passengers
    boarded_count INTEGER DEFAULT 0, -- Total passengers who boarded
    alighted_count INTEGER DEFAULT 0, -- Total passengers who alighted
    
    -- Trip information
    trip_start_time TIMESTAMP, -- When the trip started
    trip_end_time TIMESTAMP, -- When the trip ended
    route VARCHAR(255), -- Route taken
    
    -- RFID scan data
    scanned_cards JSONB, -- Array of card IDs scanned (for verification)
    
    -- Financial tracking
    fare_collected DECIMAL(10, 2) DEFAULT 0.00, -- Total fares collected for trip
    
    -- Location tracking
    current_location TEXT, -- Current GPS location
    
    -- Status
    status VARCHAR(20) DEFAULT 'in_progress', -- Status: in_progress, completed
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Record creation time
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Last update time
    
    -- Constraints
    CONSTRAINT check_surveillance_status CHECK (status IN ('in_progress', 'completed'))
);

-- ============================================
-- Indexes for Performance Optimization
-- ============================================

-- Users table indexes
CREATE INDEX idx_users_email ON users(email); -- Fast email lookup for login
CREATE INDEX idx_users_role ON users(role); -- Filter users by role
CREATE INDEX idx_users_status ON users(status); -- Filter users by status

-- Cards table indexes
CREATE INDEX idx_cards_user_id ON cards(user_id); -- Fast lookup of user's cards
CREATE INDEX idx_cards_card_number ON cards(card_number); -- Fast card number lookup
CREATE INDEX idx_cards_status ON cards(status); -- Filter cards by status

-- Transactions table indexes
CREATE INDEX idx_transactions_card_id ON transactions(card_id); -- Get card's transaction history
CREATE INDEX idx_transactions_user_id ON transactions(user_id); -- Get user's transaction history
CREATE INDEX idx_transactions_created_at ON transactions(created_at); -- Time-based queries
CREATE INDEX idx_transactions_type ON transactions(transaction_type); -- Filter by transaction type

-- Approval requests indexes
CREATE INDEX idx_approval_requests_user_id ON approval_requests(user_id); -- User's requests
CREATE INDEX idx_approval_requests_status ON approval_requests(status); -- Pending approvals
CREATE INDEX idx_approval_requests_type ON approval_requests(request_type); -- Filter by type

-- Bus surveillance indexes
CREATE INDEX idx_bus_surveillance_bus_id ON bus_surveillance(bus_id); -- Get bus surveillance history
CREATE INDEX idx_bus_surveillance_created_at ON bus_surveillance(created_at); -- Time-based queries

-- ============================================
-- Functions and Triggers
-- ============================================

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    -- Set the updated_at column to the current timestamp
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on users table
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to automatically update updated_at on cards table
CREATE TRIGGER update_cards_updated_at
    BEFORE UPDATE ON cards
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to automatically update updated_at on card_renewals table
CREATE TRIGGER update_card_renewals_updated_at
    BEFORE UPDATE ON card_renewals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to automatically update updated_at on approval_requests table
CREATE TRIGGER update_approval_requests_updated_at
    BEFORE UPDATE ON approval_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to automatically update updated_at on buses table
CREATE TRIGGER update_buses_updated_at
    BEFORE UPDATE ON buses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to automatically update updated_at on bus_surveillance table
CREATE TRIGGER update_bus_surveillance_updated_at
    BEFORE UPDATE ON bus_surveillance
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Initial Data (Optional)
-- ============================================

-- Insert default admin user (password: Admin@123 - hashed with bcrypt)
-- Note: In production, change this password immediately
INSERT INTO users (email, password_hash, first_name, last_name, phone_number, date_of_birth, role, status)
VALUES (
    'admin@gabonbus.com', -- Admin email
    '$2b$10$rZvzXfJYnT2QqKqXLbvGUO8vKVQxZD7lQXF4zXQJQjKjF8NvZFY3O', -- Hashed password
    'System', -- First name
    'Administrator', -- Last name
    '+24100000000', -- Phone number
    '1990-01-01', -- Date of birth
    'admin', -- Role
    'active' -- Status
);

-- ============================================
-- Views for Reporting
-- ============================================

-- View for daily transaction summary
CREATE OR REPLACE VIEW daily_transaction_summary AS
SELECT 
    DATE(created_at) as transaction_date, -- Date of transactions
    COUNT(*) as total_transactions, -- Total number of transactions
    SUM(CASE WHEN transaction_type = 'recharge' THEN amount ELSE 0 END) as total_recharges, -- Total recharge amount
    SUM(CASE WHEN transaction_type = 'fare_payment' THEN amount ELSE 0 END) as total_fare_payments, -- Total fare payments
    SUM(amount) as total_revenue -- Total revenue for the day
FROM transactions
WHERE status = 'completed' -- Only count completed transactions
GROUP BY DATE(created_at) -- Group by date
ORDER BY transaction_date DESC; -- Most recent first

-- View for user card summary
CREATE OR REPLACE VIEW user_card_summary AS
SELECT 
    u.id as user_id, -- User ID
    u.email, -- User email
    u.first_name, -- User first name
    u.last_name, -- User last name
    COUNT(c.id) as total_cards, -- Total cards owned
    SUM(c.balance) as total_balance, -- Total balance across all cards
    COUNT(CASE WHEN c.status = 'active' THEN 1 END) as active_cards, -- Number of active cards
    COUNT(CASE WHEN c.status = 'blocked' THEN 1 END) as blocked_cards, -- Number of blocked cards
    COUNT(CASE WHEN c.status = 'lost' THEN 1 END) as lost_cards -- Number of lost cards
FROM users u
LEFT JOIN cards c ON u.id = c.user_id -- Join with cards
GROUP BY u.id, u.email, u.first_name, u.last_name; -- Group by user

-- ============================================
-- Grant Permissions (adjust based on your setup)
-- ============================================

-- Grant necessary permissions to application user
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO your_app_user;
