const express = require('express');
const router = express.Router();
const restaurants = require('../data/restaurants.json');

// GET /api/restaurants?state=X&district=Y&budget=Z
router.get('/', (req, res) => {
    const { state, district, budget } = req.query;
    let result = [...restaurants];

    if (state) result = result.filter(r => r.state.toLowerCase() === state.toLowerCase());
    if (district) result = result.filter(r => r.district.toLowerCase() === district.toLowerCase());
    if (budget) result = result.filter(r => r.budget.toLowerCase() === budget.toLowerCase());

    result.sort((a, b) => b.rating - a.rating);
    res.json(result);
});

module.exports = router;
