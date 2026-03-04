const express = require('express');
const router = express.Router();
const hotels = require('../data/hotels.json');

// GET /api/hotels?state=X&district=Y&budget=Z
router.get('/', (req, res) => {
    const { state, district, budget } = req.query;
    let result = [...hotels];

    if (state) result = result.filter(h => h.state.toLowerCase() === state.toLowerCase());
    if (district) result = result.filter(h => h.district.toLowerCase() === district.toLowerCase());
    if (budget) result = result.filter(h => h.budget.toLowerCase() === budget.toLowerCase());

    result.sort((a, b) => b.rating - a.rating);
    res.json(result);
});

module.exports = router;
