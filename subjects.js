const express = require('express');
const db      = require('../config/db');
const router  = express.Router();

// GET all subjects
router.get('/', async (req, res) => {
  try {
    const { dept } = req.query;
    let query  = 'SELECT * FROM subjects WHERE 1=1';
    const params = [];
    if (dept) { query += ' AND dept = ?'; params.push(dept); }
    query += ' ORDER BY code ASC';
    const [subjects] = await db.query(query, params);
    return res.json({ success: true, subjects });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch subjects.' });
  }
});

// POST create subject
router.post('/', async (req, res) => {
  try {
    const { code, name, dept, credits = 3 } = req.body;
    if (!code || !name || !dept)
      return res.status(400).json({ success: false, message: 'code, name, and dept are required.' });

    const [dup] = await db.query('SELECT id FROM subjects WHERE code = ?', [code]);
    if (dup.length) return res.status(409).json({ success: false, message: 'Subject code already exists.' });

    const [result] = await db.query(
      'INSERT INTO subjects (code, name, dept, credits) VALUES (?, ?, ?, ?)',
      [code.trim(), name.trim(), dept, parseInt(credits) || 3]
    );
    const [created] = await db.query('SELECT * FROM subjects WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, message: 'Subject created.', subject: created[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create subject.' });
  }
});

// DELETE subject
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Subject deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete subject.' });
  }
});

module.exports = router;
