from django.core.management.base import BaseCommand
from countries.models import Country
from django.contrib.gis.geos import Point, GEOSGeometry
from pathlib import Path
import json
class Command(BaseCommand):

    def handle(self, *args, **options):

        Country.objects.all().delete();

        with open(Path(__file__).resolve().parent/"europe_countries.geojson") as file:
            data = json.load(file)

            created_count = 0
            updated_count = 0

            for feature in data["features"]:
                properties = feature["properties"]
                name = properties["NAME_ENGL"]

                geometry = GEOSGeometry(json.dumps(feature["geometry"]))
                
                try:
                    country,created = Country.objects.get_or_create(
                        name=name,
                        defaults={
                            "geometry": geometry,
                        }
                    )

                    if created:
                        created_count += 1
                        self.stdout.write(
                            self.style.SUCCESS(f" Created: {name}")
                        )
                    else:
                        updated_count += 1
                        self.stdout.write(
                            self.style.WARNING(f"  Already exists: {name}")
                        )
                except Exception as e:
                    self.stdout.write(
                        self.style.ERROR(f" Error creating {name}: {e}")
                    )

        self.stdout.write(
            self.style.SUCCESS(
                f'Completed process'
                f'\nCreated: {created_count}'
                f'\nExisting: {updated_count}'
                f'\nTotal cities in database: {Country.objects.count()}'
            )
        )