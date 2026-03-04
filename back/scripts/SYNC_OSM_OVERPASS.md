# OSM/Overpass Sync (No API Key)

Use this when Google Places is not working.

The script pulls hotels/restaurants from OpenStreetMap via Overpass for each district in `back/data/states.json` and merges into:

- `back/data/hotels.json`
- `back/data/restaurants.json`

## Run

All India:

```powershell
npm run sync:osm
```

Dry run:

```powershell
npm run sync:osm -- --dry-run
```

Single state:

```powershell
npm run sync:osm -- --state "Tamil Nadu"
```

Single district:

```powershell
npm run sync:osm -- --state "Tamil Nadu" --district "Chennai"
```

Lower volume (safer for rate limits):

```powershell
npm run sync:osm -- --max-per-district 5
```

Custom Overpass endpoint:

```powershell
npm run sync:osm -- --endpoint "https://overpass-api.de/api/interpreter"
```

## Notes

- Public Overpass instances have rate limits; large all-India runs can take time.
- Run in batches by state for better reliability.
- Dedupe key is `state + district + name`.
- OSM usually has limited pricing/rating metadata compared to Google.

