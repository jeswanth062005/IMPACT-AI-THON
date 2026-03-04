import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import './ItineraryPage.css';

/* ─── helpers ───────────────────────────────────────────── */
const DAY_SLOTS = [
    { time: '8:00 AM', type: 'meal', meal: 'breakfast' },
    { time: '9:30 AM', type: 'place', idx: 0 },
    { time: '12:00 PM', type: 'meal', meal: 'lunch' },
    { time: '2:30 PM', type: 'place', idx: 1 },
    { time: '6:00 PM', type: 'meal', meal: 'dinner' },
    { time: '9:00 PM', type: 'hotel' },
];

function getRenderableSlots(day) {
    return DAY_SLOTS.filter((slot) => {
        if (slot.type === 'meal') return !!day.meals?.[slot.meal];
        if (slot.type === 'place') return !!day.places?.filter(Boolean)?.[slot.idx];
        if (slot.type === 'hotel') return !!day.hotel;
        return false;
    });
}

function buildTimedSlots(day) {
    const slots = getRenderableSlots(day);
    return slots.map((slot) => ({ ...slot, time: slot.time }));
}

function costFromFee(fee) {
    if (!fee || fee === 'Free') return 'Free';
    const m = String(fee).match(/\d[\d,]*/);
    if (m) return `₹${m[0].replace(',', '')} per person`;
    return fee;
}

function mealCost(budget) {
    if (!budget) return '₹200 per person';
    if (budget === 'Budget') return '₹150 per person';
    if (budget === 'Luxury') return '₹800 per person';
    return '₹350 per person';
}

