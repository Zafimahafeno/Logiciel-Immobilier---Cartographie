# immobilier/views.py
from rest_framework import viewsets, status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .permissions import IsOwnerOrReadOnly
from .models import (
    Propriete, Utilisateur, Contact, StatistiqueVente,
    AnnonceRecherche, LieuTouristique, Avis, Favori, Video, Image
)
from .serializers import (
    ProprieteSerializer, UtilisateurSerializer, ContactSerializer,
    StatistiqueVenteSerializer, AnnonceRechercheSerializer,
    LieuTouristiqueSerializer, AvisSerializer, FavoriSerializer,
    VideoSerializer, ImageSerializer, UserRegistrationSerializer
)


class UtilisateurViewSet(viewsets.ModelViewSet):
    queryset = Utilisateur.objects.all()
    serializer_class = UtilisateurSerializer

class ProprieteViewSet(viewsets.ModelViewSet):
    queryset = Propriete.objects.all()
    serializer_class = ProprieteSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def perform_create(self, serializer):
        # Associer la propriété à l'utilisateur actuellement connecté
        serializer.save(utilisateur=self.request.user)

class AnnonceRechercheViewSet(viewsets.ModelViewSet):
    queryset = AnnonceRecherche.objects.all()
    serializer_class = AnnonceRechercheSerializer

class ContactViewSet(viewsets.ModelViewSet):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer

class StatistiqueVenteViewSet(viewsets.ModelViewSet):
    queryset = StatistiqueVente.objects.all()
    serializer_class = StatistiqueVenteSerializer

class FavoriViewSet(viewsets.ModelViewSet):
    queryset = Favori.objects.all()
    serializer_class = FavoriSerializer

class LieuTouristiqueViewSet(viewsets.ModelViewSet):
    queryset = LieuTouristique.objects.all()
    serializer_class = LieuTouristiqueSerializer

class AvisViewSet(viewsets.ModelViewSet):
    queryset = Avis.objects.all()
    serializer_class = AvisSerializer

class VideoViewSet(viewsets.ModelViewSet):
    queryset = Video.objects.all()
    serializer_class = VideoSerializer

class ImageViewSet(viewsets.ModelViewSet):
    queryset = Image.objects.all()
    serializer_class = ImageSerializer

# La vue d'inscription est simplifiée et sécurisée
class UserRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid(raise_exception=True):
            user = serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MeView(generics.RetrieveAPIView):
    serializer_class = UtilisateurSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        # Cette méthode renvoie l'objet utilisateur actuellement authentifié.
        return self.request.user