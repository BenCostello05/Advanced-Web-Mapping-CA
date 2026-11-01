from rest_framework import serializers
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from stadiums.models import Stadium

class StadiumSeralizer(GeoFeatureModelSerializer):
    class Meta:
        model = Stadium
        geo_field = "location"
        fields = [
            'id','name','website','operator','capacity', 'wheelchair_access','location',
            'latitude','longitude'
        ]
