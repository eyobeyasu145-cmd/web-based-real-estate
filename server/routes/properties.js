const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/properties
// @desc    Create a new property listing
router.post('/', async (req, res) => {
  const { owner_id, title, description, property_type, status, price, location, city, image_url } = req.body;

  try {
    const queryText = `
      INSERT INTO properties (owner_id, title, description, property_type, status, price, location, city, image_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [
      owner_id || null,
      title,
      description || null,
      property_type || 'Office',
      status || 'pending',
      price,
      location,
      city || 'Addis Ababa',
      image_url || null
    ];
    const result = await pool.query(queryText, values);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error inserting property:', err.message);
    res.status(500).json({ error: err.message || 'Server error while creating property' });
  }
});

// @route   GET /api/properties
// @desc    Get all property listings
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM properties ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching properties:', err.message);
    res.status(500).json({ error: err.message || 'Server error while fetching properties' });
  }
});

module.exports = router;
