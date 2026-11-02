from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.gis.geos import Point, Polygon
from django.contrib.gis.db.models.functions import Distance
from django.contrib.gis.measure import D
import json


from stadiums.models import Stadium
from countries.models import Country
from .serializers import StadiumSeralizer, CountrySeralizer
from .filters import StadiumFilter

class StadiumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Stadium.objects.all()
    serializer_class = StadiumSeralizer
    pagination_class = None

    def get_queryset(self):
        queryset = Stadium.objects.all()

        country = self.request.query_params.get('country')

        if country:
            country_filter = Country.objects.get(name=country)
            queryset = queryset.filter(
                location__within=country_filter.geometry
            )
        return queryset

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
        
    @action(detail=False, methods=['get'])
    def nearest(self,request):
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')

        if not lat or not lng:
            return Response(
                {'error': 'lat, lng and distance parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point = Point(float(lng), float(lat), srid=4326)

            nearest_Stadiums = Stadium.objects.annotate(
                distance=Distance('location', point)
            ).order_by('distance')[0:11]

            serializer = self.get_serializer(nearest_Stadiums, many=True)

            for index, (data, stadium) in enumerate(zip(serializer.data["features"], nearest_Stadiums), 0):
                data['distance_km'] = round(stadium.distance.km, 2)
                data["rank"] = index;
            
            return Response({
                "total_found": len(serializer.data["features"]),
                "stadiums": serializer.data,
            })
        
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'])
    def within_bounds(self, request):

        points = json.loads(request.query_params.get('points'))

        if len(points) != 4:
            return Response(
                {'error : 4 points are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        polygon_points = [(point[1], point[0]) for point in points]
        polygon_points.append(polygon_points[0])

        containment_boundary = Polygon(polygon_points,srid=4326)

        try:
            stadiums_in_bounds = Stadium.objects.filter(
                location__within=containment_boundary
            )

            serializer = self.get_serializer(stadiums_in_bounds, many=True)
            return Response({
                "total_found": len(serializer.data["features"]),
                "stadiums": serializer.data,
            })

        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid bounding box coordinates'},
                status=status.HTTP_400_BAD_REQUEST
            )

        
    @action(detail=False, methods=['get'])
    def distance(self, request):

        points = json.loads(request.query_params.get('points'))

        if len(points) != 2:
            return Response(
                {'error : 2 points are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point1 = Point(float(points[0][1]), float(points[0][0]), srid=4326)
            point2 = Point(float(points[1][1]), float(points[1][0]), srid=4326)

            distance_stadiums = Stadium.objects.filter(
                location=point2
            ).annotate(
                distance=Distance('location', point1)
            )

            distance_km = round(distance_stadiums[0].distance.km,2)
            
            return Response({
                "distance_km": distance_km,
            })
        
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates'},
                status=status.HTTP_400_BAD_REQUEST
            )


class CountryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Country.objects.all()
    serializer_class = CountrySeralizer
    pagination_class = None

    def get_queryset(self):
        queryset = Stadium.objects.all()

        return queryset

    @action(detail=False, methods=['get'])
    def countries_with_stadiums(self, request):

        results = []

        for country in self.queryset:
            has_stadiums = Stadium.objects.filter(
                location__within=country.geometry
            ).exists()

            if has_stadiums:
                results.append(country.name)

        return Response(results)
        






        