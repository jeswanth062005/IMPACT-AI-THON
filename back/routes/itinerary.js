const express = require('express');
const router = express.Router();
const { generateItinerary } = require('../planner/engine');

// POST /api/itinerary
router.post('/', (req, res) => {
    const { state, districts = [], interests = [], budget = 'Mid-range', days = 3 } = req.body;

    if (!state) {
        return res.status(400).json({ error: 'State is required' });
    }

    try {
        const itinerary = generateItinerary({
            state,
            districts,
            interests,
            budget,
            days: Math.min(Math.max(1, parseInt(days)), 15)
        });

        res.json({
            success: true,
            tripDetails: { state, districts, interests, budget, days },
            itinerary
        });
    } catch (err) {
        console.error('Itinerary generation error:', err);
        res.status(500).json({ error: 'Failed to generate itinerary' });
    }
});

module.exports = router;
