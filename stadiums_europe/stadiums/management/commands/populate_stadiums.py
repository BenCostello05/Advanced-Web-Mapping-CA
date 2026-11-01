from django.core.management.base import BaseCommand
from stadiums.models import Stadium
from django.contrib.gis.geos import Point
from pathlib import Path
import json
class Command(BaseCommand):

    def handle(self, *args, **options):

        Stadium.objects.all().delete();

        with open(Path(__file__).resolve().parent/"european-football-stadiums.geojson") as file:
            data = json.load(file)

            created_count = 0
            updated_count = 0

            for feature in data["features"]:
                properties = feature["properties"]
                name = properties["name"]

                if "Football stadium way/" in name or "Football stadium relation/" in name or "Football stadium node/" in name:
                    continue
                geometry = feature["geometry"]

                capacity = properties.get("capacity", None)

                if capacity is not None:
                    capacity = int(float(str(capacity).replace(',','')))

                longitude = geometry["coordinates"][0]
                latitude = geometry["coordinates"][1]

                try:
                    stadium,created = Stadium.objects.get_or_create(
                        name=name,
                        location=Point(longitude, latitude, srid=4326),
                        defaults={
                            'website': properties.get("website", "Unknown"),
                            'capacity': capacity,
                            'operator': properties.get("operator", "Unknown"),
                            'wheelchair_access': properties.get("wheelchair", "Unknown"),
                            'latitude': latitude,
                            'longitude': longitude,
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
                f'\nTotal cities in database: {Stadium.objects.count()}'
            )
        )