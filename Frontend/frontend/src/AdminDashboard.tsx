import React, { useState, useEffect } from 'react';
import api from './services/api';
import PropertyForm from './components/PropertyForm.tsx';
import Modal from './components/Modal.tsx';
import type { Property } from './types'; // Assurez-vous d'avoir défini le type Property

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  // Mise à jour du type de properties et ajout de propertyToEdit
  const [properties, setProperties] = useState<Property[]>([]);
  const [adminName, setAdminName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | undefined>(undefined); // Nouvelle variable d'état

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await api.get('/proprietes/');
      setProperties(response.data);
    } catch (err) {
      console.error('Erreur lors de la récupération des propriétés:', err);
      setError('Échec de la récupération des propriétés.');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchAdminName = async () => {
    try {
      const response = await api.get('/utilisateurs/me/');
      if (response.data && response.data.username) {
        setAdminName(response.data.username);
      } else {
        setAdminName('Admin');
      }
    } catch (err: any) {
      console.error("Erreur lors de la récupération du nom de l'administrateur:", err.response ? err.response.status : err.message);
      if (err.response && err.response.status === 401) {
        setError("Autorisation refusée. Veuillez vérifier votre jeton d'authentification.");
      }
      setAdminName('Admin'); // Fallback au cas où l'appel échoue
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchAdminName();
  }, []);

  const handleFormSuccess = () => {
    setIsModalOpen(false);
    setPropertyToEdit(undefined); // Réinitialise l'édition après succès
    fetchProperties();
  };

  // Gère le clic sur le bouton Modifier
  const handleEditClick = (property: Property) => {
    setPropertyToEdit(property);
    setIsModalOpen(true);
  };
  
  // Gère le clic sur le bouton Supprimer
  const handleDeleteClick = async (propertyId: number) => {
    // Utilisation d'une modale de confirmation personnalisée serait préférable ici
    const confirmed = window.confirm("Êtes-vous sûr de vouloir supprimer cette propriété ?");
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/proprietes/${propertyId}/`);
      fetchProperties(); // Rafraîchit la liste après la suppression
    } catch (err: any) {
      console.error('Erreur lors de la suppression de la propriété:', err);
      
      let errorMessage = 'Échec de la suppression de la propriété.';

      // Gère 403 (Forbidden) et 401 (Unauthorized)
      if (err.response && err.response.status === 403) {
        errorMessage = "Autorisation insuffisante : vous n'avez pas la permission de supprimer cette propriété.";
      } else if (err.response && err.response.status === 401) {
        errorMessage = "Non autorisé : vous devez être connecté pour supprimer cette propriété.";
      }

      // Utilisation d'un `alert` pour informer l'utilisateur de l'erreur
      alert(errorMessage);
    }
  };

  if (loading) {
    return <div>Chargement...</div>;
  }

  if (error) {
    return <div>Erreur: {error}</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
      {/* En-tête avec navigation horizontale */}
      <header className="bg-blue-800 text-white p-4 shadow-md flex justify-between items-center">
        <div className="flex items-center space-x-6">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <nav className="flex space-x-4">
            <a href="#" className="p-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
              Accueil
            </a>
            <a href="#" className="p-2 rounded-md bg-blue-700 font-semibold">
              Annonces
            </a>
            <a href="#" className="p-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
              Liste de contacts
            </a>
          </nav>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-lg">Bonjour, {adminName}</span>
          <button onClick={onLogout} className="btn btn-sm btn-error">
            Déconnexion
          </button>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Liste des Propriétés</h2>
          {/* Mise à jour de l'onClick pour l'ajout pour réinitialiser propertyToEdit */}
          <button onClick={() => { setPropertyToEdit(undefined); setIsModalOpen(true); }} className="btn btn-primary">
            Ajouter une annonce
          </button>
        </div>

        {properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property: any) => (
              <div key={property.id} className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                <h3 className="text-lg font-bold text-gray-800">{property.titre}</h3>
                <p className="text-gray-600">Prix: {property.prix} ar</p>
                <p className="text-gray-600">Localisation: {property.localisation}</p>
                <p className="text-sm mt-1">Statut: <span className={`font-semibold ${property.est_vendue ? 'text-red-500' : 'text-green-500'}`}>{property.est_vendue ? 'Vendue' : 'Disponible'}</span></p>
                <p className="text-gray-600">Longitude: {property.longitude}</p>
                <p className="text-gray-600">Latitude: {property.latitude}</p>
                <div className="mt-4 space-x-2">
                  {/* Liaison de la fonction handleEditClick */}
                  <button onClick={() => handleEditClick(property)} className="btn btn-sm btn-info">Modifier</button>
                  {/* Liaison de la fonction handleDeleteClick */}
                  <button onClick={() => handleDeleteClick(property.id)} className="btn btn-sm btn-warning">Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-10">Aucune propriété trouvée.</p>
        )}
      </main>

      {/* Footer avec animation */}
      <footer className="bg-gray-800 text-white p-4 text-center">
        <p className="text-sm tracking-wide">
          <span className="animate-pulse">✨</span> 
          Trouvez la propriété de vos rêves. 
          <span className="animate-pulse">✨</span>
        </p>
      </footer>

      {/* Mise à jour de la Modale pour gérer l'ajout et la modification */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={propertyToEdit ? "Modifier une annonce" : "Ajouter une annonce"}
      >
        <PropertyForm 
          onSuccess={handleFormSuccess} 
          propertyToEdit={propertyToEdit}
          allProperties={properties} // Passe toutes les propriétés pour la carte
        />
      </Modal>
    </div>
  );
};

export default AdminDashboard;
