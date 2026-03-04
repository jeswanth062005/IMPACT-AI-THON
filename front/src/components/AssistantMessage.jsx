import React from 'react';

export default function AssistantMessage({ message, icon = '🤖', note = null }) {
    return (
        <div className="assistant-bubble fade-in">
            <div className="assistant-avatar">{icon}</div>
            <div className="assistant-text">
                <strong>Travel Secretary:</strong> {message}
                {note && <p style={{ marginTop: 6, color: '#5A9EF8', fontStyle: 'italic' }}>{note}</p>}
            </div>
        </div>
    );
}
