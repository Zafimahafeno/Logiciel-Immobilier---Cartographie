# immobilier/serializers.py
from rest_framework import serializers
from .models import Propriete, Utilisateur, Contact, StatistiqueVente, AnnonceRecherche, LieuTouristique, Avis, Favori, Video, Image

class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = ['id', 'username', 'email', 'role']

class ProprieteSerializer(serializers.ModelSerializer):
    utilisateur = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Propriete
        fields = ['id', 'titre', 'description', 'prix', 'est_vendue', 'latitude', 'longitude', 'localisation', 'utilisateur']

class AnnonceRechercheSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnnonceRecherche
        fields = '__all__'

class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = '__all__'

class StatistiqueVenteSerializer(serializers.ModelSerializer):
    class Meta:
        model = StatistiqueVente
        fields = '__all__'

class FavoriSerializer(serializers.ModelSerializer):
    class Meta:
        model = Favori
        fields = '__all__'

class LieuTouristiqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = LieuTouristique
        fields = '__all__'

class AvisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Avis
        fields = '__all__'

class VideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Video
        fields = '__all__'

class ImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Image
        fields = '__all__'

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Utilisateur
        fields = ('username', 'email', 'password', 'role')

    def create(self, validated_data):
        user = Utilisateur.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            role=validated_data['role']
        )
        return user