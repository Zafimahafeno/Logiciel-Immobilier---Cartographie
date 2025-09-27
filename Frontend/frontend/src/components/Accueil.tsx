// src/components/Accueil.tsx
import React from 'react';

const Accueil: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <h2 className="text-4xl font-bold text-gray-800 mb-4">Bienvenue sur votre Dashboard</h2>
      <p className="text-lg text-gray-600 text-center">
        Utilisez les liens de navigation ci-dessus pour gérer vos annonces, contacts et d'autres informations.
      </p>
    </div>
  );
};

export default Accueil;