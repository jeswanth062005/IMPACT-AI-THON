# Google Places Sync (India-wide)

This script ingests hotels and restaurants from Google Maps Places API for every district in `back/data/states.json` and merges into:

- `back/data/hotels.json`
- `back/data/restaurants.json`

## 1) Set API key

PowerShell:

```powershell
$env:GOOGLE_MAPS_API_KEY="YOUR_API_KEY"
```

## 2) Run sync

All India:

```powershell
npm run sync:google
```

Dry run:

```powershell
npm run sync:google -- --dry-run
```

State-only:

```powershell
npm run sync:google -- --state "Tamil Nadu"
```

District-only:

```powershell
npm run sync:google -- --state "Tamil Nadu" --district "Chennai"
```

Limit API cost:

```powershell
npm run sync:google -- --max-per-district 5 --max-pages 1
```

## Notes

- Data is deduplicated by `state + district + name`.
- Existing records are preserved and updated when the same place reappears.
- Budget mapping is inferred from Google `priceLevel`.

