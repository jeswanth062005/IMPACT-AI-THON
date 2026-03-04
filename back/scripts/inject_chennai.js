const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

// ─── PLACES ─────────────────────────────────────────────────────────────────
const chennaiPlaces = [
    {
        "id": "chennai-marina-beach",
        "name": "Marina Beach",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Nature",
        "interests": ["Nature", "Fun & Entertainment"],
        "description": "The world's second-longest urban beach stretching 13 km along the Bay of Bengal. Iconic promenade lined with statues, food stalls, and breathtaking sunrise views — a must-visit Chennai landmark.",
        "bestVisitTime": "November to February",
        "popularityScore": 95,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Marina_Beach_Chennai.jpg/1200px-Marina_Beach_Chennai.jpg",
        "timings": "All day (Swimming restricted)",
        "entryFee": "Free"
    },
    {
        "id": "chennai-kapaleeshwarar-temple",
        "name": "Kapaleeshwarar Temple",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Spiritual",
        "interests": ["Spiritual", "Fun & Entertainment"],
        "description": "A 7th-century Dravidian-style temple dedicated to Lord Shiva in Mylapore. The towering gopuram adorned with colourful sculptures is one of Chennai's most iconic spiritual landmarks.",
        "bestVisitTime": "October to March",
        "popularityScore": 90,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Kapaleeswarar_temple%2C_Mylapore.jpg/1200px-Kapaleeswarar_temple%2C_Mylapore.jpg",
        "timings": "5:30 AM – 12:00 PM, 4:00 PM – 9:30 PM",
        "entryFee": "Free"
    },
    {
        "id": "chennai-fort-st-george",
        "name": "Fort St. George",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Heritage",
        "interests": ["Fun & Entertainment", "Nature"],
        "description": "The first English fortress in India, built in 1644. Houses the Fort Museum displaying colonial artefacts, portraits of British governors, and Clive's memorabilia from the British Raj era.",
        "bestVisitTime": "November to February",
        "popularityScore": 85,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Fort_St._George_Chennai.jpg/1200px-Fort_St._George_Chennai.jpg",
        "timings": "9:00 AM – 5:00 PM (Closed Friday)",
        "entryFee": "₹15 (Indian), ₹200 (Foreign)"
    },
    {
        "id": "chennai-government-museum",
        "name": "Government Museum Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Heritage",
        "interests": ["Fun & Entertainment"],
        "description": "The second oldest museum in India (est. 1851), housing outstanding South Indian bronze sculptures, Amaravati Buddhist art, Chola bronzes, and natural history exhibits across 16 buildings.",
        "bestVisitTime": "October to March",
        "popularityScore": 82,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Chennai_Government_Museum.jpg/1200px-Chennai_Government_Museum.jpg",
        "timings": "9:30 AM – 5:00 PM (Closed Wednesday & Public Holidays)",
        "entryFee": "₹20 (Indian), ₹500 (Foreign)"
    },
    {
        "id": "chennai-elliot-beach",
        "name": "Elliot's Beach (Besant Nagar)",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Nature",
        "interests": ["Nature", "Food", "Fun & Entertainment"],
        "description": "A quieter, cleaner alternative to Marina Beach in the upscale Besant Nagar area. Famous for the Ashtalakshmi Temple, cosy seaside cafes, and evening stalls serving sundal, bajji, and fresh coconut water.",
        "bestVisitTime": "November to February",
        "popularityScore": 86,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Elliots_Beach_Chennai.jpg/1200px-Elliots_Beach_Chennai.jpg",
        "timings": "All day",
        "entryFee": "Free"
    },
    {
        "id": "chennai-tnagar",
        "name": "T. Nagar Shopping District",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Shopping",
        "interests": ["Shopping", "Food"],
        "description": "One of Asia's busiest shopping hubs — Pondy Bazaar, Ranganathan Street, and Nalli Silks. A paradise for silk sarees, gold jewellery, textiles, and authentic Tamil street food like sundal and murukku.",
        "bestVisitTime": "Year-round (avoid Diwali peak crowd)",
        "popularityScore": 88,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Pondy_Bazaar_Chennai.jpg/1200px-Pondy_Bazaar_Chennai.jpg",
        "timings": "10:00 AM – 9:00 PM",
        "entryFee": "Free"
    },
    {
        "id": "chennai-vgp-kingdom",
        "name": "VGP Universal Kingdom",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Amusement Park",
        "interests": ["Fun & Entertainment", "Adventure"],
        "description": "Chennai's largest beachside amusement and water park with 60+ rides, wave pools, and roller coasters on East Coast Road. Great family fun with beach views and thrilling attractions.",
        "bestVisitTime": "November to February",
        "popularityScore": 80,
        "image": "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600",
        "timings": "10:30 AM – 7:00 PM",
        "entryFee": "₹799 (Adult), ₹599 (Child)"
    },
    {
        "id": "chennai-parthasarathy-temple",
        "name": "Parthasarathy Temple",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "category": "Spiritual",
        "interests": ["Spiritual"],
        "description": "One of the 108 Divya Desams of Lord Vishnu, this 8th-century Pallava-period temple in Triplicane is dedicated to Lord Krishna as Parthasarathi. Known for stunning granite sculptures and soaring Gopuram.",
        "bestVisitTime": "October to March",
        "popularityScore": 83,
        "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Parthasarathy_temple.jpg/800px-Parthasarathy_temple.jpg",
        "timings": "6:00 AM – 12:00 PM, 4:00 PM – 8:30 PM",
        "entryFee": "Free"
    }
];

