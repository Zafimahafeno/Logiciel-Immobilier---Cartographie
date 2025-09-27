import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, FeatureGroup, Polygon } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Importez le CSS de Leaflet
import 'leaflet-draw/dist/leaflet.draw.css'; // Importez le CSS de Leaflet.draw
import api from '../services/api';
import type { Property } from '../types';

// Correction de l'icône de marqueur par défaut de Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

interface PropertyFormProps {
  onSuccess: (action: 'ajout' | 'modification') => void;
  propertyToEdit?: Property;
}

const PropertyForm: React.FC<PropertyFormProps> = ({ onSuccess, propertyToEdit }) => {
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    prix: '',
    localisation: '',
    longitude : '',
    latitude : '',
    estVendue: false,
  });
  const [polygonCoords, setPolygonCoords] = useState<L.LatLngExpression[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gère la modification d'une propriété existante
  useEffect(() => {
    if (propertyToEdit) {
      setFormData({
        titre: propertyToEdit.titre,
        description: propertyToEdit.description,
        prix: propertyToEdit.prix.toString(),
        localisation: propertyToEdit.localisation,
        longitude : propertyToEdit.longitude,
        latitude : propertyToEdit.latitude,
        estVendue: propertyToEdit.est_vendue,
      });
      try {
        const coords = JSON.parse(propertyToEdit.localisation_polygon || '[]');
        setPolygonCoords(coords);
      } catch (e) {
        setPolygonCoords([]);
      }
    }
  }, [propertyToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handlePolygonChange = (e: any) => {
    const polygon = (e.layer as L.Polygon);
    setPolygonCoords(polygon.getLatLngs()[0] as L.LatLngExpression[]);
  };

  const handlePolygonEdit = (e: any) => {
    e.layers.eachLayer((layer: any) => {
      setPolygonCoords(layer.getLatLngs()[0]);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (polygonCoords.length < 3) {
      setError("Veuillez tracer le terrain sur la carte (au moins 3 points).");
      setLoading(false);
      return;
    }

    // Calculer les coordonnées moyennes du polygone
    const totalLat = polygonCoords.reduce((sum, coord) => sum + (coord as L.LatLng).lat, 0);
    const totalLng = polygonCoords.reduce((sum, coord) => sum + (coord as L.LatLng).lng, 0);
    const centerLat = totalLat / polygonCoords.length;
    const centerLng = totalLng / polygonCoords.length;

    const dataToSend = {
      ...formData,
      prix: parseFloat(formData.prix),
      localisation_polygon: JSON.stringify(polygonCoords),
      est_vendue: formData.estVendue,
      latitude: centerLat,
      longitude: centerLng,
    };

    try {
      if (propertyToEdit) {
        await api.patch(`/proprietes/${propertyToEdit.id}/`, dataToSend);
        onSuccess('modification');
      } else {
        await api.post('/proprietes/', dataToSend);
        onSuccess('ajout');
      }
      setFormData({
        titre: '',
        description: '',
        prix: '',
        localisation: '',
        longitude: '',
        latitude: '',
        estVendue: false,
      });
      setPolygonCoords([]); // Réinitialise le polygone
    } catch (err) {
      console.error("Erreur lors de l'opération:", err);
      setError("Échec de l'opération. Veuillez vérifier les champs et l'autorisation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    // Conteneur principal: Plein écran, centré, avec fond sombre
    <div className="min-h-screen bg-slate-950 flex flex-col items-center">
      <div className="w-full h-full bg-red shadow-none rounded-none overflow-hidden">
        <form onSubmit={handleSubmit} className="h-full p-4 md:p-8">
          <h1 className="text-3xl font-extrabold text-cyan-400 mb-8 border-b border-slate-700 pb-3">
            {propertyToEdit ? 'Modifier l\'Annonce' : 'Créer une Nouvelle Annonce'}
          </h1>

          {/* Messages d'erreur */}
          {error && (
            <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
            
            {/* Colonne de la Carte: Prend 2/3 de la largeur (Plein écran optimisé) */}
            <div className="lg:col-span-2 flex flex-col">
              <label className="text-lg font-semibold text-slate-300 mb-2">
                🌐 Tracer le périmètre du terrain sur la carte
              </label>
              <div className="w-full rounded-lg overflow-hidden border border-slate-700 shadow-lg flex-grow map-container" style={{ minHeight: '400px', height: '100%' }}>
                <MapContainer
                  center={[-18.9167, 47.5167]} // Antananarivo, Madagascar
                  zoom={12}
                  scrollWheelZoom={true}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <FeatureGroup>
                    <EditControl
                      position="topright"
                      onCreated={handlePolygonChange}
                      onEdited={handlePolygonEdit}
                      onDeleted={() => setPolygonCoords([])}
                      draw={{ marker: false, circle: false, circlemarker: false, polyline: false, rectangle: false }}
                    />
                    {polygonCoords.length > 0 && (
                      <Polygon
                        positions={polygonCoords}
                        color="green"
                        fillColor="red"
                        fillOpacity={0.4}
                      />
                    )}
                  </FeatureGroup>
                </MapContainer>
              </div>
              {polygonCoords.length > 0 && (
                <p className="mt-2 text-sm text-slate-400">
                  <span className="font-bold text-cyan-400">{polygonCoords.length}</span> points tracés.
                </p>
              )}
            </div>

            {/* Colonne du Formulaire: Prend 1/3 de la largeur */}
            <div className="lg:col-span-1 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="form-control">
                  <label className="label"><span className="label-text font-medium text-slate-400">Titre de l'annonce</span></label>
                  <input type="text" name="titre" value={formData.titre} onChange={handleChange} className="input input-bordered input-md w-full bg-slate-800 text-white border-slate-700 focus:border-cyan-400" required />
                </div>
                
                <div className="form-control">
                  <label className="label"><span className="label-text font-medium text-slate-400">Prix (en chiffres)</span></label>
                  <input type="number" name="prix" value={formData.prix} onChange={handleChange} className="input input-bordered input-md w-full bg-slate-800 text-white border-slate-700 focus:border-cyan-400" required />
                </div>
                
                <div className="form-control">
                  <label className="label"><span className="label-text font-medium text-slate-400">Adresse / Localisation textuelle</span></label>
                  <input type="text" name="localisation" value={formData.localisation} onChange={handleChange} className="input input-bordered input-md w-full bg-slate-800 text-white border-slate-700 focus:border-cyan-400" required />
                </div>
                
                <div className="form-control">
                  <label className="label"><span className="label-text font-medium text-slate-400">Description détaillée</span></label>
                  <textarea name="description" value={formData.description} onChange={handleChange} className="textarea textarea-bordered h-24 w-full bg-slate-800 text-white border-slate-700 focus:border-cyan-400" required />
                </div>
                
                {/* Checkbox de statut */}
                <div className="form-control flex items-center mt-4 pt-2 border-t border-slate-700">
                  <label className="label cursor-pointer justify-between w-full">
                    <span className="label-text font-semibold text-slate-300">Statut : Est vendue ?</span>
                    <input type="checkbox" name="estVendue" checked={formData.estVendue} onChange={handleChange} className="checkbox checkbox-lg checkbox-primary" />
                  </label>
                </div>
              </div>

              {/* Bouton de soumission */}
              <div className="mt-6 pt-4 border-t border-slate-700">
                <button type="submit" className="btn btn-block bg-cyan-600 hover:bg-cyan-700 text-white text-lg py-3 transition-colors duration-200" disabled={loading || polygonCoords.length < 3}>
                  {loading ? 'Sauvegarde...' : propertyToEdit ? 'Mettre à jour' : 'Créer l\'Annonce'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyForm;
