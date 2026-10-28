from django.shortcuts import render
from rest_framework import viewsets


from stadiums.models import Stadium
from .serializers import StadiumSeralizer

class StadiumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Stadium.objects.all()
    serializer_class = StadiumSeralizer
    pagination_class = None
