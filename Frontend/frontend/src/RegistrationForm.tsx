import React, { useState, useEffect } from 'react';
import api from './services/api';
import PropertyForm from './components/PropertyForm.tsx';
import Modal from './components/Modal.tsx';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [properties, setProperties] = useState([]);
  const [adminName, setAdminName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
  
  // Fonction pour récupérer le nom de l'utilisateur depuis le token JWT stocké localement
  const getAdminNameFromToken = () => {
    const tokenString = localStorage.getItem('authToken');
    if (tokenString) {
      try {
        const token = JSON.parse(tokenString);
        // Assurez-vous que la clé 'username' ou 'name' existe dans le jeton
        if (token.utilisateurs && token.utilisateurs.username) {
          setAdminName(token.utilisateurs.username);
        } else {
          setAdminName('Admin');
        }
      } catch (e) {
        console.error("Échec du parsing du token:", e);
        setAdminName('Admin');
      }
    } else {
      setAdminName('Invité');
    }
  };

  useEffect(() => {
    fetchProperties();
    getAdminNameFromToken();
  }, []);

  const handleFormSuccess = () => {
    setIsModalOpen(false);
    fetchProperties();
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
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
            Ajouter une annonce
          </button>
        </div>

        {properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property: any) => (
              <div key={property.id} className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                <h3 className="text-lg font-bold text-gray-800">{property.titre}</h3>
                <p className="text-gray-600">Prix: {property.prix} ar</p>
                <p className="text-gray-600">Prix: {property.prix} ar</p>
                <p className="text-sm mt-1">Statut: <span className={`font-semibold ${property.est_vendue ? 'text-red-500' : 'text-green-500'}`}>{property.est_vendue ? 'Vendue' : 'Disponible'}</span></p>
                <div className="mt-4 space-x-2">
                  <button className="btn btn-sm btn-info">Modifier</button>
                  <button className="btn btn-sm btn-warning">Supprimer</button>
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajouter une annonce">
        <PropertyForm onSuccess={handleFormSuccess} />
      </Modal>
    </div>
  );
};

export default AdminDashboard;
