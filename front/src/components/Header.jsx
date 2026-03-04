import React from 'react';
import './Header.css';

export default function Header() {
    return (
        <header className="header">
            <div className="container header-inner">
                <div className="header-brand">
                    <img src="/icon.jpg" alt="India Tourism Logo" className="header-logo" />
                    <div>
                        <h1 className="header-title">India Tourism Planner</h1>
                        <p className="header-tagline">Your Personal AI Travel Secretary 🇮🇳</p>
                    </div>
                </div>
                <nav className="header-nav">
                    <span className="nav-badge">Explore All of India</span>
                </nav>
            </div>
        </header>
    );
}
