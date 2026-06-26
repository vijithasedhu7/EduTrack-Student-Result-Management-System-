const express = require('express');
const db      = require('../config/db');
const router  = express.Router();

// ─── GET results for a student ────────────────────────────────────────────
router.get('/student/:studentId', async (req, res) => {
  try {
    const [results] = await db.query(`
      SELECT r.*, s.code AS subject_code, s.name AS subject_name, s.credits
      FROM   results r
      JOIN   subjects s ON s.id = r.subject_id
      WHERE  r.student_id = ?
      ORDER  BY r.semester, s.code
    `, [req.params.studentId]);

    return res.json({ success: true, count: results.length, results });
  } catch (err) {
    console.error('[GET /results/student/:id]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch results.' });
  }
});

// ─── GET performance report for a student ────────────────────────────────
// Returns SGPA per semester and overall CGPA
router.get('/report/:studentId', async (req, res) => {
  try {
    const [student] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.studentId]);
    if (!student.length) return res.status(404).json({ success: false, message: 'Student not found.' });

    // Per-semester SGPA using weighted grade points
    const [semReport] = await db.query(`
      SELECT
        r.semester,
        COUNT(r.id)                                               AS subjects_count,
        SUM(s.credits)                                            AS total_credits,
        ROUND(SUM(r.grade_point * s.credits) / SUM(s.credits), 2) AS sgpa,
        ROUND(AVG(r.marks), 2)                                    AS avg_marks,
        MAX(r.marks)                                              AS highest_marks,
        MIN(r.marks)                                              AS lowest_marks,
        SUM(CASE WHEN r.grade = 'F' THEN 1 ELSE 0 END)          AS failed_subjects
      FROM   results r
      JOIN   subjects s ON s.id = r.subject_id
      WHERE  r.student_id = ?
      GROUP  BY r.semester
      ORDER  BY r.semester
    `, [req.params.studentId]);

    // Overall CGPA
    const [cgpaRow] = await db.query(`
      SELECT ROUND(SUM(r.grade_point * s.credits) / SUM(s.credits), 2) AS cgpa
      FROM   results r
      JOIN   subjects s ON s.id = r.subject_id
      WHERE  r.student_id = ?
    `, [req.params.studentId]);

    return res.json({
      success   : true,
      student   : student[0],
      semester_report: semReport,
      cgpa      : cgpaRow[0].cgpa || 0,
    });
  } catch (err) {
    console.error('[GET /results/report/:id]', err);
    return res.status(500).json({ success: false, message: 'Failed to generate report.' });
  }
});

// ─── GET class topper / rank list ─────────────────────────────────────────
router.get('/rankings', async (req, res) => {
  try {
    const { dept, semester } = req.query;

    let query = `
      SELECT
        st.id, st.roll_no, st.name, st.dept, st.semester,
        ROUND(SUM(r.grade_point * s.credits) / SUM(s.credits), 2) AS cgpa,
        ROUND(AVG(r.marks), 2)                                     AS avg_marks,
        COUNT(r.id)                                                AS subjects_count
      FROM   students st
      JOIN   results r  ON r.student_id = st.id
      JOIN   subjects s ON s.id = r.subject_id
      WHERE  1=1
    `;
    const params = [];

    if (dept)     { query += ' AND st.dept = ?';     params.push(dept); }
    if (semester) { query += ' AND r.semester = ?';  params.push(parseInt(semester)); }

    query += ' GROUP BY st.id ORDER BY cgpa DESC, avg_marks DESC LIMIT 50';

    const [rankings] = await db.query(query, params);

    // Add rank numbers
    const ranked = rankings.map((r, i) => ({ ...r, rank: i + 1 }));

    return res.json({ success: true, rankings: ranked });
  } catch (err) {
    console.error('[GET /results/rankings]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch rankings.' });
  }
});

// ─── POST add/update a result ─────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { student_id, subject_id, semester, marks } = req.body;

    if (!student_id || !subject_id || !semester || marks === undefined)
      return res.status(400).json({ success: false, message: 'student_id, subject_id, semester, and marks are required.' });

    const marksNum = parseFloat(marks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100)
      return res.status(400).json({ success: false, message: 'Marks must be between 0 and 100.' });

    const semNum = parseInt(semester);
    if (isNaN(semNum) || semNum < 1 || semNum > 8)
      return res.status(400).json({ success: false, message: 'Semester must be 1–8.' });

    // Check student & subject exist
    const [[stRow]] = await db.query('SELECT id FROM students WHERE id = ?', [student_id]);
    if (!stRow) return res.status(404).json({ success: false, message: 'Student not found.' });

    const [[subRow]] = await db.query('SELECT id FROM subjects WHERE id = ?', [subject_id]);
    if (!subRow) return res.status(404).json({ success: false, message: 'Subject not found.' });

    // Upsert (insert or update if already exists)
    await db.query(`
      INSERT INTO results (student_id, subject_id, semester, marks)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE marks = VALUES(marks), updated_at = CURRENT_TIMESTAMP
    `, [student_id, subject_id, semNum, marksNum]);

    const [saved] = await db.query(`
      SELECT r.*, s.code AS subject_code, s.name AS subject_name
      FROM results r JOIN subjects s ON s.id = r.subject_id
      WHERE r.student_id = ? AND r.subject_id = ? AND r.semester = ?
    `, [student_id, subject_id, semNum]);

    return res.status(201).json({ success: true, message: 'Result saved.', result: saved[0] });
  } catch (err) {
    console.error('[POST /results]', err);
    return res.status(500).json({ success: false, message: 'Failed to save result.' });
  }
});

// ─── DELETE a result ──────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id FROM results WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Result not found.' });

    await db.query('DELETE FROM results WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Result deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete result.' });
  }
});

module.exports = router;
