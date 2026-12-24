---
title: Maps
description: Countries, dots, places and routes.
group: Guides
---

Maps have an entry of their own, `svelcharts/map`, so that apps without a map do not download the borders of the world. The borders take about 25 KB with gzip. Tooltip, themes and `ResponsiveContainer` come from `svelcharts` as always.

[example DotMap]

A `MapChart` holds as many parts as you like, drawn in their order:

- `MapDots` fills the land with dots. They are as dense as a detailed map of this width needs, and `spacing` sets their distance in pixels. `pattern="grid"` and `square` change the look.
- `MapRegions` draws the outline of every country.
- `MapMarkers` marks places by `lon` and `lat`. With a `dataKey`, their area grows with the value.
- `MapLines` joins two places, given as `from` and `to` with `[longitude, latitude]`.

## Globe

Put the same parts into a `GlobeChart`, and they are on a ball that turns by itself and by hand. Lines follow the shortest way over the ground, and the higher `curvature`, the higher they fly.

[example Globe]

`rotate` is the place in front at the start, `autoRotate` the speed in degrees per second, and 0 keeps the globe still. It also stands still below the mouse, out of sight, and for readers who prefer less motion.

## Colour countries by value

Both `MapRegions` and `MapDots` take `data`. An entry names its country with `id`: the ISO code with three or two letters, or the English name. `colors` is one colour, which gets lighter for lower values, or a list from low to high.

[example CountryMap]

`locale="vi"` writes the names of the countries in the tooltip in another language.

## Show a part of the world

`area` takes `africa`, `asia`, `europe`, `northAmerica`, `oceania`, `southAmerica`, `southeastAsia`, or the edges in degrees: `[west, south, east, north]`.

[example EuropeMap]

`projection` is `naturalEarth` by default, which looks balanced. Choose `equalEarth` when countries have values, because it shows all of them in their true size. `mercator` is what street maps use, and makes the north far too large. There are `miller` and `equirectangular` as well, or give a function.

## Close to the coast

A map of the world has simple borders. As soon as a country is large, because of `area` or because the reader has zoomed in, the map gets borders that are ten times finer, down to small bays and islands. They are a file of their own with 230 KB, which nobody loads who does not come close. Until it is there, the simple borders stay.

## Zoom and move

`zoomable` lets the reader look closer: with two fingers, a double click, the buttons, or Ctrl and the wheel. After that, one finger or the mouse moves the map. Until then, one finger scrolls the page as usual, so nobody gets stuck on a map.

```svelte
<MapChart zoomable maxZoom={12} zoomLabels={{ in: 'Phóng to', out: 'Thu nhỏ' }}>…</MapChart>
```

Dots and borders get finer the closer one looks. Markers and lines keep their size.

## Provinces, or any other borders

Give your own GeoJSON as `geography`. The map then shows just that, as large as it fits.

```svelte
<MapChart geography={provinces} projection="mercator" width={500} height={700}>
  <MapRegions data={[{ id: 'Hà Nội', value: 8.4 }]} />
</MapChart>
```

A region is found by the `id` of the feature, or by `id`, `code` or `name` in its properties.

## Your own parts

`useMapProjection()` gives your component the function `project(longitude, latitude)`, which returns the place in pixels. The snippets `region` and `marker` draw a single country or place.

## Where the borders come from

They are those of [Natural Earth](https://www.naturalearthdata.com/), simplified for charts. It shows who controls an area, which is not always what a country claims or what the United Nations recognise. Crimea, for example, is a part of Russia there. Small islands and Antarctica are left out.

This project has added two groups of islands to Vietnam: Hoàng Sa (the Paracel Islands) and Trường Sa (the Spratly Islands). Other countries claim them too, and control all or some of them. If your readers expect other borders, use your own `geography`. `getWorld()` returns the built-in one as a list that you can filter and change:

```js
import { getWorld } from 'svelcharts/map';

const geography = getWorld().map((region) => ({ ...region, islands: undefined }));
```
