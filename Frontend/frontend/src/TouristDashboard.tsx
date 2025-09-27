// src/TouristDashboard.tsx
import React from 'react';

interface TouristDashboardProps {
    onLogout: () => void;
}

const TouristDashboard: React.FC<TouristDashboardProps> = ({ onLogout }) => {
    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Tableau de bord du touriste</h1>
            <p className="mb-4">Bienvenue, Touriste !</p>
            <button onClick={onLogout} className="btn btn-error">
                Se déconnecter
            </button>
        </div>
    );
};

export default TouristDashboard;