from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import StadiumViewSet, CountryViewSet

router = DefaultRouter()
router.register(r'stadiums', StadiumViewSet)
router.register(r'countries', CountryViewSet)

urlpatterns = [
    path('', include(router.urls))
]


