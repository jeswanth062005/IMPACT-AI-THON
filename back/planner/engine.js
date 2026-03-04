const places = require('../data/places.json');
const hotels = require('../data/hotels.json');
const restaurants = require('../data/restaurants.json');

const budgetMap = {
    'Budget': ['Budget'],
    'Mid-range': ['Budget', 'Mid-range'],
    'Luxury': ['Budget', 'Mid-range', 'Luxury']
};

const dayMessages = [
    "I've kept Day 1 relaxed so you can settle in comfortably 😊",
    "Day 2 brings the most iconic highlights of the region — enjoy! 🌟",
    "Today we explore hidden cultural gems in the area 🎭",
    "A perfect blend of adventure and leisure today! 📸",
    "I've saved some truly special experiences for today ✨",
    "An easy-going day to recharge — go at your own pace ☀️",
    "Immerse yourself in local flavours and traditions today 🍛",
    "Nature and history come together beautifully today 🌿",
    "One of the best days I've planned — full of surprises! 🎉",
    "Every new sight feels more magical than the last 🌈",
];

const interestMessages = {
    'Adventure': "Chosen for the thrill-seeker in you! 🧗",
    'Nature': "Nature lovers will be in paradise here 🌿",
    'Spiritual': "A deeply peaceful experience awaits 🙏",
    'Food': "Your taste buds are in for a treat 🍛",
    'Shopping': "A shopper's paradise awaits 🛍️",
    'Fun & Entertainment': "Pure joy and fun ahead! 🎉"
};

function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
}

function getStatePlaces(state, districts, interests) {
    const s = state.toLowerCase();

    // STRICT district filtering: when a district is selected, NEVER leave it
    if (districts.length > 0) {
        // District + interest match
        if (interests.length > 0) {
            const r = places.filter(p =>
                p.state.toLowerCase() === s &&
                districts.some(d => d.toLowerCase() === p.district.toLowerCase()) &&
                p.interests.some(i => interests.includes(i))
            );
            if (r.length >= 2) return r;
        }
        // District only (all interests) — strictly within district, no state fallback
        return places.filter(p =>
            p.state.toLowerCase() === s &&
            districts.some(d => d.toLowerCase() === p.district.toLowerCase())
        );
    }

    // No district selected — filter by state + interest
    if (interests.length > 0) {
        const r = places.filter(p =>
            p.state.toLowerCase() === s &&
            p.interests.some(i => interests.includes(i))
        );
        if (r.length >= 2) return r;
    }

    // No district, no interest match — return all state places
    return places.filter(p => p.state.toLowerCase() === s);
}

function getStateHotels(state, districts, allowedBudgets) {
    const s = state.toLowerCase();

    // STRICT district filtering: when a district is selected, NEVER leave it
    if (districts.length > 0) {
        // District + budget match
        const r = hotels.filter(h =>
            h.state.toLowerCase() === s &&
            districts.some(d => d.toLowerCase() === h.district.toLowerCase()) &&
            allowedBudgets.includes(h.budget)
        );
        return r;
    }

    // No district selected — filter by state + budget
    return hotels.filter(h =>
        h.state.toLowerCase() === s &&
        allowedBudgets.includes(h.budget)
    );
}

function getStateRestaurants(state, allowedBudgets) {
    const s = state.toLowerCase();

    return restaurants.filter(rest =>
        rest.state.toLowerCase() === s &&
        allowedBudgets.includes(rest.budget)
    );
}

function generateItinerary({ state, districts, interests, budget, days }) {
    const allowedBudgets = budgetMap[budget] || ['Budget', 'Mid-range'];

    // Get STRICTLY state-scoped data
    const pool = getStatePlaces(state, districts, interests);
    const hotelPool = getStateHotels(state, districts, allowedBudgets);
    const restPool = shuffle(getStateRestaurants(state, allowedBudgets));

    // Sort places by popularity
    pool.sort((a, b) => b.popularityScore - a.popularityScore);

    const itinerary = [];
    const PLACES_PER_DAY = 2;

    for (let day = 1; day <= days; day++) {
        // Cycle through places pool — only push valid (non-null) entries
        const dayPlaces = [];
        if (pool.length > 0) {
            for (let i = 0; i < PLACES_PER_DAY; i++) {
                const idx = ((day - 1) * PLACES_PER_DAY + i) % pool.length;
                const place = pool[idx];
                if (place) dayPlaces.push(place);
            }
        }

        // Hotel — cycle through pool
        const hotel = hotelPool.length > 0
            ? hotelPool[(day - 1) % hotelPool.length]
            : null;

        // Restaurants — cycle
        const rBase = (day - 1) * 3;
        const n = Math.max(restPool.length, 1);
        const breakfast = restPool[rBase % n] || null;
        const lunch = restPool[(rBase + 1) % n] || null;
        const dinner = restPool[(rBase + 2) % n] || null;

        const dayMsg = dayMessages[Math.min(day - 1, dayMessages.length - 1)];
        const interestMsg = dayPlaces[0]?.interests?.[0]
            ? (interestMessages[dayPlaces[0].interests[0]] || '') : '';

        const travelTip = day === 1
            ? `Welcome to ${state}! Start easy — grab chai and soak in the atmosphere ☕`
            : day === days
                ? `Last day in ${state} — savour every moment before heading back! 🌅`
                : `Explore at your own pace. Ask locals for hidden gems 🗺️`;

        itinerary.push({ day, assistantMessage: dayMsg, interestNote: interestMsg, travelTip, places: dayPlaces, hotel, meals: { breakfast, lunch, dinner } });
    }

    return itinerary;
}

module.exports = { generateItinerary };
