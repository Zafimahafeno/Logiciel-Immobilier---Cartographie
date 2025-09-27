# immobilier/permissions.py
from rest_framework import permissions

class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Permission personnalisée pour n'autoriser que les propriétaires d'un objet
    à le modifier ou le supprimer. Les permissions de lecture sont accordées à tous.
    """
    def has_object_permission(self, request, view, obj):
        # Les permissions de lecture sont autorisées pour toutes les requêtes (GET, HEAD, OPTIONS).
        if request.method in permissions.SAFE_METHODS:
            return True

        # Les permissions d'écriture (PUT, PATCH, DELETE) ne sont autorisées qu'au propriétaire.
        return obj.utilisateur == request.user