# Community Hero — Database Entity-Relationship Spec (PostgreSQL)

This document outlines the relational database architecture for the **Community Hero** ecosystem. It maps directly to `/database/schema.sql` and `/backend/models.py`.

---

## 1. Entity-Relationship Diagram (Mermaid)

The following diagram specifies the seven core relational tables, their respective primary/foreign keys, and data relationships.

```mermaid
erDiagram
    %% --- Entity Definitions ---
    
    DEPARTMENTS {
        VARCHAR_50 id PK
        VARCHAR_100 name UNIQUE
        VARCHAR_10 code UNIQUE "FK target for Workers"
        VARCHAR_100 admin_name
        INTEGER active_workers "Default 0"
        INTEGER sla_target_hours
        DOUBLE_PRECISION resolution_rate "Default 100.0"
        TIMESTAMP_TZ created_at
    }
    
    USERS {
        VARCHAR_50 id PK
        VARCHAR_100 name
        VARCHAR_150 email UNIQUE
        user_role role "Default: citizen"
        INTEGER points "Default 0"
        INTEGER reputation "Default 100"
        TEXT_ARRAY badges "Default {}"
        INTEGER solved_count "Default 0"
        INTEGER reported_count "Default 0"
        TIMESTAMP_TZ created_at
    }
    
    REPORTS {
        VARCHAR_50 id PK
        VARCHAR_150 title
        issue_category category
        TEXT description
        issue_status status "Default: submitted"
        VARCHAR_20 severity "low, medium, high, critical"
        DOUBLE_PRECISION confidence "Default 0.0"
        VARCHAR_50 department_id FK "References departments.id"
        DOUBLE_PRECISION coordinates_lat
        DOUBLE_PRECISION coordinates_lng
        VARCHAR_200 address_display
        TEXT image_url
        TEXT after_image_url "Nullable"
        VARCHAR_50 reporter_id FK "References users.id"
        VARCHAR_100 reporter_name
        TIMESTAMP_TZ created_at
        TIMESTAMP_TZ updated_at
        INTEGER votes_count "Default 0"
        INTEGER comments_count "Default 0"
        BOOLEAN is_duplicate "Default FALSE"
        VARCHAR_50 duplicate_of_id FK "References reports.id"
        VARCHAR_50 assigned_worker_id "Nullable"
        TIMESTAMP_TZ estimated_resolution_time "Nullable"
    }
    
    WORKERS {
        VARCHAR_50 id PK
        VARCHAR_100 name
        VARCHAR_10 department_code FK "References departments.code"
        VARCHAR_20 status "idle, assigned, on_route, busy"
        VARCHAR_50 active_report_id FK "References reports.id"
    }
    
    VERIFICATION_LOG {
        VARCHAR_50 id PK
        VARCHAR_50 report_id FK "References reports.id (ON DELETE CASCADE)"
        VARCHAR_50 user_id FK "References users.id (ON DELETE CASCADE)"
        vote_type vote "verify, reject"
        TEXT notes "Nullable text annotations"
        TIMESTAMP_TZ created_at
    }
    
    NOTIFICATIONS {
        VARCHAR_50 id PK
        VARCHAR_50 user_id FK "References users.id (ON DELETE CASCADE)"
        VARCHAR_150 title
        TEXT message
        BOOLEAN is_read "Default FALSE"
        TIMESTAMP_TZ created_at
    }
    
    PREDICTIONS {
        VARCHAR_50 id PK
        issue_category category
        DOUBLE_PRECISION coordinates_lat
        DOUBLE_PRECISION coordinates_lng
        VARCHAR_200 address_display
        INTEGER risk_score "0 to 100"
        TEXT_ARRAY prediction_factors
        TIMESTAMP_TZ created_at
    }

    %% --- Relationship Definitions ---

    DEPARTMENTS ||--o{ REPORTS : "manages"
    USERS ||--o{ REPORTS : "reports"
    USERS ||--o{ VERIFICATION_LOG : "casts"
    USERS ||--o{ NOTIFICATIONS : "receives"
    REPORTS ||--o{ VERIFICATION_LOG : "undergoes"
    REPORTS ||--o{ WORKERS : "causes"
    DEPARTMENTS ||--o{ WORKERS : "employs"
    REPORTS |o--o| REPORTS : "duplicates"
```

