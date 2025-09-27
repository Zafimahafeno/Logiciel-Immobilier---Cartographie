from django.db import models
from django.contrib.auth.models import AbstractUser

from django.db import models
from django.contrib.auth.models import AbstractUser

class Utilisateur(AbstractUser):
    ROLE_CHOICES = (
        ('admin_proprietaire', 'Admin/Propriétaire'),
        ('acheteur_touriste', 'Acheteur/Touriste'),
    )
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='acheteur_touriste')

    # Ajout des related_name pour résoudre le conflit
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='utilisateurs',
        blank=True,
        help_text='The groups this user belongs to. A user will get all permissions granted to each of their groups.',
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='utilisateurs',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions',
    )
# immo/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser

# ... (les autres classes de modèles)

class Propriete(models.Model):
    titre = models.CharField(max_length=255)
    description = models.TextField()
    prix = models.DecimalField(max_digits=10, decimal_places=2)
    latitude = models.FloatField()
    longitude = models.FloatField()
    date_publication = models.DateTimeField(auto_now_add=True)
    est_vendue = models.BooleanField(default=False)
    localisation = models.CharField(max_length=255, default='') # AJOUTEZ CETTE LIGNE
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='proprietes_publiees')
    acheteur_final = models.ForeignKey(Utilisateur, on_delete=models.SET_NULL, null=True, blank=True, related_name='proprietes_achetees')

class Image(models.Model):
    url_image = models.URLField()
    est_apercu = models.BooleanField(default=False)
    propriete = models.ForeignKey(Propriete, on_delete=models.CASCADE)

class Video(models.Model):
    url_video = models.URLField()
    titre_video = models.CharField(max_length=255)
    propriete = models.ForeignKey(Propriete, on_delete=models.CASCADE)

class AnnonceRecherche(models.Model):
    type_bien = models.CharField(max_length=100)
    localisation = models.CharField(max_length=255)
    prix_min = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    prix_max = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    description = models.TextField()
    date_publication = models.DateTimeField(auto_now_add=True)
    acheteur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)

class Contact(models.Model):
    message = models.TextField()
    date_envoi = models.DateTimeField(auto_now_add=True)
    propriete = models.ForeignKey(Propriete, on_delete=models.CASCADE)
    acheteur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)

class StatistiqueVente(models.Model):
    propriete = models.OneToOneField(Propriete, on_delete=models.CASCADE)
    nombre_vues = models.IntegerField(default=0)
    nombre_contacts = models.IntegerField(default=0)
    date_maj = models.DateTimeField(auto_now=True)

class LieuTouristique(models.Model):
    nom_lieu = models.CharField(max_length=255)
    description = models.TextField()
    latitude = models.FloatField()
    longitude = models.FloatField()
    note_moyenne = models.FloatField(default=0.0)
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)

class Avis(models.Model):
    texte_avis = models.TextField()
    note = models.IntegerField()
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    lieu_touristique = models.ForeignKey(LieuTouristique, on_delete=models.CASCADE)

class Favori(models.Model):
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    propriete = models.ForeignKey(Propriete, on_delete=models.CASCADE)

    class Meta:
        unique_together = ('utilisateur', 'propriete',)