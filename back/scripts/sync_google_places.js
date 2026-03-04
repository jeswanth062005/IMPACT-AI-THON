/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STATES_PATH = path.join(DATA_DIR, 'states.json');
const HOTELS_PATH = path.join(DATA_DIR, 'hotels.json');
const RESTAURANTS_PATH = path.join(DATA_DIR, 'restaurants.json');

const GOOGLE_PLACES_URL = 'https://places.googleapis.com/v1/places:searchText';

function readJson(p) {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function writeJson(p, data) {
    fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function parseArgs(argv) {
    const out = {
        state: '',
        district: '',
        maxPerDistrict: 8,
        maxPages: 2,
        dryRun: false
    };

    for (let i = 2; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--state') out.state = argv[++i] || '';
        else if (a === '--district') out.district = argv[++i] || '';
        else if (a === '--max-per-district') out.maxPerDistrict = Math.max(1, Number(argv[++i]) || 8);
        else if (a === '--max-pages') out.maxPages = Math.max(1, Number(argv[++i]) || 2);
        else if (a === '--dry-run') out.dryRun = true;
    }
    return out;
}

function slugify(input) {
    return String(input || '')
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function normalizeName(name) {
    return String(name || '').trim().toLowerCase();
}

function toBudget(priceLevel) {
    if (!priceLevel) return 'Mid-range';
    if (priceLevel.includes('EXPENSIVE')) return 'Luxury';
    if (priceLevel.includes('INEXPENSIVE')) return 'Budget';
    return 'Mid-range';
}

function toHotelAmenities(types) {
    if (!Array.isArray(types) || types.length === 0) {
        return ['Free WiFi', 'AC'];
    }
    const mapped = types
        .slice(0, 5)
        .map(t => t.replace(/_/g, ' '))
        .map(t => t.replace(/\b\w/g, c => c.toUpperCase()));
    if (!mapped.includes('Free WiFi')) mapped.push('Free WiFi');
    return mapped;
}

function toCuisine(types) {
    if (!Array.isArray(types) || types.length === 0) return 'Indian / Multi-Cuisine';
    const top = types
        .filter(t => t !== 'restaurant' && t !== 'food' && t !== 'point_of_interest' && t !== 'establishment')
        .slice(0, 2)
        .map(t => t.replace(/_/g, ' '))
        .map(t => t.replace(/\b\w/g, c => c.toUpperCase()));
    return top.length ? top.join(' / ') : 'Indian / Multi-Cuisine';
}

async function fetchPlacesTextSearch({
    apiKey,
    textQuery,
    pageToken = '',
    pageSize = 10
}) {
    const body = {
        textQuery,
        pageSize,
        languageCode: 'en',
        regionCode: 'IN'
    };
    if (pageToken) body.pageToken = pageToken;

    const fieldMask = [
        'places.id',
        'places.displayName',
        'places.rating',
        'places.priceLevel',
        'places.types',
        'places.googleMapsUri',
        'nextPageToken'
    ].join(',');

    const res = await fetch(GOOGLE_PLACES_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': fieldMask
        },
        body: JSON.stringify(body)
    });

    if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Google Places error ${res.status}: ${txt.slice(0, 300)}`);
    }
    return res.json();
}

async function fetchWithRetry(params, retries = 3) {
    let lastErr = null;
    for (let i = 0; i < retries; i++) {
        try {
            return await fetchPlacesTextSearch(params);
        } catch (err) {
            lastErr = err;
            await sleep(1200 * (i + 1));
        }
    }
    throw lastErr;
}

function buildHotelRecord(place, state, district) {
    const name = place?.displayName?.text || '';
    if (!name) return null;
    return {
        id: `h-g-${slugify(place.id || name)}`,
        name,
        state,
        district,
        budget: toBudget(place.priceLevel),
        rating: Number(place.rating) || 4.0,
        image: '',
        amenities: toHotelAmenities(place.types),
        source: 'google_places',
        placeId: place.id || '',
        mapsUrl: place.googleMapsUri || ''
    };
}

function buildRestaurantRecord(place, state, district) {
    const name = place?.displayName?.text || '';
    if (!name) return null;
    const cuisine = toCuisine(place.types);
    return {
        id: `r-g-${slugify(place.id || name)}`,
        name,
        state,
        district,
        cuisine,
        specialty: cuisine,
        rating: Number(place.rating) || 4.0,
        budget: toBudget(place.priceLevel),
        image: '',
        source: 'google_places',
        placeId: place.id || '',
        mapsUrl: place.googleMapsUri || ''
    };
}

function upsertByStateDistrictName(existing, incoming) {
    const key = (x) => `${normalizeName(x.state)}|${normalizeName(x.district)}|${normalizeName(x.name)}`;
    const idx = new Map(existing.map((item, i) => [key(item), i]));

    let inserts = 0;
    let updates = 0;

    for (const item of incoming) {
        const k = key(item);
        if (!idx.has(k)) {
            existing.push(item);
            idx.set(k, existing.length - 1);
            inserts++;
        } else {
            const i = idx.get(k);
            existing[i] = { ...existing[i], ...item, id: existing[i].id || item.id };
            updates++;
        }
    }

    return { inserts, updates };
}

function targetStateDistricts(states, onlyState, onlyDistrict) {
    const list = [];
    for (const s of states) {
        if (onlyState && normalizeName(s.name) !== normalizeName(onlyState)) continue;
        for (const d of s.districts || []) {
            if (onlyDistrict && normalizeName(d) !== normalizeName(onlyDistrict)) continue;
            list.push({ state: s.name, district: d });
        }
    }
    return list;
}

async function collectForDistrict({ apiKey, state, district, maxPerDistrict, maxPages }) {
    const kinds = [
        { kind: 'hotels', query: `hotels in ${district}, ${state}, India` },
        { kind: 'restaurants', query: `restaurants in ${district}, ${state}, India` }
    ];

    const out = { hotels: [], restaurants: [] };

    for (const k of kinds) {
        let token = '';
        let page = 0;

        while (page < maxPages) {
            const json = await fetchWithRetry({
                apiKey,
                textQuery: k.query,
                pageToken: token,
                pageSize: Math.min(maxPerDistrict, 20)
            });

            const places = Array.isArray(json.places) ? json.places : [];
            if (k.kind === 'hotels') {
                for (const p of places) {
                    const rec = buildHotelRecord(p, state, district);
                    if (rec) out.hotels.push(rec);
                    if (out.hotels.length >= maxPerDistrict) break;
                }
            } else {
                for (const p of places) {
                    const rec = buildRestaurantRecord(p, state, district);
                    if (rec) out.restaurants.push(rec);
                    if (out.restaurants.length >= maxPerDistrict) break;
                }
            }

            token = json.nextPageToken || '';
            page++;
            if (!token) break;
            if ((k.kind === 'hotels' && out.hotels.length >= maxPerDistrict) ||
                (k.kind === 'restaurants' && out.restaurants.length >= maxPerDistrict)) {
                break;
            }
            await sleep(1600);
        }
    }

    return out;
}

async function main() {
    const args = parseArgs(process.argv);
    const apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
    if (!apiKey) {
        console.error('Missing GOOGLE_MAPS_API_KEY in environment.');
        process.exit(1);
    }

    const states = readJson(STATES_PATH);
    const hotels = readJson(HOTELS_PATH);
    const restaurants = readJson(RESTAURANTS_PATH);

    const targets = targetStateDistricts(states, args.state, args.district);
    if (targets.length === 0) {
        console.error('No matching state/district found in states.json for given filters.');
        process.exit(1);
    }

    console.log(`Syncing Google Places for ${targets.length} district(s)...`);
    console.log(`Options: maxPerDistrict=${args.maxPerDistrict}, maxPages=${args.maxPages}, dryRun=${args.dryRun}`);

    let collectedHotels = [];
    let collectedRestaurants = [];

    for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        console.log(`[${i + 1}/${targets.length}] ${t.state} -> ${t.district}`);
        try {
            const collected = await collectForDistrict({
                apiKey,
                state: t.state,
                district: t.district,
                maxPerDistrict: args.maxPerDistrict,
                maxPages: args.maxPages
            });
            collectedHotels = collectedHotels.concat(collected.hotels);
            collectedRestaurants = collectedRestaurants.concat(collected.restaurants);
            await sleep(600);
        } catch (err) {
            console.error(`Failed for ${t.state}/${t.district}: ${err.message}`);
        }
    }

    const hotelMerge = upsertByStateDistrictName(hotels, collectedHotels);
    const restaurantMerge = upsertByStateDistrictName(restaurants, collectedRestaurants);

    if (!args.dryRun) {
        writeJson(HOTELS_PATH, hotels);
        writeJson(RESTAURANTS_PATH, restaurants);
    }

    console.log('--- Sync Summary ---');
    console.log(`Collected hotels: ${collectedHotels.length}`);
    console.log(`Collected restaurants: ${collectedRestaurants.length}`);
    console.log(`Hotels inserted: ${hotelMerge.inserts}, updated: ${hotelMerge.updates}`);
    console.log(`Restaurants inserted: ${restaurantMerge.inserts}, updated: ${restaurantMerge.updates}`);
    if (args.dryRun) console.log('Dry run enabled: data files were not written.');
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});