// ─── HOTELS ─────────────────────────────────────────────────────────────────
const chennaiHotels = [
    {
        "id": "h-chennai-itc-grand",
        "name": "ITC Grand Chola Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "budget": "Luxury",
        "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600",
        "amenities": ["Pool", "Spa", "Multiple Restaurants", "Business Centre", "Free WiFi", "Gym"]
    },
    {
        "id": "h-chennai-taj-coromandel",
        "name": "Taj Coromandel Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "budget": "Luxury",
        "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600",
        "amenities": ["Pool", "Spa", "Fine Dining", "Free WiFi", "Concierge", "Gym"]
    },
    {
        "id": "h-chennai-hyatt-regency",
        "name": "Hyatt Regency Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "budget": "Mid-range",
        "rating": 4.5,
        "image": "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600",
        "amenities": ["Pool", "Restaurant", "Free WiFi", "Gym", "Bar", "Banquet Hall"]
    },
    {
        "id": "h-chennai-la-lith",
        "name": "La Lith Hotel Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "budget": "Mid-range",
        "rating": 4.2,
        "image": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600",
        "amenities": ["Restaurant", "Free WiFi", "AC", "Rooftop Terrace", "Room Service"]
    },
    {
        "id": "h-chennai-zostel",
        "name": "Zostel Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "budget": "Budget",
        "rating": 4.1,
        "image": "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600",
        "amenities": ["Common Room", "Free WiFi", "Lockers", "AC", "Travel Desk"]
    },
    {
        "id": "h-chennai-hotel-palmgrove",
        "name": "Hotel Palmgrove Chennai",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "budget": "Budget",
        "rating": 3.9,
        "image": "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=600",
        "amenities": ["Restaurant", "Free WiFi", "AC", "Parking"]
    }
];

// ─── RESTAURANTS ─────────────────────────────────────────────────────────────
const chennaiRestaurants = [
    {
        "id": "r-chennai-murugan-idli",
        "name": "Murugan Idli Shop",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "cuisine": "South Indian / Tamil",
        "specialty": "Soft Idli, Masala Dosa, Sambar Vada, Filter Coffee",
        "rating": 4.7,
        "budget": "Budget",
        "image": "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600"
    },
    {
        "id": "r-chennai-saravana-bhavan",
        "name": "Saravana Bhavan",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "cuisine": "South Indian Vegetarian",
        "specialty": "Onion Rava Dosa, Full Meals Thali, Kesari, Filter Coffee",
        "rating": 4.5,
        "budget": "Budget",
        "image": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600"
    },
    {
        "id": "r-chennai-dakshin-itc",
        "name": "Dakshin – ITC Grand Chola",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "cuisine": "South Indian Fine Dining",
        "specialty": "Chettinad Chicken, Appam & Mutton Stew, Banana Leaf Feast",
        "rating": 4.8,
        "budget": "Luxury",
        "image": "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600"
    },
    {
        "id": "r-chennai-junior-kuppanna",
        "name": "Junior Kuppanna",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "cuisine": "Chettinad / Tamil Non-Veg",
        "specialty": "Chettinad Mutton Curry, Seeraga Samba Biryani, Rasam",
        "rating": 4.6,
        "budget": "Mid-range",
        "image": "https://images.unsplash.com/photo-1567337710282-00832b415979?w=600"
    },
    {
        "id": "r-chennai-amethyst",
        "name": "Amethyst Café",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "cuisine": "Continental / European",
        "specialty": "Colonial Breakfast, Quiche, Artisan Coffee, Baked Cheesecake",
        "rating": 4.5,
        "budget": "Mid-range",
        "image": "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600"
    },
    {
        "id": "r-chennai-annalakshmi",
        "name": "Annalakshmi Restaurant",
        "state": "Tamil Nadu",
        "district": "Chennai",
        "cuisine": "Pure Vegetarian / Tamil",
        "specialty": "Koottu, Avial, Kovil Prasad, Payasam, South Indian Thali",
        "rating": 4.4,
        "budget": "Mid-range",
        "image": "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600"
    }
];

// ─── INJECT ──────────────────────────────────────────────────────────────────
function inject(filename, newItems, label) {
    const filePath = path.join(dataDir, filename);
    const existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    // Remove duplicates by id
    const existingIds = new Set(existing.map(x => x.id));
    const toAdd = newItems.filter(x => !existingIds.has(x.id));

    if (toAdd.length === 0) {
        console.log(`[${label}] All items already exist — skipped.`);
        return;
    }

    const merged = [...existing, ...toAdd];
    fs.writeFileSync(filePath, JSON.stringify(merged, null, 2), 'utf8');
    console.log(`[${label}] Added ${toAdd.length} new Chennai entries. Total: ${merged.length}`);
}

inject('places.json', chennaiPlaces, 'PLACES');
inject('hotels.json', chennaiHotels, 'HOTELS');
inject('restaurants.json', chennaiRestaurants, 'RESTAURANTS');

console.log('\n✅ Done! Chennai data injected into all three files.');
