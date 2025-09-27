# immobilier/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UtilisateurViewSet, ProprieteViewSet, AnnonceRechercheViewSet,
    ContactViewSet, StatistiqueVenteViewSet, FavoriViewSet,
    LieuTouristiqueViewSet, AvisViewSet, VideoViewSet, ImageViewSet,
    UserRegistrationView, MeView
)

router = DefaultRouter()
router.register(r'utilisateurs', UtilisateurViewSet)
router.register(r'proprietes', ProprieteViewSet)
router.register(r'annonces-recherche', AnnonceRechercheViewSet)
router.register(r'contacts', ContactViewSet)
router.register(r'statistiques', StatistiqueVenteViewSet)
router.register(r'favoris', FavoriViewSet)
router.register(r'lieux-touristiques', LieuTouristiqueViewSet)
router.register(r'avis', AvisViewSet)
router.register(r'videos', VideoViewSet)
router.register(r'images', ImageViewSet)

urlpatterns = [
    path('utilisateurs/me/', MeView.as_view(), name='me'),
    path('register/', UserRegistrationView.as_view(), name='register'),
    path('', include(router.urls)),
]