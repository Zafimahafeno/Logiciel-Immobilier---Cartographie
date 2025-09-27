import React, { useState, useEffect, useContext, createContext, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import api from './services/api.ts'; // Assurez-vous que cet 'api' gère les erreurs 401
import './index.css';

// Importations des composants existants
import RegistrationForm from './RegistrationForm.tsx';
import AdminDashboard from './AdminDashboard.tsx';
import TouristDashboard from './TouristDashboard.tsx';
import ListeContact from './components/ListeContact';
import Accueil from './components/Accueil.tsx';

// --- Interfaces ---
interface AuthToken {
    access: string;
    refresh: string;
}

interface User {
    username: string;
    role: 'admin_proprietaire' | 'tourist'; // Clarification des rôles
}

// --- 2. Création du Contexte d'Authentification (AuthContext) ---
interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (tokens: AuthToken, userData: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook pour utiliser le contexte facilement
const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth doit être utilisé à l’intérieur d’un AuthProvider');
    }
    return context;
};

// --- 3. Composant Fournisseur de Contexte (AuthProvider) ---
const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    // Fonction de connexion
    const login = useCallback((tokens: AuthToken, userData: User) => {
        localStorage.setItem('authToken', JSON.stringify(tokens));
        setUser(userData);
        // Redirection gérée directement dans le AuthComponent ou via la logique de routage
    }, []);

    // Fonction de déconnexion
    const logout = useCallback(() => {
        localStorage.removeItem('authToken');
        setUser(null);
        navigate('/');
    }, [navigate]);
    
    // Fonction de rafraîchissement des tokens
    const refreshAccessToken = async (refreshToken: string): Promise<string | null> => {
        try {
            const response = await api.post('/token/refresh/', {
                refresh: refreshToken,
            });
            const newAccessToken = response.data.access;
            
            // Mettre à jour le token dans localStorage
            const storedTokens = JSON.parse(localStorage.getItem('authToken') || '{}');
            localStorage.setItem('authToken', JSON.stringify({
                ...storedTokens,
                access: newAccessToken,
            }));
            
            return newAccessToken;
        } catch (error) {
            console.error('Échec du rafraîchissement du token. Déconnexion.', error);
            logout();
            return null;
        }
    };
    
    // Vérification de l'authentification au chargement
    useEffect(() => {
        const checkAuth = async () => {
            const tokenString = localStorage.getItem('authToken');
            setLoading(false);
            
            if (tokenString) {
                const authToken: AuthToken = JSON.parse(tokenString);
                let currentAccessToken = authToken.access;
                
                try {
                    // Tenter de récupérer les données avec le token existant
                    const userResponse = await api.get('/utilisateurs/me/', {
                        headers: {
                            Authorization: `Bearer ${currentAccessToken}`,
                        },
                    });
                    
                    setUser(userResponse.data as User);
                    
                } catch (err: any) {
                    // Si l'erreur est liée à l'expiration (erreur 401 ou similaire)
                    if (err.response && err.response.status === 401) {
                        // Tenter de rafraîchir le token
                        const newAccessToken = await refreshAccessToken(authToken.refresh);
                        
                        if (newAccessToken) {
                            // Si rafraîchissement réussi, réessayer de récupérer les données
                            try {
                                const userResponse = await api.get('/utilisateurs/me/', {
                                    headers: {
                                        Authorization: `Bearer ${newAccessToken}`,
                                    },
                                });
                                setUser(userResponse.data as User);
                            } catch (retryErr) {
                                console.error('Échec de la nouvelle tentative après rafraîchissement.', retryErr);
                                logout();
                            }
                        }
                    } else {
                        // Autre erreur (ex: 404, 500), déconnexion.
                        console.error('Erreur de récupération des données utilisateur:', err);
                        logout();
                    }
                }
            }
            setLoading(false);
        };
        
        checkAuth();
    }, [logout]);


    // Si toujours en chargement (vérification des tokens), ne rien afficher
    if (loading) {
        return <div className="flex justify-center items-center h-screen">Chargement...</div>;
    }
    
    const value = {
        user,
        isAuthenticated: !!user,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// --- 4. Composant de Connexion (AuthComponent) ---
const AuthComponent: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [showRegistration, setShowRegistration] = useState(false);
    
    const navigate = useNavigate();
    const { login, isAuthenticated, user } = useAuth(); // Utilisation du contexte

    // Redirection immédiate si déjà authentifié
    useEffect(() => {
        if (isAuthenticated && user) {
            if (user.role === 'admin_proprietaire') {
                navigate('/admin');
            } else {
                navigate('/tourist');
            }
        }
    }, [isAuthenticated, user, navigate]); // Dépendances du contexte

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        try {
            // 1. Obtenir les tokens
            const response = await api.post('/token/', {
                username,
                password,
            });

            const tokenData: AuthToken = response.data;
            
            // 2. Obtenir le rôle de l'utilisateur (avec le nouveau token)
            const userResponse = await api.get(`/utilisateurs/me/`, {
                headers: {
                    Authorization: `Bearer ${tokenData.access}`,
                },
            });
            const userData = userResponse.data as User;
            
            // 3. Stocker et Mettre à jour l'état global
            login(tokenData, userData);
            
            // La redirection sera gérée par l'useEffect ci-dessus
            
        } catch (err) {
            console.error('Erreur de connexion:', err);
            // Afficher une erreur amicale
            setError("Nom d'utilisateur ou mot de passe incorrect. Veuillez vérifier vos informations.");
        }
    };

    const handleRegistrationSuccess = () => {
        setShowRegistration(false);
    };
    
    // Si déjà authentifié, on ne montre rien le temps de l'effet de redirection
    if (isAuthenticated) {
        return null; 
    }

    // --- Rendu du formulaire de Connexion/Inscription ---
    return (
        <div className="flex justify-center items-center h-screen bg-base-200" data-theme="corporate">
            <div className="flex bg-base-100 shadow-xl rounded-lg overflow-hidden max-w-4xl ">
                <div className="w-1/2 hidden md:flex items-center justify-center"> 
                <img 
                  src="/sary.jpg" 
                  alt="Illustration de bienvenue" 
                  className="object-cover h-full w-full rounded-md" 
                />
              </div>
                <div className="w-full md:w-1/2 p-8 flex items-center justify-center">
                  <div className="max-w-md w-full">
                    {showRegistration ? (
                      <RegistrationForm
                        onSuccess={handleRegistrationSuccess}
                        onLoginClick={() => setShowRegistration(false)}
                      />
                    ) : (
                      <>
                        <h2 className="text-2xl font-bold text-center mb-6 text-primary">Connexion</h2>
                        <form onSubmit={handleLogin}>
                          {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
                          <div className="form-control">
                            <label className="label">
                              <span className="label-text">Nom d'utilisateur</span>
                            </label>
                            <input
                              type="text"
                              placeholder="Nom d'utilisateur"
                              className="input input-bordered w-full"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                            />
                          </div>
                          <div className="form-control mt-4">
                            <label className="label">
                              <span className="label-text">Mot de passe</span>
                            </label>
                            <input
                              type="password"
                              placeholder="Mot de passe"
                              className="input input-bordered w-full"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                            />
                          </div>
                          <div className="form-control mt-6">
                            <button type="submit" className="btn btn-primary w-full">Se connecter</button>
                          </div>
                        </form>
                        <div className="divider text-sm text-gray-500 my-4">OU</div>
                        <button
                          className="btn btn-ghost w-full"
                          onClick={() => setShowRegistration(true)}
                        >
                          S'inscrire
                        </button>
                      </>
                    )}
                  </div>
                </div>
            </div>
        </div>
      );
};

