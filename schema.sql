-- ============================================================
-- Student Result Management System - Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_result_db;
USE student_result_db;

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id         INT          AUTO_INCREMENT PRIMARY KEY,
  roll_no    VARCHAR(20)  NOT NULL UNIQUE,
  name       VARCHAR(150) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  dept       VARCHAR(100) NOT NULL,
  semester   TINYINT      NOT NULL CHECK (semester BETWEEN 1 AND 8),
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_roll_no  (roll_no),
  INDEX idx_dept     (dept),
  INDEX idx_semester (semester)
);

-- Subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id      INT         AUTO_INCREMENT PRIMARY KEY,
  code    VARCHAR(20) NOT NULL UNIQUE,
  name    VARCHAR(150) NOT NULL,
  dept    VARCHAR(100) NOT NULL,
  credits TINYINT     NOT NULL DEFAULT 3,
  INDEX idx_dept (dept)
);

-- Results table
CREATE TABLE IF NOT EXISTS results (
  id          INT     AUTO_INCREMENT PRIMARY KEY,
  student_id  INT     NOT NULL,
  subject_id  INT     NOT NULL,
  semester    TINYINT NOT NULL,
  marks       DECIMAL(5,2) NOT NULL CHECK (marks BETWEEN 0 AND 100),
  grade       VARCHAR(5)   GENERATED ALWAYS AS (
    CASE
      WHEN marks >= 90 THEN 'O'
      WHEN marks >= 80 THEN 'A+'
      WHEN marks >= 70 THEN 'A'
      WHEN marks >= 60 THEN 'B+'
      WHEN marks >= 50 THEN 'B'
      WHEN marks >= 40 THEN 'C'
      ELSE                  'F'
    END
  ) STORED,
  grade_point DECIMAL(4,2) GENERATED ALWAYS AS (
    CASE
      WHEN marks >= 90 THEN 10.0
      WHEN marks >= 80 THEN  9.0
      WHEN marks >= 70 THEN  8.0
      WHEN marks >= 60 THEN  7.0
      WHEN marks >= 50 THEN  6.0
      WHEN marks >= 40 THEN  5.0
      ELSE                   0.0
    END
  ) STORED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_subject_sem (student_id, subject_id, semester),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  INDEX idx_student_id (student_id),
  INDEX idx_subject_id (subject_id),
  INDEX idx_semester   (semester)
);

-- ── Sample seed data ──────────────────────────────────────────────────────
INSERT IGNORE INTO subjects (code, name, dept, credits) VALUES
  ('CS101', 'Mathematics I',              'CSE', 4),
  ('CS102', 'Programming in C',           'CSE', 4),
  ('CS103', 'Digital Electronics',        'CSE', 3),
  ('CS201', 'Data Structures',            'CSE', 4),
  ('CS202', 'Object Oriented Programming','CSE', 3),
  ('CS203', 'Database Management Systems','CSE', 4),
  ('AI101', 'Introduction to AI',         'AI&ML', 4),
  ('AI102', 'Machine Learning',           'AI&ML', 4),
  ('AI103', 'Python for Data Science',    'AI&ML', 3);
