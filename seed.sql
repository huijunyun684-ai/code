-- Admin User (Inssa)
INSERT OR IGNORE INTO users (email, name, role, grade) VALUES 
('huijunyun684@gmail.com', 'Inssa Admin', 'admin', 0);

-- Sample Common Event
INSERT OR IGNORE INTO events (title, start_date, end_date, type, is_official, description) VALUES
('School Festival', '2025-05-15T09:00:00', '2025-05-16T17:00:00', 'common', 1, 'Annual School Festival');

-- Sample Grade 3 Event (Mock Exam)
INSERT OR IGNORE INTO events (title, start_date, type, target_grade, is_official, description) VALUES
('Mock Exam (June)', '2025-06-04T08:40:00', 'grade', 3, 1, 'National Mock Exam for 3rd Grade');
