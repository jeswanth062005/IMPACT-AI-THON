import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import AssistantMessage from '../components/AssistantMessage';
import { fetchStates, fetchDistricts, fetchPlaces, generateItinerary } from '../services/api';
import './HomePage.css';

const REGIONS = ['North', 'South', 'East', 'West', 'Central', 'North-East'];
const UNION_TERRITORIES = new Set([
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu & Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry'
]);

const INTERESTS = [
    { label: 'Adventure', icon: '🧗' },
    { label: 'Nature', icon: '🌿' },
    { label: 'Spiritual', icon: '🙏' },
    { label: 'Food', icon: '🍛' },
    { label: 'Shopping', icon: '🛍️' },
    { label: 'Fun & Entertainment', icon: '🎉' },
];

export default function HomePage() {
    const navigate = useNavigate();
    const userName = (() => {
        try {
            return JSON.parse(localStorage.getItem('itpUser') || '{}')?.username || '';
        } catch {
            return '';
        }
    })();
    const [region, setRegion] = useState('');
    const [states, setStates] = useState([]);
    const [selectedState, setSelectedState] = useState('');
    const [selectedStateId, setSelectedStateId] = useState('');
    const [districts, setDistricts] = useState([]);
    const [selectedDistricts, setSelectedDistricts] = useState([]);
    const [interests, setInterests] = useState([]);
    const [suggestedPlaces, setSuggestedPlaces] = useState([]);
    const [loadingPlaces, setLoadingPlaces] = useState(false);
    const [budgetInr, setBudgetInr] = useState(8000);
    const [days, setDays] = useState(3);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState('');
    const availableStates = states.filter((s) => !UNION_TERRITORIES.has(s.name));

    useEffect(() => {
        fetchStates(region)
            .then(setStates)
            .catch(() => setError('Could not load states — is the backend running on port 5000?'));
    }, [region]);

    useEffect(() => {
        if (!selectedStateId) { setDistricts([]); return; }
        fetchDistricts(selectedStateId)
            .then(ds => { setDistricts(ds); setSelectedDistricts([]); })
            .catch(() => setError('Could not load districts.'));
    }, [selectedStateId]);

    useEffect(() => {
        let cancelled = false;

        const loadSuggestedPlaces = async () => {
            if (!selectedState || interests.length === 0) {
                setSuggestedPlaces([]);
                return;
            }

            setLoadingPlaces(true);
            setSuggestedPlaces([]);
            try {
                const district = selectedDistricts[0] || '';
                const batches = await Promise.all(
                    interests.map((interest) => fetchPlaces({ state: selectedState, district, interest }))
                );

                const merged = [];
                const seen = new Set();
                for (const batch of batches) {
                    for (const place of batch || []) {
                        const key = place.id || `${place.name}-${place.district}`;
                        if (seen.has(key)) continue;
                        seen.add(key);
                        merged.push(place);
                    }
                }

                if (!cancelled) {
                    merged.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
                    setSuggestedPlaces(merged.slice(0, 8));
                }
            } catch {
                if (!cancelled) setSuggestedPlaces([]);
            } finally {
                if (!cancelled) setLoadingPlaces(false);
            }
        };

        loadSuggestedPlaces();
        return () => { cancelled = true; };
    }, [selectedState, selectedDistricts, interests]);

    const handleStateChange = (e) => {
        const stateObj = availableStates.find(s => s.id === e.target.value);
        if (stateObj) { setSelectedStateId(stateObj.id); setSelectedState(stateObj.name); }
        else { setSelectedStateId(''); setSelectedState(''); }
    };

    const toggleDistrict = (d) =>
        setSelectedDistricts(prev => prev[0] === d ? [] : [d]);

    const toggleInterest = (label) =>
        setInterests(prev => prev.includes(label) ? prev.filter(x => x !== label) : [...prev, label]);

    const budgetStyle = budgetInr < 5000 ? 'Budget' : budgetInr < 15000 ? 'Mid-range' : 'Luxury';

    const handlePlan = async () => {
        if (!selectedState) { setError('Please choose a state first!'); return; }
        setError(''); setGenerating(true);
        try {
            const data = await generateItinerary({
                state: selectedState,
                districts: selectedDistricts,
                interests,
                budget: budgetStyle,
                budgetInr,
                days
            });
            navigate('/itinerary', { state: { itinerary: data } });
        } catch {
            setError('Could not reach the backend. Make sure "node server.js" is running in the back/ folder.');
        } finally { setGenerating(false); }
    };

    return (
        <div className="home-page">
            {/* Animated background */}
            <div className="page-bg" aria-hidden="true">
                <div className="deco-orb deco-orb-1" />
                <div className="deco-orb deco-orb-2" />
                <div className="deco-orb deco-orb-3" />
            </div>

            <div className="page-content">
                <Header />

                {/* ── HERO ── */}
                <div className="hero-section">
                    <div className="hero-bg">
                        <div className="hero-shapes">
                            <div className="hero-shape hero-shape-1" />
                            <div className="hero-shape hero-shape-2" />
                            <div className="hero-shape hero-shape-3" />
                        </div>
                    </div>
                    <div className="hero-content">
                        <span className="hero-flag-emoji float">🇮🇳</span>
                        <h2 className="hero-title">
                            Incredible <span>India</span> Awaits You
                        </h2>
                        <p className="hero-subtitle">
                            From the Himalayas to the backwaters — your personal AI travel secretary plans the perfect trip.
                        </p>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <span className="hero-stat-num">31</span>
                                <span className="hero-stat-label">States</span>
                            </div>
                            <div className="hero-stat">
                                <span className="hero-stat-num">500+</span>
                                <span className="hero-stat-label">Districts</span>
                            </div>
                            <div className="hero-stat">
                                <span className="hero-stat-num">40+</span>
                                <span className="hero-stat-label">Attractions</span>
                            </div>
                            <div className="hero-stat">
                                <span className="hero-stat-num">6</span>
                                <span className="hero-stat-label">Regions</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── PLANNER WIZARD ── */}
                <div className="planner-section container">

                    <AssistantMessage
                        message="Hi! I'm your personal India travel secretary 🌏 Let's plan your perfect trip. Tell me where and how you'd like to explore incredible India!"
                        icon="✈️"
                    />
                    {userName && (
                        <AssistantMessage
                            message={`Welcome, ${userName}! Your travel plan is ready to be personalized.`}
                            icon="👋"
                        />
                    )}

                    {error && <div className="error-box">⚠️ {error}</div>}

                    {/* Step 1 — Region */}
                    <div className="planner-card card fade-in">
                        <div className="step-header">
                            <span className="step-number">1</span>
                            <div>
                                <h3 className="step-title">Choose a Region</h3>
                                <p className="step-desc">Select a region or explore all of India</p>
                            </div>
                        </div>
                        <div className="chip-group">
                            <button className={`chip ${region === '' ? 'active' : ''}`} onClick={() => { setRegion(''); setSelectedState(''); setSelectedStateId(''); }}>
                                🗺️ All India
                            </button>
                            {REGIONS.map(r => (
                                <button key={r} className={`chip ${region === r ? 'active' : ''}`}
                                    onClick={() => { setRegion(r); setSelectedState(''); setSelectedStateId(''); }}>
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Step 2 — State */}
                    <div className="planner-card card fade-in">
                        <div className="step-header">
                            <span className="step-number">2</span>
                            <div>
                                <h3 className="step-title">Select a State</h3>
                                <p className="step-desc">{availableStates.length} states available{region ? ` in ${region} India` : ' across India'}</p>
                            </div>
                        </div>
                        <select className="form-select" value={selectedStateId} onChange={handleStateChange}>
                            <option value="">— Choose a state —</option>
                            {availableStates.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>

                    {/* Step 3 — Districts (only when state selected) */}
                    {districts.length > 0 && (
                        <div className="planner-card card fade-in">
                            <div className="step-header">
                                <span className="step-number">3</span>
                                <div>
                                    <h3 className="step-title">Pick a District</h3>
                                    <p className="step-desc">Select one area or leave unselected for statewide planning</p>
                                </div>
                            </div>
                            {selectedDistricts.length > 0 && (
                                <AssistantMessage
                                    message={`Great choice! I'll focus on ${selectedDistricts[0]} for your itinerary.`}
                                    icon="📍"
                                />
                            )}
                            <div className="district-grid">
                                {districts.map(d => (
                                    <button
                                        key={d}
                                        type="button"
                                        className={`district-option ${selectedDistricts[0] === d ? 'checked' : ''}`}
                                        onClick={() => toggleDistrict(d)}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 4 — Interests */}
                    <div className="planner-card card fade-in">
                        <div className="step-header">
                            <span className="step-number">4</span>
                            <div>
                                <h3 className="step-title">What are your Interests?</h3>
                                <p className="step-desc">Select all that excite you — I'll curate the best experiences</p>
                            </div>
                        </div>
                        <div className="chip-group">
                            {INTERESTS.map(({ label, icon }) => (
                                <button key={label} className={`chip ${interests.includes(label) ? 'active' : ''}`}
                                    onClick={() => toggleInterest(label)}>
                                    {icon} {label}
                                </button>
                            ))}
                        </div>

                        {selectedState && interests.length > 0 && (
                            <div className="interest-places-wrap">
                                <p className="interest-places-title">
                                    Places based on {interests.join(' · ')}
                                    {selectedDistricts[0] ? ` in ${selectedDistricts[0]}` : ` across ${selectedState}`}
                                </p>
                                {loadingPlaces && <p className="interest-places-empty">Loading places...</p>}
                                {!loadingPlaces && suggestedPlaces.length === 0 && (
                                    <p className="interest-places-empty">No matching places found for this selection yet.</p>
                                )}
                                {!loadingPlaces && suggestedPlaces.length > 0 && (
                                    <div className="interest-places-grid">
                                        {suggestedPlaces.map((place) => (
                                            <div key={place.id || `${place.name}-${place.district}`} className="interest-place-card">
                                                <div className="interest-place-name">{place.name}</div>
                                                <div className="interest-place-meta">
                                                    {place.district} {place.category ? `· ${place.category}` : ''}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Step 5 — Budget & Days */}
                    <div className="planner-card card fade-in">
                        <div className="step-header">
                            <span className="step-number">5</span>
                            <div>
                                <h3 className="step-title">Budget & Duration</h3>
                                <p className="step-desc">Set your travel style and how long you'll explore</p>
                            </div>
                        </div>

                        <div className="budget-group">
                            <label className="form-label">Budget (INR)</label>
                            <input
                                type="number"
                                className="budget-input"
                                value={budgetInr}
                                min={1000}
                                step={500}
                                onChange={(e) => setBudgetInr(Math.max(1000, Number(e.target.value) || 1000))}
                            />
                        </div>

                        <div>
                            <label className="form-label">📅 Number of Days</label>
                            <div className="days-control">
                                <button className="days-btn" onClick={() => setDays(d => Math.max(1, d - 1))}>−</button>
                                <div className="days-display">
                                    <span className="days-num">{days}</span>
                                    <span className="days-label">Days</span>
                                </div>
                                <button className="days-btn" onClick={() => setDays(d => Math.min(15, d + 1))}>+</button>
                            </div>
                        </div>
                    </div>

                    {/* CTA */}
                    {selectedState && (
                        <div className="cta-section fade-in">
                            <AssistantMessage
                                message={`Perfect! ${days} days in ${selectedState}${selectedDistricts[0] ? ` (${selectedDistricts[0]})` : ''}${interests.length ? ` • ${interests.join(' · ')}` : ''} • ₹${budgetInr.toLocaleString('en-IN')} (${budgetStyle}). I'll craft a thoughtful, balanced itinerary just for you!`}
                                icon="🎯"
                            />
                            <button className="btn-primary cta-btn" onClick={handlePlan} disabled={generating}>
                                {generating
                                    ? <><div className="spinner" /> Planning your trip...</>
                                    : <>🚀 Let's Plan My Trip!</>}
                            </button>
                        </div>
                    )}
                </div>

                <footer className="home-footer">
                    <p>Made with ❤️ for Incredible India &nbsp;•&nbsp; Your Personal AI Travel Secretary</p>
                </footer>
            </div>
        </div>
    );
}




