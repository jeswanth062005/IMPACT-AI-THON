const express = require('express');
const router = express.Router();
const places = require('../data/places.json');

// GET /api/places?state=X&district=Y&interest=Z
router.get('/', (req, res) => {
    const { state, district, interest } = req.query;
    let result = [...places];

    if (state) {
        result = result.filter(p => p.state.toLowerCase() === state.toLowerCase());
    }
    if (district) {
        result = result.filter(p => p.district.toLowerCase() === district.toLowerCase());
    }
    if (interest) {
        result = result.filter(p => p.interests.some(i => i.toLowerCase() === interest.toLowerCase()));
    }

    // Sort by popularity
    result.sort((a, b) => b.popularityScore - a.popularityScore);
    res.json(result);
});

module.exports = router;
