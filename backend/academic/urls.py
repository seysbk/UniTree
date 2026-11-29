from django.urls import path
from .api_views import (
    LoginView, LogoutView, NodeChildrenView, NodeCollectionView,
    NodeMutationView, NodePathView, SearchView, UniversityDetailView,
    UniversityListView, UniversityStatisticsView, UniversityTraversalsView,
    UniversityTreeView,
)
from .views import health_check

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('universities/', UniversityListView.as_view()),
    path('universities/<uuid:university_id>/', UniversityDetailView.as_view()),
    path('universities/<uuid:university_id>/tree/', UniversityTreeView.as_view()),
    path('universities/<uuid:university_id>/statistics/', UniversityStatisticsView.as_view()),
    path('universities/<uuid:university_id>/traversals/', UniversityTraversalsView.as_view()),
    path('nodes/', NodeCollectionView.as_view()),
    path('nodes/<uuid:node_id>/', NodeMutationView.as_view()),
    path('nodes/<uuid:node_id>/children/', NodeChildrenView.as_view()),
    path('nodes/<uuid:node_id>/path/', NodePathView.as_view()),
    path('search/', SearchView.as_view()),
    path('auth/login/', LoginView.as_view()),
    path('auth/logout/', LogoutView.as_view()),
]
