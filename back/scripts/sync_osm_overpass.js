/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STATES_PATH = path.join(DATA_DIR, 'states.json');
const HOTELS_PATH = path.join(DATA_DIR, 'hotels.json');
const RESTAURANTS_PATH = path.join(DATA_DIR, 'restaurants.json');

const OVERPASS_ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter'
];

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
        maxPerDistrict: 10,
        dryRun: false,
        endpoint: ''
    };
    for (let i = 2; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--state') out.state = argv[++i] || '';
        else if (a === '--district') out.district = argv[++i] || '';
        else if (a === '--max-per-district') out.maxPerDistrict = Math.max(1, Number(argv[++i]) || 10);
        else if (a === '--endpoint') out.endpoint = argv[++i] || '';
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

function q(v) {
    return String(v).replace(/"/g, '\\"');
}

function buildQuery(state, district, maxPerDistrict) {
    const safeDistrict = q(district);
    const safeState = q(state);
    const maxRows = Math.max(2 * maxPerDistrict, 30);
    return `
[out:json][timeout:80];
(
  area["name"="${safeDistrict}"]["boundary"="administrative"]["is_in:state"="${safeState}"];
  area["name"="${safeDistrict}"]["boundary"="administrative"];
  area["name"="${safeDistrict} district"]["boundary"="administrative"];
  area["name"="${safeDistrict} District"]["boundary"="administrative"];
)->.a;
(
  nwr["tourism"="hotel"](area.a);
  nwr["amenity"="restaurant"](area.a);
  nwr["amenity"="fast_food"](area.a);
  nwr["amenity"="cafe"](area.a);
);
out tags center qt ${maxRows};
`;
}

async function callOverpass(endpoint, query) {
    const body = new URLSearchParams({ data: query });
    const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        body: body.toString()
    });
    if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Overpass ${res.status}: ${txt.slice(0, 300)}`);
    }
    return res.json();
}

async function fetchOverpassWithFallback(query, preferredEndpoint = '') {
    const endpoints = preferredEndpoint ? [preferredEndpoint, ...OVERPASS_ENDPOINTS] : OVERPASS_ENDPOINTS;
    const unique = [...new Set(endpoints)];
    let lastErr = null;

    for (const ep of unique) {
        try {
            return await callOverpass(ep, query);
        } catch (err) {
            lastErr = err;
            await sleep(900);
        }
    }
    throw lastErr;
}

function parseBudgetFromTags(tags) {
    const stars = Number(tags['stars'] || 0);
    if (stars >= 4) return 'Luxury';
    if (stars > 0) return 'Mid-range';

    const cls = String(tags['hotel'] || tags['class'] || '').toLowerCase();
    if (cls.includes('lux')) return 'Luxury';
    if (cls.includes('budget')) return 'Budget';
    return 'Mid-range';
}

function hotelAmenitiesFromTags(tags) {
    const a = [];
    if (tags['internet_access'] || tags['wifi']) a.push('Free WiFi');
    if (tags['air_conditioning'] === 'yes') a.push('AC');
    if (tags['swimming_pool'] === 'yes') a.push('Pool');
    if (tags['spa'] === 'yes') a.push('Spa');
    if (tags['restaurant'] === 'yes') a.push('Restaurant');
    if (a.length === 0) a.push('Free WiFi', 'AC');
    return a.slice(0, 6);
}

function cuisineFromTags(tags) {
    const c = String(tags['cuisine'] || '').trim();
    if (!c) return 'Indian / Multi-Cuisine';
    return c
        .split(';')
        .slice(0, 2)
        .map(x => x.trim().replace(/\b\w/g, ch => ch.toUpperCase()))
        .join(' / ');
}

function osmElementToHotel(el, state, district) {
    const tags = el.tags || {};
    const name = tags.name;
    if (!name) return null;
    if (tags.tourism !== 'hotel' && tags.tourism !== 'hostel' && tags.building !== 'hotel') return null;

    const osmId = `${el.type || 'x'}-${el.id || slugify(name)}`;
    return {
        id: `h-o-${osmId}`,
        name,
        state,
        district,
        budget: parseBudgetFromTags(tags),
        rating: Number(tags.stars) || 4.0,
        image: '',
        amenities: hotelAmenitiesFromTags(tags),
        source: 'osm_overpass',
        osmId
    };
}

function osmElementToRestaurant(el, state, district) {
    const tags = el.tags || {};
    const name = tags.name;
    if (!name) return null;
    const amenity = tags.amenity || '';
    if (!['restaurant', 'fast_food', 'cafe'].includes(amenity)) return null;

    const osmId = `${el.type || 'x'}-${el.id || slugify(name)}`;
    return {
        id: `r-o-${osmId}`,
        name,
        state,
        district,
        cuisine: cuisineFromTags(tags),
        specialty: cuisineFromTags(tags),
        rating: 4.0,
        budget: 'Mid-range',
        image: '',
        source: 'osm_overpass',
        osmId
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

async function collectForDistrict({ state, district, maxPerDistrict, endpoint }) {
    const query = buildQuery(state, district, maxPerDistrict);
    const json = await fetchOverpassWithFallback(query, endpoint);
    const elements = Array.isArray(json.elements) ? json.elements : [];

    const hotels = [];
    const restaurants = [];

    for (const el of elements) {
        if (hotels.length < maxPerDistrict) {
            const h = osmElementToHotel(el, state, district);
            if (h) hotels.push(h);
        }
        if (restaurants.length < maxPerDistrict) {
            const r = osmElementToRestaurant(el, state, district);
            if (r) restaurants.push(r);
        }
        if (hotels.length >= maxPerDistrict && restaurants.length >= maxPerDistrict) break;
    }

    return { hotels, restaurants };
}

async function main() {
    const args = parseArgs(process.argv);
    const states = readJson(STATES_PATH);
    const hotels = readJson(HOTELS_PATH);
    const restaurants = readJson(RESTAURANTS_PATH);

    const targets = targetStateDistricts(states, args.state, args.district);
    if (targets.length === 0) {
        console.error('No matching state/district found in states.json for given filters.');
        process.exit(1);
    }

    console.log(`Syncing OSM/Overpass for ${targets.length} district(s)...`);
    console.log(`Options: maxPerDistrict=${args.maxPerDistrict}, dryRun=${args.dryRun}`);

    let collectedHotels = [];
    let collectedRestaurants = [];

    for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        console.log(`[${i + 1}/${targets.length}] ${t.state} -> ${t.district}`);
        try {
            const data = await collectForDistrict({
                state: t.state,
                district: t.district,
                maxPerDistrict: args.maxPerDistrict,
                endpoint: args.endpoint
            });
            collectedHotels = collectedHotels.concat(data.hotels);
            collectedRestaurants = collectedRestaurants.concat(data.restaurants);
            await sleep(700);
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

