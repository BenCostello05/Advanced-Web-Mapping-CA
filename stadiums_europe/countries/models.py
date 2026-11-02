from django.contrib.gis.db import models

# Create your models here.
class Country(models.Model):
    name =  models.CharField(max_length=200)
    geometry = models.MultiPolygonField(srid=4326)

    def __str__(self):
        return f"{self.name}"

    class Meta:
        db_table = 'countries_country'
