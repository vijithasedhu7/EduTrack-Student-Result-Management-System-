const express = require('express');
const db      = require('../config/db');
const router  = express.Router();

// Validation helpers
const VALID_DEPTS = ['CSE', 'AI&ML', 'ECE', 'EEE', 'MECH', 'CIVIL'];

function validateStudent(body) {
  const { roll_no, name, email, dept, semester } = body;
  if (!roll_no || !name || !email || !dept || !semester)
    return 'roll_no, name, email, dept, and semester are required.';
  if (!VALID_DEPTS.includes(dept))
    return `dept must be one of: ${VALID_DEPTS.join(', ')}.`;
  const sem = parseInt(semester);
  if (isNaN(sem) || sem < 1 || sem > 8)
    return 'semester must be between 1 and 8.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email))
    return 'Invalid email format.';
  return null;
}

// ─── GET all students ─────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { dept, semester, search } = req.query;

    let query  = 'SELECT * FROM students WHERE 1=1';
    const params = [];

    if (dept)     { query += ' AND dept = ?';            params.push(dept); }
    if (semester) { query += ' AND semester = ?';        params.push(parseInt(semester)); }
    if (search)   { query += ' AND (name LIKE ? OR roll_no LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    query += ' ORDER BY roll_no ASC';

    const [students] = await db.query(query, params);
    return res.json({ success: true, count: students.length, students });
  } catch (err) {
    console.error('[GET /students]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch students.' });
  }
});

// ─── GET single student ───────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found.' });
    return res.json({ success: true, student: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch student.' });
  }
});

// ─── POST create student ──────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const err = validateStudent(req.body);
    if (err) return res.status(400).json({ success: false, message: err });

    const { roll_no, name, email, dept, semester } = req.body;

    const [dup] = await db.query('SELECT id FROM students WHERE roll_no = ? OR email = ?', [roll_no, email]);
    if (dup.length) return res.status(409).json({ success: false, message: 'Roll number or email already exists.' });

    const [result] = await db.query(
      'INSERT INTO students (roll_no, name, email, dept, semester) VALUES (?, ?, ?, ?, ?)',
      [roll_no.trim(), name.trim(), email.trim(), dept, parseInt(semester)]
    );

    const [created] = await db.query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Student added successfully.', student: created[0] });
  } catch (err) {
    console.error('[POST /students]', err);
    return res.status(500).json({ success: false, message: 'Failed to add student.' });
  }
});

// ─── PUT update student ───────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found.' });

    const existing = rows[0];

    const roll_no  = req.body.roll_no  || existing.roll_no;
    const name     = req.body.name     || existing.name;
    const email    = req.body.email    || existing.email;
    const dept     = req.body.dept     || existing.dept;
    const semester = req.body.semester ? parseInt(req.body.semester) : existing.semester;

    const err = validateStudent({ roll_no, name, email, dept, semester });
    if (err) return res.status(400).json({ success: false, message: err });

    await db.query(
      'UPDATE students SET roll_no=?, name=?, email=?, dept=?, semester=? WHERE id=?',
      [roll_no.trim(), name.trim(), email.trim(), dept, semester, req.params.id]
    );

    const [updated] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Student updated.', student: updated[0] });
  } catch (err) {
    console.error('[PUT /students/:id]', err);
    return res.status(500).json({ success: false, message: 'Failed to update student.' });
  }
});

// ─── DELETE student ───────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found.' });

    await db.query('DELETE FROM students WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Student deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete student.' });
  }
});

module.exports = router;
