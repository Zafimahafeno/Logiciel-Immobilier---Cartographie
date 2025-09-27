// src/components/ListeContact.tsx
import React from 'react';

const ListeContact: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <h2 className="text-4xl font-bold text-gray-800 mb-4">Liste des Contacts</h2>
      <p className="text-lg text-gray-600 text-center">
        Cette page sera utilisée pour afficher et gérer les contacts clients.
      </p>
    </div>
  );
};

export default ListeContact;