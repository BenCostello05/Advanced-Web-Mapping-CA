from django.contrib.gis.db import models

# Create your models here.

class Stadium(models.Model):

    name = models.CharField(max_length=200)
    website = models.CharField(max_length=300, null=True, blank=True)
    capacity = models.IntegerField(null=True, blank=True)
    operator = models.CharField(max_length=200, null=True, blank=True)
    wheelchair_access = models.CharField(max_length=50, null=True, blank=True)
    location = models.PointField(srid=4326)
    latitude =  models.FloatField()
    longitude = models.FloatField()

    def __str__(self):
        return f"{self.name}"

    class Meta:
        db_table = 'stadiums_stadium'

