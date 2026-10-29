from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.gis.geos import Point
from django.contrib.gis.db.models.functions import Distance
from django.contrib.gis.measure import D


from stadiums.models import Stadium
from .serializers import StadiumSeralizer

class StadiumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Stadium.objects.all()
    serializer_class = StadiumSeralizer
    pagination_class = None

    @action(detail=False, methods=['get'])
    def radius(self,request):
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')
        distance_km = request.query_params.get('distance')

        if not lat or not lng or not distance_km:
            return Response(
                {'error': 'lat, lng and distance parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point = Point(float(lng), float(lat), srid=4326)

            nearby_Stadiums = Stadium.objects.filter(
                location__distance_lte=(point, D(km=distance_km))
            ).annotate(
                distance=Distance('location', point)
            ).order_by('distance')

            serializer = self.get_serializer(nearby_Stadiums, many=True)

            for data, stadium in zip(serializer.data["features"], nearby_Stadiums):
                data['distance_km'] = round(stadium.distance.km, 2)

            return Response({
                "radius_km": distance_km,
                "total_found": len(serializer.data["features"]),
                "stadiums": serializer.data,
            })


        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates or distance'},
                status=status.HTTP_400_BAD_REQUEST
            )
