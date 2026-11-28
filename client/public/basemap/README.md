# Basemap assets

`france.pmtiles` contains OpenStreetMap and Natural Earth data from the
[2026-11-28 Protomaps build](https://build.protomaps.com/20261128.pmtiles)
(schema 4.15.2). The extract extends beyond the map's navigation bounds
so the pitched camera can show surrounding tiles at the edges of the
viewport. MapLibre reuses zoom-8 tiles at closer views.

To refresh the archive, substitute the desired build URL from the
[Protomaps build catalog](https://maps.protomaps.com/builds/) and run from the
repository root.

```sh
pmtiles extract https://build.protomaps.com/20261128.pmtiles \
  client/public/basemap/france.pmtiles --bbox=-15,38,18,58 --maxzoom=8
pmtiles verify client/public/basemap/france.pmtiles
```

The Noto Sans glyphs and white v4 sprites come from
[protomaps/basemaps-assets](https://github.com/protomaps/basemaps-assets).
Their licenses are in the respective directories.
