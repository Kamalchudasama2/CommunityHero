-- =======================================================================
-- PHASE 2: DATABASE SCHEMA SETUP
-- Target Database Engine: PostgreSQL 14+ / Cloud SQL
-- =======================================================================

CREATE TYPE issue_status AS ENUM ('submitted', 'verified', 'assigned', 'worker_en_route', 'resolved');
CREATE TYPE issue_category AS ENUM ('Pothole', 'Garbage', 'Water Leakage', 'Broken Streetlight', 'Drainage Blockage', 'Public Damage');
CREATE TYPE user_role AS ENUM ('citizen', 'authority', 'worker', 'moderator');
CREATE TYPE vote_type AS ENUM ('verify', 'reject');

-- 1. Departments Table
CREATE TABLE departments (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    admin_name VARCHAR(100) NOT NULL,
    active_workers INT DEFAULT 0,
    sla_target_hours INT NOT NULL,
    resolution_rate FLOAT DEFAULT 100.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users Table
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    role user_role DEFAULT 'citizen',
    points INT DEFAULT 0,
    reputation INT DEFAULT 100,
    badges TEXT[] DEFAULT '{}',
    solved_count INT DEFAULT 0,
    reported_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Reports Main Table
CREATE TABLE reports (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category issue_category NOT NULL,
    description TEXT NOT NULL,
    status issue_status DEFAULT 'submitted',
    severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    confidence FLOAT DEFAULT 0.0,
    department_id VARCHAR(50) REFERENCES departments(id),
    coordinates_lat DOUBLE PRECISION NOT NULL,
    coordinates_lng DOUBLE PRECISION NOT NULL,
    address_display VARCHAR(200),
    image_url TEXT NOT NULL,
    after_image_url TEXT,
    reporter_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    reporter_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    votes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    is_duplicate BOOLEAN DEFAULT FALSE,
    duplicate_of_id VARCHAR(50) REFERENCES reports(id) ON DELETE SET NULL,
    assigned_worker_id VARCHAR(50),
    estimated_resolution_time TIMESTAMP WITH TIME ZONE
);

-- 4. Workers Table
CREATE TABLE workers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department_code VARCHAR(10) NOT NULL REFERENCES departments(code),
    status VARCHAR(20) DEFAULT 'idle' CHECK (status IN ('idle', 'assigned', 'on_route', 'busy')),
    active_report_id VARCHAR(50) REFERENCES reports(id) ON DELETE SET NULL
);

-- 5. Verification Log (Moderation & Civic Voting)
CREATE TABLE verification_log (
    id VARCHAR(50) PRIMARY KEY,
    report_id VARCHAR(50) NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vote vote_type NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (report_id, user_id)
);

-- 6. Notifications Stream
CREATE TABLE notifications (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Predictive Risk Mapping Table
CREATE TABLE predictions (
    id VARCHAR(50) PRIMARY KEY,
    category issue_category NOT NULL,
    coordinates_lat DOUBLE PRECISION NOT NULL,
    coordinates_lng DOUBLE PRECISION NOT NULL,
    address_display VARCHAR(200),
    risk_score INT DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
    prediction_factors TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =======================================================================
-- INDEX CORES FOR LARGE-SCALE URBAN QUERIES
-- =======================================================================

-- Geospatial B-Tree Index for quick local range calculation
CREATE INDEX idx_reports_coordinates ON reports(coordinates_lat, coordinates_lng);
CREATE INDEX idx_predictions_coordinates ON predictions(coordinates_lat, coordinates_lng);

-- Composite Index for fast active reports tracking by department
CREATE INDEX idx_reports_dept_status ON reports(department_id, status);

-- Index for unique report voting lookups
CREATE INDEX idx_verification_vote ON verification_log(report_id, user_id);

-- Seeding critical index for active notifications
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
