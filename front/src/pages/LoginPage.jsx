import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import './LoginPage.css';

export default function LoginPage() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [age, setAge] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmedUser = username.trim();
        const ageNum = Number(age);

        if (!trimmedUser) {
            setError('Please enter your username.');
            return;
        }
        if (!Number.isFinite(ageNum) || ageNum < 1) {
            setError('Please enter a valid age.');
            return;
        }

        localStorage.setItem('itpUser', JSON.stringify({
            username: trimmedUser,
            age: ageNum
        }));

        navigate('/home');
    };

    return (
        <div className="login-page">
            <div className="login-bg" aria-hidden="true" />
            <div className="login-content">
                <Header />
                <div className="login-wrap container">
                    <div className="login-card card">
                        <h2 className="login-title">Login to Continue</h2>
                        <p className="login-subtitle">Enter your username and age to plan your trip.</p>
                        {error && <div className="login-error">⚠️ {error}</div>}
                        <form className="login-form" onSubmit={handleSubmit}>
                            <label className="login-label" htmlFor="username">Username</label>
                            <input
                                id="username"
                                className="login-input"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter username"
                            />

                            <label className="login-label" htmlFor="age">Age</label>
                            <input
                                id="age"
                                className="login-input"
                                type="number"
                                min={1}
                                value={age}
                                onChange={(e) => setAge(e.target.value)}
                                placeholder="Enter age"
                            />

                            <button type="submit" className="btn-primary login-btn">Continue to Planner</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