---

## 2. Table Schemas & Relational Mapping

### A. Core Master-Data Tables

1. **`departments`**: Repositories representing local municipal and utility corporations (e.g., Water & Sanitation, Roads Department).
   * Primary Key: `id` (e.g., `dept-water`)
   * Unique Keys: `name` (fully qualified name), `code` (shorthand classification, e.g., `WATER`, `ROADS` used in routing).
2. **`users`**: Civic identity database tracking participants (Citizens, Moderators, Public Authorities, Field Workers) alongside gamified reputation mechanics.
   * Primary Key: `id` (e.g., `user-1`)
   * Unique Key: `email`
   * Attributes: `role` (Custom PostgreSQL Enum: `citizen`, `authority`, `worker`, `moderator`). `points` & `reputation` track automated reward algorithms.

### B. Core Transactional Tables

3. **`reports`**: Central storage for infrastructure issues reported manually by residents.
   * Primary Key: `id` (e.g., `rep-8321`)
   * Foreign Keys:
     * `department_id` references `departments(id)`: Classifies the assigned municipal solver department.
     * `reporter_id` references `users(id)` (ON DELETE SET NULL): Tracks user responsibility.
     * `duplicate_of_id` references `reports(id)` (ON DELETE SET NULL): Soft relation self-referential tree structure resolving multi-report splits.
   * Spatial Fields: Double-precision coordinates (`coordinates_lat`, `coordinates_lng`) enabling instant lookup on maps.
4. **`workers`**: Active municipal crew registry, listening to dispatched issues.
   * Primary Key: `id`
   * Foreign Key: `department_code` references `departments(code)` (associates field agents with parent service providers).
   * Foreign Key: `active_report_id` references `reports(id)` (ON DELETE SET NULL).
5. **`verification_log`**: Double-entry civic verification logging. Stores citizen voting data preventing spam and ensuring crowd consensus.
   * Composite Unique Constraint: `(report_id, user_id)` (strictly prevents a user from rating an alert multiple times).
   * Foreign Keys: `report_id` references `reports(id)`, `user_id` references `users(id)` (both cascading delete).
6. **`notifications`**: Live messaging and alerts dispatched to subscribers.
   * Foreign Key: `user_id` references `users(id)` (cascading delete).
7. **`predictions`**: AI-generated wear-and-tear coordinates. Independent entities mapped in real-time alongside manual issues without parent relational dependencies.

---

## 3. Database Indexes

To guarantee sub-second execution speeds for geo-spatial queries or complex data slicing, five distinct indices are deployed:

| Index Name | Target Table | Type | Target columns | Operational Benefit |
| :--- | :--- | :--- | :--- | :--- |
| `idx_reports_coordinates` | `reports` | B-Tree | `(coordinates_lat, coordinates_lng)` | Speeds up distance queries (e.g., 100m duplicate radius logic). |
| `idx_predictions_coordinates` | `predictions` | B-Tree | `(coordinates_lat, coordinates_lng)` | Optimizes GIS mapping queries for wear estimates. |
| `idx_reports_dept_status` | `reports` | Composite B-Tree | `(department_id, status)` | Fast dashboard loading for departments tracking outstanding SLA tickets. |
| `idx_verification_vote` | `verification_log`| Composite B-Tree | `(report_id, user_id)` | Accelerates voting unique-lock calculations and reviews. |
| `idx_notifications_user` | `notifications` | Composite B-Tree | `(user_id, is_read)` | Zero-latency notification loading. |
