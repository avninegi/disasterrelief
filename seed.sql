-- ───────────────────────────────
-- DROP OLD TABLES (if exist)
-- ───────────────────────────────
DROP TABLE IF EXISTS zones;
DROP TABLE IF EXISTS edges;
DROP TABLE IF EXISTS aid_requests;

-- ───────────────────────────────
-- TABLE SCHEMA
-- ───────────────────────────────
CREATE TABLE zones (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    lat REAL NOT NULL,
    lon REAL NOT NULL
);

CREATE TABLE edges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_id INTEGER,
    target_id INTEGER,
    distance_km REAL,
    FOREIGN KEY(source_id) REFERENCES zones(id),
    FOREIGN KEY(target_id) REFERENCES zones(id)
);

CREATE TABLE aid_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zone_id INTEGER,
    resource_type TEXT,
    severity INTEGER,
    population INTEGER,
    last_aid_timestamp INTEGER,
    priority_score REAL,
    FOREIGN KEY(zone_id) REFERENCES zones(id)
);

-- ───────────────────────────────
-- SEED DATA (ZONES + EDGES)
-- ───────────────────────────────
INSERT INTO zones (id, name, lat, lon) VALUES
(1, 'HQ Depot',    28.6139, 77.2090),
(2, 'Gurugram',    28.4595, 77.0266),
(3, 'Noida',       28.5355, 77.3910),
(4, 'Faridabad',   28.4089, 77.3178),
(5, 'Ghaziabad',   28.6692, 77.4538);

INSERT INTO edges (source_id, target_id, distance_km) VALUES
(1,2,35),(2,1,35),
(1,3,25),(3,1,25),
(1,4,40),(4,1,40),
(1,5,45),(5,1,45),
(2,4,18),(4,2,18),
(3,5,22),(5,3,22),
(4,5,25),(5,4,25);