function liveRouteUrl(name, district) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((name || '') + ' ' + (district || ''))}`;
}

const STATE_COORDS = {
    'Andhra Pradesh': { lat: 15.9129, lon: 79.74 },
    'Arunachal Pradesh': { lat: 28.218, lon: 94.7278 },
    'Assam': { lat: 26.2006, lon: 92.9376 },
    'Bihar': { lat: 25.0961, lon: 85.3131 },
    'Chhattisgarh': { lat: 21.2787, lon: 81.8661 },
    'Goa': { lat: 15.2993, lon: 74.124 },
    'Gujarat': { lat: 22.2587, lon: 71.1924 },
    'Haryana': { lat: 29.0588, lon: 76.0856 },
    'Himachal Pradesh': { lat: 31.1048, lon: 77.1734 },
    'Jammu & Kashmir': { lat: 33.7782, lon: 76.5762 },
    'Jharkhand': { lat: 23.6102, lon: 85.2799 },
    'Karnataka': { lat: 15.3173, lon: 75.7139 },
    'Kerala': { lat: 10.8505, lon: 76.2711 },
    'Madhya Pradesh': { lat: 22.9734, lon: 78.6569 },
    'Maharashtra': { lat: 19.7515, lon: 75.7139 },
    'Manipur': { lat: 24.6637, lon: 93.9063 },
    'Meghalaya': { lat: 25.467, lon: 91.3662 },
    'Mizoram': { lat: 23.1645, lon: 92.9376 },
    'Nagaland': { lat: 26.1584, lon: 94.5624 },
    'Odisha': { lat: 20.9517, lon: 85.0985 },
    'Punjab': { lat: 31.1471, lon: 75.3412 },
    'Rajasthan': { lat: 27.0238, lon: 74.2179 },
    'Sikkim': { lat: 27.533, lon: 88.5122 },
    'Tamil Nadu': { lat: 11.1271, lon: 78.6569 },
    'Telangana': { lat: 18.1124, lon: 79.0193 },
    'Tripura': { lat: 23.9408, lon: 91.9882 },
    'Uttar Pradesh': { lat: 26.8467, lon: 80.9462 },
    'Uttarakhand': { lat: 30.0668, lon: 79.0193 },
    'West Bengal': { lat: 22.9868, lon: 87.855 },
    'Delhi': { lat: 28.7041, lon: 77.1025 },
    'Puducherry': { lat: 11.9416, lon: 79.8083 },
    'Ladakh': { lat: 34.1526, lon: 77.5771 }
};

function getCoordsForState(state) {
    return STATE_COORDS[state] || { lat: 22.9734, lon: 78.6569 };
}

function weatherCodeMeta(code) {
    if (code === 0) return { label: 'Clear Sky', icon: '☀️' };
    if ([1, 2].includes(code)) return { label: 'Partly Cloudy', icon: '🌤️' };
    if (code === 3) return { label: 'Cloudy', icon: '☁️' };
    if ([45, 48].includes(code)) return { label: 'Fog', icon: '🌫️' };
    if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Drizzle', icon: '🌦️' };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: 'Rain', icon: '🌧️' };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Snow', icon: '❄️' };
    if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', icon: '⛈️' };
    return { label: 'Variable', icon: '🌥️' };
}

/* ─── Secretary Bubble ──────────────────────────────────── */
function SecretaryBubble({ message, tip }) {
    return (
        <div className="sec-bubble">
            <div className="sec-icon">💬</div>
            <div className="sec-body">
                <p className="sec-msg"><strong>Travel Secretary:</strong> {message}</p>
                {tip && <p className="sec-tip">{tip}</p>}
            </div>
        </div>
    );
}

/* ─── Timeline Row ──────────────────────────────────────── */
function TlRow({ time, title, desc, cost, routeUrl, isLast, icon }) {
    return (
        <div className={`tl-row${isLast ? ' tl-last' : ''}`}>
            <div className="tl-time">{time}</div>
            <div className="tl-spine">
                <div className="tl-dot" />
                {!isLast && <div className="tl-line" />}
            </div>
            <div className="tl-body">
                <div className="tl-title">
                    {icon && <span className="tl-icon">{icon}</span>}
                    {title}
                </div>
                {desc && <p className="tl-desc">{desc}</p>}
                <div className="tl-badges">
                    {cost && cost !== 'Free' && (
                        <span className="tl-cost">{cost}</span>
                    )}
                    {cost === 'Free' && (
                        <span className="tl-cost tl-cost-free">Free entry</span>
                    )}
                    {routeUrl && (
                        <a
                            className="tl-route-btn"
                            href={routeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            ● Live Route
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── Day Block ─────────────────────────────────────────── */
function DayBlock({ day, dayIdx, totalDays, weather, weatherStatus, onRemovePlace }) {
    const timedSlots = buildTimedSlots(day);
    const mealTimeLabels = {
        breakfast: '7:00 AM - 8:30 AM',
        lunch: '12:00 PM - 1:00 PM',
        dinner: '7:00 PM - 8:30 PM'
    };
    const slots = timedSlots.map((slot, i) => {
        const isLast = i === timedSlots.length - 1;

        if (slot.type === 'meal') {
            const meal = day.meals?.[slot.meal];
            if (!meal) return null;
            const icons = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' };
            const label = slot.meal.charAt(0).toUpperCase() + slot.meal.slice(1);
            return (
                <TlRow
                    key={slot.time}
                    time={mealTimeLabels[slot.meal] || slot.time}
                    title={`${label} at ${meal.name}`}
                    desc={meal.specialty}
                    cost={mealCost(meal.budget)}
                    routeUrl={liveRouteUrl(meal.name, meal.district)}
                    isLast={isLast}
                    icon={icons[slot.meal]}
                />
            );
        }

        if (slot.type === 'place') {
            const place = day.places?.filter(Boolean)?.[slot.idx];
            if (!place) return null;
            return (
                <TlRow
                    key={slot.time}
                    time={slot.time}
                    title={place.name}
                    desc={place.description}
                    cost={costFromFee(place.entryFee)}
                    routeUrl={liveRouteUrl(place.name, place.district)}
                    isLast={isLast}
                    icon="○"
                />
            );
        }

        if (slot.type === 'hotel') {
            const hotel = day.hotel;
            if (!hotel) return null;
            return (
                <TlRow
                    key={slot.time}
                    time={slot.time}
                    title={`Check-in: ${hotel.name}`}
                    desc={hotel.amenities?.join(' · ')}
                    cost={hotel.budget === 'Budget' ? '₹800/night' : hotel.budget === 'Luxury' ? '₹8000/night' : '₹3500/night'}
                    routeUrl={liveRouteUrl(hotel.name, hotel.district)}
                    isLast={isLast}
                    icon="🏨"
                />
            );
        }

        return null;
    }).filter(Boolean);

    const dayName = dayIdx === 0
        ? 'Arrival & First Impressions'
        : dayIdx === totalDays - 1
            ? 'Final Day — Farewell Memories'
            : `Exploration Day ${day.day}`;

    return (
        <div className="day-block" style={{ animationDelay: `${dayIdx * 0.1}s` }}>
            {/* Day header */}
            <div className="day-header">
                <div className="day-pill">Day {day.day}</div>
                <h3 className="day-title">{dayName}</h3>
            </div>

            {/* Secretary bubble */}
            <div className="day-body">
                <SecretaryBubble
                    message={day.assistantMessage}
                    tip={day.travelTip}
                />
                {day.interestNote && (
                    <div className="interest-note">💡 {day.interestNote}</div>
                )}

                {/* Timeline */}
                <div className="timeline-wrap">
                    {slots.length > 0 ? slots : (
                        <p className="empty-msg">No activities found for this district.</p>
                    )}
                </div>
                <div className="weather-report">
                    <div className="weather-head">
                        <div className="weather-pill">Live</div>
                        <span className="weather-title">Weather Report - Day {day.day}</span>
                    </div>
                    {weatherStatus === 'loading' && (
                        <p className="weather-note">Loading live weather forecast...</p>
                    )}
                    {weatherStatus === 'error' && (
                        <p className="weather-note">Live weather is unavailable right now.</p>
                    )}
                    {weatherStatus === 'ready' && weather && (
                        <>
                            <div className="weather-metrics">
                                <span className="weather-chip">{weather.icon} {weather.condition}</span>
                                <span className="weather-chip">High {weather.high} C</span>
                                <span className="weather-chip">Low {weather.low} C</span>
                                <span className="weather-chip">Rain {weather.rainChance}%</span>
                                <span className="weather-chip">Wind {weather.wind} km/h</span>
                            </div>
                            <p className="weather-note">{weather.advice}</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── Page ──────────────────────────────────────────────── */
export default function ItineraryPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const data = location.state?.itinerary;
    const [days, setDays] = useState(data?.itinerary || []);
    const [weatherByDay, setWeatherByDay] = useState([]);
    const [weatherStatus, setWeatherStatus] = useState('loading');

    if (!data) {
        return (
            <div>
                <Header />
                <div style={{ padding: 60, textAlign: 'center' }}>
                    <span style={{ fontSize: 64 }}>😕</span>
                    <h2 style={{ margin: '20px 0 10px', color: '#0D1B3E' }}>No itinerary found</h2>
                    <p style={{ color: '#6B84A5', marginBottom: 28 }}>Please go back and plan your trip first.</p>
                    <button className="btn-primary" onClick={() => navigate('/home')}>← Back to Home</button>
                </div>
            </div>
        );
    }

    const { tripDetails } = data;
    const removePlace = (dayIdx, placeId) => setDays(prev =>
        prev.map((d, i) => i === dayIdx ? { ...d, places: d.places.filter(p => p?.id !== placeId) } : d)
    );

    useEffect(() => {
        const loadWeather = async () => {
            try {
                setWeatherStatus('loading');
                const coords = getCoordsForState(tripDetails.state);
                const forecastDays = Math.min(Math.max(days.length, 1), 15);
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=${forecastDays}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error('Weather fetch failed');
                const json = await res.json();
                const daily = json?.daily || {};

                const mapped = Array.from({ length: forecastDays }, (_, idx) => {
                    const code = Number(daily.weather_code?.[idx] ?? -1);
                    const meta = weatherCodeMeta(code);
                    const high = Math.round(Number(daily.temperature_2m_max?.[idx] ?? 0));
                    const low = Math.round(Number(daily.temperature_2m_min?.[idx] ?? 0));
                    const rainChance = Math.round(Number(daily.precipitation_probability_max?.[idx] ?? 0));
                    const wind = Math.round(Number(daily.wind_speed_10m_max?.[idx] ?? 0));
                    const advice = rainChance >= 50
                        ? 'Carry an umbrella and keep a light rain layer.'
                        : high >= 34
                            ? 'Stay hydrated and prefer shade in the afternoon.'
                            : 'Good weather for sightseeing.';

                    return {
                        condition: meta.label,
                        icon: meta.icon,
                        high,
                        low,
                        rainChance,
                        wind,
                        advice
                    };
                });

                setWeatherByDay(mapped);
                setWeatherStatus('ready');
            } catch {
                setWeatherByDay([]);
                setWeatherStatus('error');
            }
        };

        loadWeather();
    }, [tripDetails.state, days.length]);

    return (
        <div className="itin-page">
            {/* Background */}
            <div className="itin-bg" aria-hidden="true">
                <div className="itin-orb itin-orb1" />
                <div className="itin-orb itin-orb2" />
            </div>

            <div className="itin-content">
                <Header />

                {/* Trip Banner */}
                <div className="trip-banner">
                    <div className="trip-banner-inner container">
                        <div>
                            <h2 className="trip-title">
                                Your {tripDetails.days}-Day Trip to <span>{tripDetails.state}</span> 🌏
                            </h2>
                            <div className="trip-chips">
                                <span className="trip-chip">📅 {tripDetails.days} Days</span>
                                <span className="trip-chip">
                                    {tripDetails.budget === 'Budget' ? '💰' : tripDetails.budget === 'Luxury' ? '👑' : '💳'} {tripDetails.budget}
                                </span>
                                {tripDetails.districts?.length > 0 && (
                                    <span className="trip-chip">📍 {tripDetails.districts.join(' • ')}</span>
                                )}
                                {tripDetails.interests?.length > 0 && (
                                    <span className="trip-chip">🎯 {tripDetails.interests.join(' · ')}</span>
                                )}
                            </div>
                        </div>
                        <button className="btn-outline" onClick={() => navigate('/home')}>← Plan Another Trip</button>
                    </div>
                </div>

                {/* Itinerary */}
                <div className="itin-container container">
                    {/* Top secretary intro */}
                    <div className="sec-bubble sec-intro">
                        <div className="sec-icon">✈️</div>
                        <div className="sec-body">
                            <p className="sec-msg">
                                <strong>Travel Secretary:</strong> Here is your personalised {tripDetails.days}-day itinerary for <strong>{tripDetails.state}</strong>! Each day is carefully scheduled from morning to evening — great food, iconic landmarks, and comfortable stays await you.
                            </p>
                        </div>
                    </div>

                    {days.map((day, dayIdx) => (
                        <DayBlock
                            key={day.day}
                            day={day}
                            dayIdx={dayIdx}
                            totalDays={days.length}
                            weather={weatherByDay[dayIdx]}
                            weatherStatus={weatherStatus}
                            onRemovePlace={(placeId) => removePlace(dayIdx, placeId)}
                        />
                    ))}

                    {/* End Banner */}
                    <div className="end-card">
                        <div style={{ fontSize: 52, marginBottom: 14 }}>🎉</div>
                        <h3>Your Trip is Ready!</h3>
                        <p>Have an incredible time exploring <strong>{tripDetails.state}</strong>. Travel safe, stay curious, and savour every moment of incredible India!</p>
                        <div className="end-card-actions">
                            <button className="btn-primary print-btn" style={{ marginTop: 24 }} onClick={() => window.print()}>
                                Print Plan
                            </button>
                            <button className="btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/home')}>
                                Plan Another Trip
                            </button>
                        </div>
                    </div>
                </div>

                <footer style={{ padding: '24px', textAlign: 'center', fontSize: 13, color: '#6B84A5', borderTop: '1px solid rgba(21,101,192,0.1)' }}>
                    India Tourism Planner — Your Personal AI Travel Secretary 🇮🇳
                </footer>
            </div>
        </div>
    );
}
