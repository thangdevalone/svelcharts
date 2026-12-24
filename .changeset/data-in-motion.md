---
'svelcharts': minor
---

Something can travel along the lines of a map or globe: `<MapLines flow="comet">`, `"dots"` or `"dashes"`, with `flowDirection` and `flowSpeed`.

In a theme, the names of `MapMarkers` have an outline in the colour of the page, so that no line crosses them out.

Maps that the reader can zoom become flat while zooming, like a street map, so that countries far from the middle no longer lean. A map of a part of the world is drawn around its own middle for the same reason. Fine borders are there as soon as the reader zooms.

Names of `MapMarkers` go where they cover no marker and no other name. Where there is no room, the ones of small markers are left out until the reader zooms in.

The islands of Hoàng Sa and Trường Sa are drawn one by one, and large enough to be found on every map. `MapDots` of a part of the world follows the fine borders.

Every country has a dot in `MapDots`, however small it is. When the reader zooms, the dots become finer, and hairlines show where a country ends. `borders` sets that yourself. A map can be zoomed 20 times by default, and ten more places are known, from Gibraltar to Tuvalu.
