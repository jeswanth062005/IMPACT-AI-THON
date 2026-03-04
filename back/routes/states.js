const express = require('express');
const router = express.Router();
const states = require('../data/states.json');

// GET /api/states - all states
router.get('/', (req, res) => {
    const { region } = req.query;
    if (region) {
        const filtered = states.filter(s => s.region.toLowerCase() === region.toLowerCase());
        return res.json(filtered);
    }
    res.json(states);
});

// GET /api/states/:id/districts
router.get('/:id/districts', (req, res) => {
    const state = states.find(s => s.id === req.params.id);
    if (!state) return res.status(404).json({ error: 'State not found' });
    res.json(state.districts);
});

module.exports = router;
