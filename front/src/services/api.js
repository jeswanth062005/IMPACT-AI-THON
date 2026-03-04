const BASE_URL = 'http://localhost:5000/api';

export async function fetchStates(region = '') {
    const url = region ? `${BASE_URL}/states?region=${encodeURIComponent(region)}` : `${BASE_URL}/states`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch states');
    return res.json();
}

export async function fetchDistricts(stateId) {
    const res = await fetch(`${BASE_URL}/states/${stateId}/districts`);
    if (!res.ok) throw new Error('Failed to fetch districts');
    return res.json();
}

export async function fetchPlaces(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${BASE_URL}/places?${query}`);
    if (!res.ok) throw new Error('Failed to fetch places');
    return res.json();
}

export async function generateItinerary(payload) {
    const res = await fetch(`${BASE_URL}/itinerary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to generate itinerary');
    return res.json();
}