// --- 5. Composant de Route Protégée (ProtectedRoute) ---
const ProtectedRoute: React.FC<{
    element: React.ReactNode;
    allowedRoles: User['role'][];
}> = ({ element, allowedRoles }) => {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        // Rediriger vers la page de connexion si non authentifié
        return <Navigate to="/" replace />;
    }

    if (user && !allowedRoles.includes(user.role)) {
        // Rediriger vers une page d'accès refusé ou la page d'accueil si le rôle n'est pas autorisé
        return <Navigate to="/" replace />; // ou vers '/unauthorized'
    }

    return <>{element}</>;
};

// --- 6. Composant Principal (App) ---
function App() {
    return (
        <Router>
            {/* L'AuthProvider doit envelopper les Routes pour que useAuth fonctionne */}
            <AuthProvider>
                <Routes>
                    {/* Route publique pour la connexion/inscription */}
                    <Route path="/" element={<AuthComponent />} />
                    
                    {/* Routes protégées */}
                    <Route 
                        path="/admin" 
                        element={<ProtectedRoute 
                            element={<AdminDashboard />} 
                            allowedRoles={['admin_proprietaire']} 
                        />} 
                    />
                    <Route 
                        path="/tourist" 
                        element={<ProtectedRoute 
                            element={<TouristDashboard />} 
                            allowedRoles={['tourist', 'admin_proprietaire']} 
                        />} 
                    />
                    
                    {/* Exemple de sous-route protégée pour l'administrateur */}
                    <Route 
                        path="/admin/contacts" 
                        element={<ProtectedRoute 
                            element={<ListeContact />} 
                            allowedRoles={['admin_proprietaire']} 
                        />} 
                    />
                    
                    {/* La route d'Accueil n'est pas utilisée ici, à moins que vous ayez une autre page publique */}
                    {/* <Route path="/accueil" element={<Accueil />} /> */}
                    
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;