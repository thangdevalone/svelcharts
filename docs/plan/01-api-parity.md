# 01 - API parity: Recharts 3.11.3 sang svelcharts (Svelte 5)

Tài liệu này là checklist parity của bản port. Nguồn: `src/` của Recharts 3.11.3, mọi đường dẫn bên dưới tính từ `src/`.

- Cách kiểm chứng: đọc source và grep. Không chạy test, build hay render Recharts.
- `[CXN]` = chưa xác nhận, hoặc là đề xuất thiết kế chưa có prototype.
- Các phát biểu về Svelte được kiểm tra bằng cách compile mẫu với `svelte 5.63.0` khi có ghi "đã compile".
- `src/index.ts` export **110 value** và **197 type** (đếm bằng script).

**Priority**

| Mức | Nghĩa |
|---|---|
| P0 | Cần cho bản đầu tiên dùng được: Line/Bar/Area/Composed/Pie, axis, grid, tooltip, legend, label |
| P1 | Cần để gọi là "full feature": Scatter/Radar/RadialBar, Reference*, Brush, ErrorBar, theme, fill, scale hooks |
| P2 | Chart chuyên biệt, helper typing, API nâng cao, lớp tương thích |

**Số lượng theo nhóm**

| Nhóm | Value export |
|---|---|
| Container | 3 |
| Chart | 12 |
| Cartesian | 18 |
| Polar | 6 |
| Shape | 8 |
| Overlay / component | 9 |
| Hooks | 25 |
| Utils | 8 |
| Theme | 9 |
| Fill | 4 |
| zIndex | 2 |
| Animation | 6 |
| **Tổng** | **110** |

---

## 1. Bảng export

Cột "Dep." = deprecated trong source. Giá trị mặc định đầy đủ nằm ở mục 2.

### 1.1 Container (3)

| Export | File | Làm gì | Props chính (default) | Ghi chú port | Ưu tiên | Dep. |
|---|---|---|---|---|---|---|
| `Surface` | `container/Surface.tsx` | Thẻ `<svg class="recharts-surface">` | `width`, `height`, `viewBox`, `title`, `desc` | Giữ class để CSS cũ dùng lại được | P0 | - |
| `Layer` | `container/Layer.tsx` | Thẻ `<g class="recharts-layer">` | `className` | Nội bộ nên viết `<g>` trực tiếp để bớt component | P0 | - |
| `ResponsiveContainer` | `component/ResponsiveContainer.tsx` | Đo kích thước bằng ResizeObserver, truyền qua context | `width '100%'`, `height '100%'`, `debounce 0`, `minWidth 0`, `initialDimension {-1,-1}`, `aspect`, `minHeight`, `maxHeight`, `onResize` | Chart cũng có prop `responsive` làm việc tương tự | P0 | - |

### 1.2 Chart (12)

Mọi chart dùng chung `CartesianChart` hoặc `PolarChart`, chỉ khác tooltip event type và layout mặc định. "axis/item" là chế độ tooltip.

| Export | File | Tooltip mặc định (cho phép) | Khác biệt | Ưu tiên | Dep. |
|---|---|---|---|---|---|
| `LineChart` | `chart/LineChart.tsx` | axis (axis) | - | P0 | - |
| `BarChart` | `chart/BarChart.tsx` | axis (axis, item) | Cursor là Rectangle | P0 | - |
| `AreaChart` | `chart/AreaChart.tsx` | axis (axis) | - | P0 | - |
| `ComposedChart` | `chart/ComposedChart.tsx` | axis (axis) | - | P0 | - |
| `PieChart` | `chart/PieChart.tsx` | item (item) | layout `centric`, góc 0 đến 360 | P0 | - |
| `ScatterChart` | `chart/ScatterChart.tsx` | item (item) | Cursor là Cross | P1 | - |
| `RadarChart` | `chart/RadarChart.tsx` | axis (axis) | layout `centric`, góc 90 đến -270 | P1 | - |
| `RadialBarChart` | `chart/RadialBarChart.tsx` | axis (axis, item) | layout `radial`, góc 0 đến 360 | P1 | - |
| `FunnelChart` | `chart/FunnelChart.tsx` | item (item) | - | P2 | - |
| `Treemap` | `chart/Treemap.tsx` | item (item) | `type 'flat'` hoặc `'nest'` (drill-down có state) | P2 | - |
| `Sankey` | `chart/Sankey.tsx` | item (item) | Layout lặp 32 vòng, `node`/`link` tùy biến | P2 | - |
| `SunburstChart` | `chart/SunburstChart.tsx` | item (item) | Component riêng, không qua `PolarChart` | P2 | - |

Props chung (`util/types.ts:1613-1840`): `data`, `width`, `height` (số hoặc %), `margin` (partial), `layout`, `className`, `style`, `id`, `title`, `desc`, `role`, `tabIndex`, `accessibilityLayer`, `responsive`, `syncId`, `syncMethod`, `throttleDelay`, `throttledEvents`, `barCategoryGap`, `barGap`, `barSize`, `maxBarSize`, `baseValue`, `stackOffset`, `reverseStackOrder`, `dataKey`, `compact`, `cursor`. Polar thêm `cx`, `cy`, `startAngle`, `endAngle`, `innerRadius`, `outerRadius`.

Ghi chú: `CartesianChartProps` và `PolarChartProps` **không** được export từ `index.ts`. svelcharts nên export.

### 1.3 Cartesian (18)

| Export | File | Làm gì | Props chính (default) | Ghi chú port | Ưu tiên | Dep. |
|---|---|---|---|---|---|---|
| `XAxis` | `cartesian/XAxis.tsx` | Đăng ký axis và vẽ | `xAxisId 0`, `height 30` (hoặc `'auto'`), `type 'category'`, `orientation 'bottom'` | Phần đăng ký và phần vẽ tách riêng | P0 | - |
| `YAxis` | `cartesian/YAxis.tsx` | Như trên | `yAxisId 0`, `width 60` (hoặc `'auto'`), `type 'number'`, `orientation 'left'` | `width='auto'` phải đo nhãn, tránh vòng lặp layout | P0 | - |
| `ZAxis` | `cartesian/ZAxis.tsx` | Scale kích thước điểm Scatter, không vẽ | `zAxisId 0`, `range [64,64]` | Component chỉ đăng ký | P1 | - |
| `CartesianAxis` | `cartesian/CartesianAxis.tsx` | Phần vẽ axis | `tickSize 6`, `tickMargin 2`, `interval 'preserveEnd'` | Giữ nội bộ, không export | P0 (nội bộ) | Có |
| `CartesianGrid` | `cartesian/CartesianGrid.tsx` | Lưới | `horizontal`, `vertical` = true, `syncWithTicks false` | - | P0 | - |
| `Line` | `cartesian/Line.tsx` | Đường | `type 'linear'`, `dot true`, `activeDot true`, `connectNulls false` | `shape` mặc định `LineDrawShape` | P0 | - |
| `Area` | `cartesian/Area.tsx` | Vùng | `dot false`, `activeDot true`, `baseValue`, `stackId` | `shape` mặc định `AreaRevealShape` | P0 | - |
| `Bar` | `cartesian/Bar.tsx` | Cột | `activeBar false`, `background false`, `minPointSize 0`, `radius`, `stackId` | `activeBar` chuyển layer có hai pha (`:787-826`) | P0 | - |
| `BarStack` | `cartesian/BarStack.tsx` | Bo góc cả cụm stack bằng clipPath (từ 3.6) | `radius 0`, `stackId` | clipPath id phải unique trên trang | P1 | - |
| `Scatter` | `cartesian/Scatter.tsx` | Điểm | `shape 'circle'`, `line false`, `lineType 'joint'` | Hot path khi nhiều điểm | P1 | - |
| `Funnel` | `cartesian/Funnel.tsx` | Phễu | `lastShapeType 'triangle'`, `reversed false` | - | P2 | - |
| `ErrorBar` | `cartesian/ErrorBar.tsx` | Thanh sai số, con của Line/Bar/Scatter | `width 5`, `direction` suy ra từ layout | Hướng `x` cần XAxis kiểu number (`:153`) | P1 | - |
| `Brush` | `cartesian/Brush.tsx` | Chọn khoảng data, có panorama | `height 40`, `travellerWidth 5`, `gap 1` | Panorama dùng `cloneElement`, xem 3.2 | P1 | - |
| `ReferenceLine` | `cartesian/ReferenceLine.tsx` | Đường tham chiếu | `x`, `y`, `segment`, `position 'middle'`, `ifOverflow` | - | P1 | - |
| `ReferenceDot` | `cartesian/ReferenceDot.tsx` | Điểm tham chiếu | `r 10`, `ifOverflow` | - | P1 | - |
| `ReferenceArea` | `cartesian/ReferenceArea.tsx` | Vùng tham chiếu | `x1 x2 y1 y2`, `ifOverflow 'discard'`, `radius 0` | - | P1 | - |
| `LineDrawShape` | `cartesian/LineDrawShape.tsx` | Animation vẽ dần đường (từ 3.9) | nhận tiến độ animation | Dựa vào độ dài path | P0 | - |
| `AreaRevealShape` | `cartesian/AreaRevealShape.tsx` | Animation mở dần vùng (từ 3.9) | nhận tiến độ animation | Dựa vào clip | P0 | - |

Scale tùy biến: prop `scale` nhận tên scale hoặc object theo `CustomScaleDefinition` (domain, range, copy, bandwidth, ticks, invert), tương thích d3-scale.

### 1.4 Polar (6)

| Export | File | Làm gì | Props chính (default) | Ghi chú port | Ưu tiên | Dep. |
|---|---|---|---|---|---|---|
| `Pie` | `polar/Pie.tsx` | Bánh, donut | `outerRadius '80%'`, `innerRadius 0`, `paddingAngle 0`, `minAngle 0`, `labelLine true` | `outerRadius` nhận cả function (`:163`) | P0 | - (có prop deprecated) |
| `Radar` | `polar/Radar.tsx` | Vùng radar | `dot false`, `activeDot true` | - | P1 | - |
| `RadialBar` | `polar/RadialBar.tsx` | Cột tròn | `cornerRadius 0`, `background false` | - | P1 | - |
| `PolarAngleAxis` | `polar/PolarAngleAxis.tsx` | Axis góc | `type 'auto'`, `orientation 'outer'`, `axisLineType 'polygon'`, `tickSize 8` | - | P1 | - |
| `PolarRadiusAxis` | `polar/PolarRadiusAxis.tsx` | Axis bán kính | `angle 0`, `orientation 'right'`, `tickCount 5` | - | P1 | - |
| `PolarGrid` | `polar/PolarGrid.tsx` | Lưới polar | `gridType 'polygon'`, `radialLines true`, `polarRadius`, `polarAngles` | - | P1 | - |

### 1.5 Shape (8)

| Export | File | Làm gì | Props chính (default) | Ưu tiên | Dep. |
|---|---|---|---|---|---|
| `Curve` | `shape/Curve.tsx` | Path từ points, 16 kiểu curve và `CurveFactory` (`:67-83`) | `type 'linear'`, `connectNulls false` | P0 | - |
| `Rectangle` | `shape/Rectangle.tsx` | Chữ nhật bo góc, có animation riêng | `radius 0` | P0 | - |
| `Sector` | `shape/Sector.tsx` | Cung tròn | góc, bán kính, `cornerRadius` đều 0 | P0 | - |
| `Dot` | `shape/Dot.tsx` | `<circle class="recharts-dot">` | `cx`, `cy`, `r` | P0 | - |
| `Symbols` | `shape/Symbols.tsx` | Ký hiệu d3 | `type 'circle'`, `size 64`, `sizeType 'area'`; static `registerSymbol` | P0 (legend dùng) | - |
| `Cross` | `shape/Cross.tsx` | Chữ thập (cursor của Scatter) | tất cả 0 | P1 | - |
| `Polygon` | `shape/Polygon.tsx` | Đa giác | `points`, `baseLinePoints`, `connectNulls` | P1 | - |
| `Trapezoid` | `shape/Trapezoid.tsx` | Hình thang (Funnel) | kích thước 0 | P2 | - |

`Symbols.registerSymbol` là static trên component. Component Svelte không có chỗ tự nhiên cho static, đề xuất export function `registerSymbol` riêng.

### 1.6 Overlay / component (9)

| Export | File | Làm gì | Props chính (default) | Ghi chú port | Ưu tiên | Dep. |
|---|---|---|---|---|---|---|
| `Tooltip` | `component/Tooltip.tsx` | Tooltip HTML và cursor | `trigger 'hover'`, `shared`, `offset 10`, `cursor true`, `portal`, `defaultIndex` | Cập nhật nhiều nhất, phải tối ưu | P0 | - |
| `DefaultTooltipContent` | `component/DefaultTooltipContent.tsx` | Nội dung mặc định | `separator ' : '`, `formatter`, `labelFormatter` | Giữ nguyên DOM và class | P0 | - |
| `Legend` | `component/Legend.tsx` | Chú giải HTML | `verticalAlign 'bottom'`, `align 'center'`, `iconSize 14`, `position` (từ 3.10) | Kích thước legend ảnh hưởng plot area | P0 | - (có prop deprecated) |
| `DefaultLegendContent` | `component/DefaultLegendContent.tsx` | Nội dung mặc định | `inactiveColor '#ccc'` | - | P0 | - |
| `Text` | `component/Text.tsx` | SVG text có wrap, xoay, `maxLines`, `background`, `halo`, `textPath` | `lineHeight '1em'`, `capHeight '0.71em'` | Cần đo chữ, có cache | P0 | - |
| `Label` | `component/Label.tsx` | Một nhãn theo viewBox | `position 'middle'`, `offset 5` | Đọc viewBox từ context | P0 | - |
| `LabelList` | `component/LabelList.tsx` | Nhãn cho từng điểm | `valueAccessor`, `dataKey`, `position` | - | P0 | - |
| `Cell` | `component/Cell.tsx` | Style từng phần tử; component trả về `null` | `fill`, `stroke` | Xem mục 4 | P2 | Có |
| `Customized` | `component/Customized.tsx` | Bọc component tùy ý | `component` | Bỏ | Bỏ | Có |

### 1.7 Hooks (25)

19 hook ở `hooks.ts`, 6 hook ở `context/chartLayoutContext.tsx`. `axisId` mặc định 0. Ngoài chart trả `undefined`, riêng `useIsTooltipActive` trả `false`.

| Export | Vị trí | Trả về | Từ | Ưu tiên | Dep. |
|---|---|---|---|---|---|
| `useXAxisScale`, `useYAxisScale` | `hooks.ts:77`, `:105` | `(value, {position?}) => number \| undefined`, position là `start`, `middle`, `end` | 3.8 | P1 | - |
| `useXAxisInverseScale`, `useYAxisInverseScale` | `:137`, `:213` | pixel sang giá trị; numeric nội suy, categorical lấy category gần nhất | 3.8 | P1 | - |
| `useXAxisInverseDataSnapScale`, `useYAxisInverseDataSnapScale` | `:160`, `:236` | pixel sang giá trị data gần nhất | 3.8 | P1 | - |
| `useXAxisInverseTickSnapScale`, `useYAxisInverseTickSnapScale` | `:183`, `:259` | pixel sang tick gần nhất | 3.8 | P1 | - |
| `useXAxisTicks`, `useYAxisTicks` | `:274`, `:289` | mảng tick | 3.8 | P1 | - |
| `useCartesianScale` | `:332` | điểm data sang tọa độ `{x,y}` | 3.8 | P1 | - |
| `useActiveTooltipLabel` | `:364` | label đang active | 3.0 | P0 | - |
| `useOffset` | `:395` | khoảng cách plot area tới mép chart | 3.1 | P0 | - |
| `usePlotArea` | `:418` | `{x,y,width,height}` | 3.1 | P0 | - |
| `useActiveTooltipDataPoints` | `:441` | data points đang active | 3.1 | P1 | - |
| `useXAxisDomain`, `useYAxisDomain` | `:462`, `:483` | domain đã tính; X đã lọc theo brush | 3.2 | P1 | - |
| `useIsTooltipActive` | `:500` | boolean | 3.7 | P1 | - |
| `useActiveTooltipCoordinate` | `:516` | tọa độ active | 3.7 | P1 | - |
| `useChartWidth`, `useChartHeight` | `context/chartLayoutContext.tsx:77`, `:101` | kích thước chart | - | P0 | - |
| `useMargin` | `context/chartLayoutContext.tsx:116` | margin | - | P0 | - |
| `useCartesianChartLayout`, `usePolarChartLayout` | `context/chartLayoutContext.tsx:150`, `:177` | layout, `undefined` nếu sai loại chart | - | P1 | - |
| `useChartLayout` | `context/chartLayoutContext.tsx:137` | layout chung | - | Bỏ | Có |

Port: xem 3.5.

### 1.8 Utils (8)

| Export | File | Làm gì | Ghi chú | Ưu tiên |
|---|---|---|---|---|
| `Global` | `util/Global.ts` | `{ devToolsEnabled, isSsr }` | Thay bằng `BROWSER` từ `esm-env`; không cần devtools flag | P2 |
| `getNiceTickValues` | `util/scale/getNiceTickValues.ts:233` | Tính tick đẹp, mode `adaptive` hoặc `snap125` | Thuật toán cần cho axis ngay từ P0; riêng việc export là P2 | P0 / P2 |
| `getRelativeCoordinate` | `util/getRelativeCoordinate.ts` | Event sang tọa độ tương đối, bù CSS scale; touch trả mảng (từ 3.8) | Cần cho xử lý chuột | P0 |
| `interpolate` | `util/DataUtils.ts:130` | Nội suy số (từ 3.9) | Dùng trong animation | P1 |
| `createHorizontalChart`, `createVerticalChart` | `util/createCartesianCharts.tsx:137`, `:180` | Ràng buộc type và layout (từ 3.8) | Xem cảnh báo dưới | P2 |
| `createCentricChart`, `createRadialChart` | `util/createPolarCharts.tsx:113`, `:153` | Tương tự cho polar (từ 3.8) | Xem cảnh báo dưới | P2 |

Cảnh báo (từ đọc source, chưa chạy): các helper `create*Chart` spread `...components` **sau** wrapper đã gắn layout, nên truyền `BarChart` vào `createVerticalChart()({ BarChart })` có vẻ ghi đè wrapper và mất layout. Không nên sao chép thứ tự này.

### 1.9 Theme (9) - mới ở 3.11

| Export | File | Làm gì | Ưu tiên |
|---|---|---|---|
| `RechartsThemeProvider` | `theme/RechartsThemeContext.ts` | Context provider thuần | P1 |
| `useRechartsTheme` | như trên | Đọc theme, `undefined` nếu không có provider | P1 |
| `lightTheme`, `lightPalette` | `theme/lightTheme.ts` | Theme sáng, 12 màu | P1 |
| `darkTheme`, `darkPalette` | `theme/darkTheme.ts` | Theme tối, 12 màu | P1 |
| `autoTheme`, `autoPalette` | `theme/autoTheme.ts` | Dùng CSS `light-dark()`: Chrome 123, Firefox 120, Safari 17.5 | P1 |
| `emptyTheme` | `theme/emptyTheme.ts` | `{ graphicalItems: [{}] }`, tắt mọi style mặc định | P1 |

Hành vi theo source:

- **Có hai giao diện.** Không provider: dùng "legacy" defaults, tức look của Recharts 2.x (`#3182bd`, `#666`, `#ccc`). Có provider: legacy defaults bị tắt hẳn, chỉ còn theme và props tường minh (`theme/useBackwardsCompatibleTheme.ts:18-53`).
- **Màu series gán theo `dataKey` sắp xếp alphabet**, không theo thứ tự render (`theme/graphicalItemIdentity.ts`). Thêm hoặc bớt series có thể đổi màu series khác.
- Pie và Funnel gán theo index entry, Sankey theo index node, Treemap và Sunburst theo nhánh cấp một.
- User đặt `fill` **hoặc** `stroke` thì theme bỏ **cả hai**; opacity, `strokeWidth`, dash vẫn merge từng field (`theme/dataEntryStyles.ts:8-17`).
- Custom shape không nhận active style của theme (`theme/activeStyles.ts:19-20`).
- `pageBackground` không được vẽ, chỉ dùng cho khe hở và halo.

### 1.10 Fill (4) - mới ở 3.11

| Export | File | Làm gì | Ưu tiên |
|---|---|---|---|
| `gradients` | `fill/RechartsFill.ts` | `fadeDown`, `fadeUp`, `fadeRight`, `fadeLeft`: opacity 1 đến 0.2 | P1 |
| `patterns` | `fill/RechartsFill.ts` | `diagonal`, `crosshatch`, `horizontal`, `vertical`, `grid`, `dots`, `zigzag`, `circle`, `cross`, `diamond`, `square`, `star`, `triangle`, `wye` | P1 |
| `linearGradient` | `fill/fillDefinitions.tsx:109` | Tạo gradient definition | P1 |
| `pattern` | `fill/fillDefinitions.tsx:53` | Tạo pattern definition, opacity mặc định 0.5 (`:9`) | P1 |

`fill` nhận string hoặc `{ color?, definition: Component<{ id, color, bounds? }> }`. Definition render trong `<defs>` với id unique và tham chiếu `url(#id)`; tooltip và label dùng `color` đặc; icon legend tự render bản riêng. Port được gần như nguyên vẹn vì `definition` là component thật. Hàm `linearGradient()`/`pattern()` cần trả về component Svelte tạo động: đề xuất đổi `definition` thành `{ component, props }` `[CXN]`.

### 1.11 zIndex (2)

| Export | File | Làm gì | Ưu tiên |
|---|---|---|---|
| `ZIndexLayer` | `zIndex/ZIndexLayer.tsx` | Đưa children vào `<g>` theo zIndex bằng `createPortal`; `undefined`/0 hoặc ngoài chart thì render tại chỗ (từ 3.4) | P0 |
| `DefaultZIndexes` | `zIndex/DefaultZIndexes.tsx` | Bảng hằng số, xem 2.2 | P0 |

Svelte không có `createPortal`. Đây là quyết định kiến trúc ảnh hưởng mọi graphical item, xem 3.6.

### 1.12 Animation (6)

| Export | File | Làm gì | Ưu tiên |
|---|---|---|---|
| `matchByIndex` | `animation/matchBy.ts` | Hằng `'index'`: ghép phần tử cũ và mới theo vị trí | P1 |
| `matchAppend` | như trên | Hằng `'append'` | P1 |
| `matchByDataKey` | như trên | Ghép theo giá trị `dataKey` | P1 |
| `JavascriptAnimation` | `animation/AnimationHandle.ts:239` | State machine `init`, `pending`, `active`, `completed`; `tick(now)` | P2 |
| `CSSTransitionAnimation` | `animation/AnimationHandle.ts:267` | Tương tự, cho CSS transition | P2 |
| `AnimationControllerProvider` | `animation/useAnimationController.tsx:28` | Thay bộ điều khiển rAF (test, scroll-driven) (từ 3.9) | P2 public, nên có nội bộ từ P0 để test ổn định |

### 1.13 Type export (197)

| Nhóm | Types |
|---|---|
| Container (3) | `SurfaceProps` `LayerProps` `ResponsiveContainerProps` |
| Legend (6) | `LegendProps` `DefaultLegendContentProps` `LegendPayload` `LegendPayloadDot` `LegendContentType` `LegendType` |
| Tooltip (12) | `TooltipProps` `TooltipContentProps` `TooltipContentType` `TooltipIndex` `TooltipPayload` `DefaultTooltipContentProps` `TooltipPayloadEntry` `TooltipItemSorter` `TooltipValueType` `TooltipTrigger` `CursorDefinition` `UniqueOption` |
| Text, Label (15) | `TextProps` `RenderableText` `TextAnchor` `TextBackgroundProps` `TextVerticalAnchor` `LabelProps` `LabelContentType` `LabelPosition` `ImplicitLabelType` `LabelListProps` `LabelListEntry` `ImplicitLabelListType` `LabelListPropsWithPosition` `CellProps` `CustomizedProps` |
| Shape (18) | `SectorProps` `CurveProps` `CurveType` `BaseLineType` `RectangleProps` `RectRadius` `PolygonProps` `DotProps` `ActiveDotProps` `DotItemDotProps` `CrossProps` `SymbolsProps` `SizeType` `SymbolType` `TrapezoidProps` `ActiveDotType` `DotType` `ActiveShape` |
| Polar (17) | `PolarGridProps` `PolarRadiusAxisProps` `TickOrientation` `PolarAngleAxisProps` `PieProps` `PieLabel` `PieLabelRenderProps` `PieSectorDataItem` `PieSectorShapeProps` `PieShape` `PieLabelLine` `RadarProps` `RadarPoint` `InternalRadarProps` `RadialBarProps` `RadialBarDataItem` `RadialBarSectorProps` |
| Cartesian item (25) | `LineProps` `LinePointItem` `AreaProps` `BaseValue` `AreaPointItem` `BarProps` `BarRectangleItem` `BarShapeProps` `BarStackProps` `ScatterProps` `ScatterPointNode` `ScatterPointItem` `ScatterCustomizedShape` `ScatterShapeProps` `ErrorBarProps` `ErrorBarDirection` `FunnelProps` `FunnelTrapezoidItem` `BrushProps` `BrushTravellerType` `AreaRevealShapeProps` `LineDrawShapeProps` `MinPointSize` `StackId` `StackOffsetType` |
| Reference, grid (7) | `ReferenceLineProps` `ReferenceLineSegment` `ReferenceDotProps` `ReferenceAreaProps` `CartesianGridProps` `GridLineType` `GridLineTypeFunctionProps` |
| Axis (30) | `CartesianAxisProps` `Orientation` `Unit` `BaseTickContentProps` `CartesianTickItem` `XAxisProps` `XAxisTickContentProps` `XAxisOrientation` `XAxisPadding` `YAxisWidth` `NiceTicksAlgorithm` `YAxisProps` `YAxisTickContentProps` `YAxisOrientation` `YAxisPadding` `ZAxisProps` `CustomScaleDefinition` `AxisInterval` `AxisDomain` `AxisDomainTypeInput` `AxisDomainItem` `NumberDomain` `AxisId` `AxisRange` `BandPosition` `ScaleFunction` `InverseScaleFunction` `TickItem` `TickProp` `IfOverflow` |
| Treemap, Sankey, Sunburst (14) | `TreemapProps` `TreemapNode` `TreemapContentType` `SankeyProps` `SankeyNodeProps` `SankeyLinkProps` `SankeyData` `SankeyElementType` `SankeyLinkOptions` `SankeyVerticalAlign` `SankeyNodeOptions` `SankeyNode` `SunburstData` `SunburstChartProps` |
| Layout, tọa độ, event (26) | `HorizontalAlignmentType` `VerticalAlignmentType` `CartesianLayout` `PolarLayout` `LayoutType` `DataKey` `Coordinate` `PolarCoordinate` `Margin` `Padding` `CartesianViewBox` `ViewBox` `CartesianPosition` `CartesianDataPoint` `ChartOffset` `PlotArea` `MouseHandlerDataParam` `ActiveLabel` `SyncMethod` `RelativePointer` `MousePointer` `TouchPointer` `SVGMousePointer` `SVGTouchPointer` `HTMLMousePointer` `HTMLTouchPointer` |
| Animation (10) | `EasingInput` `AnimationInterpolateFn` `AnimationItem` `AnimationMatchBy` `AnimationMatchByProp` `AnimationHandle` `AnimationController` `OnAnimationStateUpdate` `TimeoutController` `CancelableTimeout` |
| Typed helper (7) | `TypedHorizontalChartContext` `TypedVerticalChartContext` `NoFunnel` `TypedCentricChartContext` `TypedRadialChartContext` `NoRadial` `NoCentric` |
| Theme, fill (7) | `RechartsTheme` `RechartsFill` `RechartsFillDefinitionProps` `RechartsGradientStop` `RechartsLinearGradient` `RechartsPattern` `WithFillObject` |

Type đi cùng component thì nhận priority của component đó. Bốn type pointer dựa trên React event (`SVGMousePointer`, `SVGTouchPointer`, `HTMLMousePointer`, `HTMLTouchPointer`) nên thu gọn về `MouseEvent`/`TouchEvent` của DOM.

---

## 2. Defaults quyết định giao diện

"Legacy" = chỉ áp dụng khi không có theme provider.

### 2.1 Chart

| Mục | Giá trị | Nguồn |
|---|---|---|
| Cartesian | `margin 5/5/5/5`, `barCategoryGap '10%'`, `barGap 4`, `layout 'horizontal'`, `stackOffset 'none'`, `reverseStackOrder false`, `syncMethod 'index'`, `accessibilityLayer true`, `responsive false` | `chart/CartesianChart.tsx:15-28` |
| Polar | như trên, thêm `cx '50%'`, `cy '50%'`, `innerRadius 0`, `outerRadius '80%'`, `layout 'radial'` | `chart/PolarChart.tsx:16-36` |
| Pie / Radar / RadialBar | centric 0 đến 360 / centric 90 đến -270 / radial 0 đến 360 | `chart/PieChart.tsx:10-15`, `chart/RadarChart.tsx:10-15`, `chart/RadialBarChart.tsx:10-15` |
| Throttle event | `throttleDelay 'raf'`, `throttledEvents ['mousemove','touchmove','pointermove','scroll','wheel']` | `state/eventSettingsSlice.ts:7-10` |
| Wrapper | `div.recharts-wrapper`, `position: relative`, `cursor: default` | `chart/RechartsWrapper.tsx:418-433` |

### 2.2 zIndex (`zIndex/DefaultZIndexes.tsx`)

| Layer | zIndex | Layer | zIndex |
|---|---|---|---|
| grid | -100 | scatter | 600 |
| barBackground | -50 | activeBar | 1000 |
| area | 100 | cursorLine | 1100 |
| cursorRectangle | 200 | activeDot | 1200 |
| bar | 300 | labelBackground | 1900 |
| line | 400 | label | 2000 |
| axis | 500 | | |

Nhãn tick của CartesianAxis được đưa lên layer `label` 2000, không phải 500 (`cartesian/CartesianAxis.tsx:530`).

### 2.3 Graphical items

Cột animation: begin / duration / easing. `isAnimationActive` là `'auto'` trừ khi ghi khác.

| Component | Màu (legacy) | Animation | Khác | Nguồn |
|---|---|---|---|---|
| Line | fill `#fff`, stroke `#3182bd`, strokeWidth 1 | 0 / 1500 / ease | `dot true`, `legendType 'line'`, zIndex 400, match index | `cartesian/Line.tsx:477-502` |
| Area | fill và stroke `#3182bd`, fillOpacity 0.6, strokeWidth 1 | 0 / 1500 / ease | `dot false`, `legendType 'line'`, zIndex 100, match index | `cartesian/Area.tsx:467-492` |
| Bar | **không có fill mặc định** (SVG ra đen); background `#eee` | 0 / **400** / ease | `legendType 'rect'`, zIndex 300, match append | `cartesian/Bar.tsx:1198-1215`, `:629-631` |
| Scatter | **không có fill mặc định** | 0 / **400** / **linear** | `shape 'circle'`, `legendType 'circle'`, zIndex 600 | `cartesian/Scatter.tsx:1149-1168` |
| Funnel | fill `#808080`, stroke `#fff` | **400** / 1500 / ease | `legendType 'rect'` | `cartesian/Funnel.tsx:650-665` |
| Pie | fill `#808080`, stroke `#fff` | **400** / 1500 / ease | `legendType 'rect'`, zIndex 100, offset nhãn 20 (`:863-868`) | `polar/Pie.tsx:1356-1382` |
| Radar | **không có fill mặc định** | 0 / 1500 / ease | `legendType 'rect'`, zIndex 100, match index | `polar/Radar.tsx:659-674` |
| RadialBar | **không có fill mặc định**; background `#eee` | 0 / 1500 / ease | `legendType 'rect'`, zIndex 300 | `polar/RadialBar.tsx:847-867`, `:684` |
| ErrorBar | stroke `black`, strokeWidth 1.5 | 0 / 400 / ease-in-out | `width 5`, `offset 0`, zIndex 400, **`isAnimationActive true`** | `cartesian/ErrorBar.tsx:274-287` |
| Dot | r 3, fillOpacity 1 | - | - | `component/Dots.tsx:118-123` |
| Active dot | r 4, fill màu series, stroke `#fff`, strokeWidth 2 | - | zIndex 1200 | `component/ActivePoints.tsx:50-59` |

`'auto'` nghĩa là bật khi không phải SSR và user không bật `prefers-reduced-motion` (`animation/JavascriptAnimate.tsx:55`). ErrorBar mặc định `true` nên bỏ qua reduced motion; port nên đổi sang `'auto'` và ghi nhận là khác biệt có chủ ý.

Easing: `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `cubic-bezier(...)`, `'spring'`, hoặc function (`animation/easing.ts`). `ease` là bezier 0.25, 0.1, 0.25, 1.0. Spring dùng `stiff 100`, `damping 8`, `dt 16.67` (`:144`).

### 2.4 Axis, grid, reference, brush

| Component | Giá trị | Nguồn |
|---|---|---|
| CartesianAxis | `tickSize 6`, `tickMargin 2`, `minTickGap 5`, `interval 'preserveEnd'`, tickLine và axisLine bật, legacy stroke `#666`, zIndex 500 | `cartesian/CartesianAxis.tsx:108-134` |
| XAxis | `height 30`, `type 'category'`, `tickCount 5`, `padding 0/0`, `scale 'auto'`, `niceTicks 'auto'`, `allowDecimals true`, `allowDuplicatedCategory true`, `allowDataOverflow false`, `angle 0` | `cartesian/XAxis.tsx:357-381`, `state/selectors/axisSelectors.ts:113-139` |
| YAxis | `width 60`, `type 'number'`, domain `[0,'auto']`, còn lại như XAxis | `cartesian/YAxis.tsx:375-399`, `state/selectors/axisSelectors.ts:158-186` |
| ZAxis | `range [64,64]`, `type 'number'`, domain `[0,'auto']` | `cartesian/ZAxis.tsx:113-118` |
| PolarAngleAxis | `tickSize 8`, `orientation 'outer'`, `axisLineType 'polygon'`, `allowDecimals false`, zIndex 500; không có stroke legacy, chỉ lấy `theme.axis` rồi props (`polar/PolarAngleAxis.tsx:496-497`) | `polar/defaultPolarAngleAxisProps.tsx:4-26` |
| PolarRadiusAxis | `angle 0`, `orientation 'right'`, `tickCount 5`, `allowDecimals false`, legacy stroke `#ccc` (`polar/PolarRadiusAxis.tsx:243`), zIndex 500 | `polar/defaultPolarRadiusAxisProps.tsx:4-23` |
| CartesianGrid | stroke `#ccc`, fill `none`, zIndex -100 | `cartesian/CartesianGrid.tsx:556-576` |
| PolarGrid | stroke `#ccc`, strokeWidth 1, fill `none`, `gridType 'polygon'`, zIndex -100 | `polar/PolarGrid.tsx:255-267` |
| ReferenceLine | stroke `#ccc`, fill `none`, strokeWidth 1, zIndex 400 | `cartesian/ReferenceLine.tsx:369-383` |
| ReferenceDot | r 10, fill `#fff`, stroke `#ccc`, strokeWidth 1, zIndex 600 | `cartesian/ReferenceDot.tsx:272-286` |
| ReferenceArea | fill `#ccc`, fillOpacity 0.5, stroke `none`, radius 0, zIndex 100 | `cartesian/ReferenceArea.tsx:291-305` |
| Brush | `height 40`, `travellerWidth 5`, `gap 1`, padding 1 mỗi phía, fill `#fff`, stroke `#666`, `leaveTimeOut 1000`; vùng chọn fillOpacity 0.2 (`:529`) | `cartesian/Brush.tsx:1200-1212` |

`implicitAngleAxis` ép `allowDuplicatedCategory` về `false`, và `PolarAngleAxis` cố ý bỏ qua prop này (`polar/PolarAngleAxis.tsx:524`).

### 2.5 Tooltip, cursor, legend, label, text

| Component | Giá trị | Nguồn |
|---|---|---|
| Tooltip | `offset 10`, duration 400, `ease`, `cursor true`, `filterNull true`, `includeHidden false`, `itemSorter 'name'`, `separator ' : '`, `trigger 'hover'`, `useTranslate3d false`, `allowEscapeViewBox` false/false | `component/Tooltip.tsx:272-291` |
| Khung tooltip (legacy) | margin 0, padding 10, nền `#fff`, border `1px solid #ccc`, `white-space: nowrap` | `component/DefaultTooltipContent.tsx:87-104` |
| Dòng tooltip | `display: block`, padding trên/dưới 4, màu `#000` rồi bị màu của entry ghi đè (`:186`) | như trên |
| Bounding box | `position: absolute`, `pointer-events: none`, `transition: transform 400ms ease`, Escape để đóng | `component/TooltipBoundingBox.tsx` |
| Cursor | stroke `#ccc`; fill `#ccc` cho Rectangle; `pointer-events: none` | `component/Cursor.tsx:57-60` |
| Legend | `align 'center'`, `verticalAlign 'bottom'`, `layout 'auto'`, `iconSize 14`, `inactiveColor '#ccc'`, `itemSorter 'value'`, `offset 0` | `component/Legend.tsx:285-294` |
| Legend item | margin phải 10, icon margin phải 4, icon viewBox 32, stroke icon line 4 | `component/DefaultLegendContent.tsx:435-440`, `:366-396` |
| Label | `offset 5`, `position 'middle'`, `angle 0`, zIndex 2000 | `component/Label.tsx:437-443` |
| Text | fill `#808080`, `lineHeight '1em'`, `capHeight '0.71em'`, `textAnchor 'start'`, `verticalAnchor 'end'` | `component/Text.tsx:696-708`, `:499-503` |
| Text background, halo | background `#fff`, padding 4/2, bo 4; halo `#fff`, rộng 3, join round | `component/Text.tsx:512-536` |

DOM tooltip cần giữ: `div.recharts-default-tooltip`, `p.recharts-tooltip-label`, `ul.recharts-tooltip-item-list`, `li.recharts-tooltip-item`, các `span` name, separator, value, unit; `role="status"`, `aria-live="assertive"`.

### 2.6 Treemap, Sankey, Sunburst

| Component | Giá trị | Nguồn |
|---|---|---|
| Treemap | `aspectRatio 0.5*(1+√5)`, `type 'flat'`, `nodeInset 0`, `nodeGap 0`, 0 / 1500 / linear, stroke ô `#fff` (`:727`), palette 24 màu (`util/Constants.ts:1-26`), nhãn cỡ 14 | `chart/Treemap.tsx:636-649` |
| Sankey | `nodePadding 10`, `nodeWidth 10`, `linkCurvature 0.5`, `iterations 32`, `align 'justify'`, `sort true`; link `#333` opacity 0.2 (`:1052`), node `#0088fe` opacity 0.8 (`:1057`) | `chart/Sankey.tsx:1651-1665` |
| Sunburst | `innerRadius 50`, `padding 2`, `ringPadding 2`, fill `#333`, stroke `#FFF`, 0 đến 360; chữ đậm `.75rem` đen viền trắng (`:225-232`) | `chart/SunburstChart.tsx:411-425` |

### 2.7 Theme

| Token | Light (`theme/lightTheme.ts:69-131`) | Dark (`theme/darkTheme.ts:67-129`) |
|---|---|---|
| Palette | `#2373e6 #b65700 #017a58 #a5386e #6b53b0 #0681a0 #b13629 #628039 #723683 #39807c #9b6e27 #aa5a9e` | `#5396ff #e97e2b #46d09f #e683ad #b8a4fe #0bb1da #ff9180 #79b14e #ac71c0 #01a19c #ffc470 #ffaaec` |
| pageBackground | `#fff` | `#18181b` |
| typography | `#010101` | `#f4f4f5` |
| axis | `#52525b` | `#d4d4d8` |
| grid | `#d4d4d8`, dash `3 3` | `#3f3f46` |
| barBackground | `#f4f4f5` | `#27272a` |
| reference | `#71717a`, fill `#d4d4d8` | `#a1a1aa`, fill `#3f3f46` |
| Tooltip | padding `0.5ex`, border `1px solid #a1a1aa`, bo 4 | border `#71717a` |

Active style: fill nền trang, stroke màu series, strokeWidth 2.

---

## 3. API React không port nguyên văn được

### 3.1 Union render prop

| Prop | Recharts nhận |
|---|---|
| `shape`, `activeShape`, `activeBar` (`ActiveShape`, `util/types.ts:1453`) | element, function, object, boolean |
| `dot`, `activeDot` (`util/types.ts:1366`, `:1307`) | boolean, function, object (có thể có `symbol`), element, tên symbol |
| `tick` | boolean, object, element, function |
| `label` (`component/Label.tsx:198`, `component/LabelList.tsx:242`) | boolean, string, number, element, function, object |
| `Tooltip.content`, `Legend.content`, `Label.content` | element, function |
| `cursor` | boolean, element, object; **không có dạng function** |
| `horizontal`/`vertical` của grid, `traveller`, Sankey `node`/`link`, Treemap `content`, `legendIcon` | element, function, và object tùy prop |

**Vấn đề chính.** Snippet, component và formatter đều có `typeof === 'function'`. Đã compile với svelte 5.63.0:

- Component thành `function Comp($$anchor, $$props)`.
- Snippet thành `($$anchor, p = $.noop) => ...`, tham số là getter (`p()`); ở dev mode được bọc thêm `$.wrap_snippet`.
- Không thấy marker public nào để phân biệt lúc runtime. Dựa vào `fn.length` là dựa vào chi tiết nội bộ và khác nhau giữa dev và prod.

**Đề xuất: mỗi prop chỉ nhận một loại function, đó là snippet.** `[CXN]` cho tới khi có prototype.

| Recharts | svelcharts |
|---|---|
| `dot={false}`, `dot={{ r: 5 }}`, `dot="diamond"` | giữ nguyên |
| `shape={(p) => <path .../>}` | `{#snippet shape(p)}<path .../>{/snippet}` đặt trong component |
| `shape={<MyBar extra={1} />}` | `{#snippet shape(p)}<MyBar {...p} extra={1} />{/snippet}` |
| `shape={MyBar}` | như trên, hoặc `shape={{ component: MyBar, props }}` nếu cần dạng ngắn |
| Function trả string (`label={(p) => 'x'}`) | `formatter` hoặc `tickFormatter` |
| `content={<MyTooltip />}` | `{#snippet content(p)}<MyTooltip {...p} />{/snippet}` |

Lưu ý:

- Snippet đặt trong component tự thành prop cùng tên (đã compile). Tên snippet không được trùng prop khác cùng tag.
- Recharts gọi `shape`, `dot`, `tick` như **function thường** (`util/ActiveShapeUtils.tsx:118-119`, `component/ActivePoints.tsx:78`, `cartesian/CartesianAxis.tsx:306`) nhưng dùng `createElement` cho `content` của Tooltip, Legend, Label. Dùng snippet thì khác biệt này biến mất.
- **Namespace SVG.** Snippet bắt đầu bằng `<circle>`, `<path>`, `<g>`, `<text>` được compile đúng thành SVG (đã compile). Snippet chỉ chứa `<title>` lại thành HTML. Thẻ trùng tên giữa HTML và SVG (`title`, `a`, `style`, `script`) cần bọc `<g>` hoặc dùng `<svelte:options namespace="svg" />`. Phải ghi vào docs.
- Truyền payload cho snippet bằng một object. Trong vòng lặp nhiều điểm, tránh tạo object mới khi không đổi.

### 3.2 cloneElement và đọc children

| Chỗ dùng | Thay thế |
|---|---|
| Khoảng 25 chỗ `cloneElement` để nhồi props vào element của user | Snippet nhận payload |
| `Brush` panorama: clone chart con với `x`, `y`, `width`, `height`, `margin`, `compact`, `data` (`cartesian/Brush.tsx:555-573`) | `Brush` đặt context "panorama", chart con đọc context khi khởi tạo |
| Đọc children tìm `Cell` (Pie, Bar, Funnel, Scatter, RadialBar) | `fill`/`stroke` trong data entry, hoặc snippet `shape` |
| Thứ tự children | Component tự đăng ký vào store của chart qua context khi khởi tạo |

Rủi ro: thứ tự đăng ký khi `{#if}` bật lại một series. Nó ảnh hưởng thứ tự stack, legend, và vị trí bar. Đăng ký cần một cơ chế thứ tự ổn định, không chỉ `push` vào mảng `[CXN]`.

### 3.3 Ref và imperative handle

| Recharts | svelcharts |
|---|---|
| Chart `forwardRef` ra `SVGSVGElement` (Treemap, Sankey, SunburstChart là function thường, không có ref) | Prop `$bindable` `svgRef` |
| `ResponsiveContainer` ref ra `HTMLDivElement` | `$bindable` `ref` |
| `Text`, `Layer`, `Surface` ref | `$bindable` `ref`, hoặc chuyển tiếp `{@attach}` qua `{...rest}` |
| `CartesianAxis` handle `getCalculatedWidth/Height` (`cartesian/CartesianAxis.tsx:103-106`) | Nội bộ: axis ghi kích thước đo được vào store |

### 3.4 Event

Tên chuyển sang lowercase: `onClick` thành `onclick`, `onDoubleClick` thành `ondblclick`, `onMouseEnter` thành `onmouseenter`. Recharts có nhiều kiểu chữ ký:

| Nơi | Chữ ký Recharts |
|---|---|
| Chart | `(nextState: MouseHandlerDataParam, event)` |
| Line, Area, Radar, Curve, ReferenceDot | `(props, event)` |
| Bar, Scatter, Pie, Funnel, RadialBar, tick, legend item | `(data, index, event)` |
| Shape | `(event)` |
| Treemap, Sunburst | `(node, event)` cho mouseenter/leave, nhưng `onClick(node)` **không có event** |
| Sankey | `(item, 'node' \| 'link', event)` |

Đề xuất: giữ thứ tự tham số để dễ chuyển code, và bổ sung `event` cho `onclick` của Treemap, Sunburst. `MouseHandlerDataParam` gồm `activeTooltipIndex`, `isTooltipActive`, `activeIndex`, `activeLabel`, `activeDataKey`, `activeCoordinate`.

- Event thật của DOM thay cho SyntheticEvent. `onmouseenter`/`onmouseleave` của DOM không bubble, nên phải gắn trên từng phần tử hoặc delegate bằng `mouseover`.
- Callback riêng (`onAnimationStart`, `onAnimationEnd`, `onResize`, `onBrushUpdate`...) không phải DOM event: giữ camelCase để phân biệt.

### 3.5 Hooks

Port thành function gọi trong lúc khởi tạo component, đọc context, trả về object có `.current`:

```svelte
<script>
  import { usePlotArea, useXAxisScale } from 'svelcharts';
  const plot = usePlotArea();
  const x = useXAxisScale();
</script>
{#if plot.current && x.current}
  <line x1={x.current('A')} x2={x.current('A')} y1={plot.current.y} y2={plot.current.y + plot.current.height} />
{/if}
```

Trả giá trị trần sẽ mất reactivity, và destructure `.current` cũng vậy. `axisId` nên nhận cả getter. Hook không gọi được trong event handler hay sau `await`.

### 3.6 Portal, context, class component

| React | Svelte |
|---|---|
| `createPortal` ở `ZIndexLayer`, `Tooltip`, `Legend` | Tooltip và Legend: attachment chuyển node sang container. zIndex: chọn giữa attachment chuyển `<g>`, hoặc registry layer để chart render snippet theo thứ tự zIndex `[CXN]` |
| Redux store mỗi chart, `useAppSelector` | Class store với `$state.raw` và `$derived`, truyền qua context |
| `React.memo` với `propsAreEqual` | Không cần, nhưng object literal trong template vẫn có thể gây tính lại; chuẩn hóa ở biên |
| Class component (Area, Bar, Brush, Line, RadialBar, Treemap) | Rune; Brush viết lại phần drag bằng pointer events |

Chuyển node bằng attachment không chạy khi SSR, nên thứ tự lớp trong HTML server sẽ khác client. Registry render theo thứ tự không có vấn đề này `[CXN]`.

### 3.7 className, style, thuộc tính SVG

| React | Svelte | Xử lý |
|---|---|---|
| `className` | `class` | Nhận string, array, object. Giữ nguyên mọi class `recharts-*` |
| `style={{ fontSize: 12 }}` | `style` là string | Các prop `contentStyle`, `wrapperStyle`, `itemStyle`, `labelStyle` nhận object hoặc string, đổi qua một helper; helper tự thêm `px` cho số như React |
| `strokeWidth`, `fillOpacity`, `strokeDasharray` | `stroke-width`... | Public API giữ camelCase, map sang kebab-case khi ghi ra DOM |
| `svgPropertiesNoEvents` (danh sách trắng 304 tên) | Bảng map tĩnh | `viewBox`, `textLength`, `gradientUnits`, `patternUnits`... phải **giữ** camelCase, không kebab máy móc |

Spread thuộc tính compile thành `$.attribute_effect`, chạy lại cả khối khi bất kỳ prop nào đổi (đã compile). Ở hot path (dot, bar, scatter) nên viết thuộc tính tường minh.

---

## 4. Deprecated: bỏ khi port

| API | Nguồn | Quyết định | Lý do |
|---|---|---|---|
| `Customized` | `component/Customized.tsx:32` | Bỏ | Component tùy ý đặt thẳng trong chart và dùng hook |
| `CartesianAxis` public | `cartesian/CartesianAxis.tsx:671` | Giữ nội bộ | XAxis, YAxis đã thay thế |
| `CartesianAxis.scale` | `cartesian/CartesianAxis.tsx:95` | Bỏ | Deprecated |
| `range` trên axis | `util/types.ts:1006` | Bỏ | Bị bỏ qua từ 3.0. Riêng `ZAxis.range` vẫn dùng |
| `Pie.activeShape`, `Pie.inactiveShape` | `polar/Pie.tsx:349`, `:416` | Bỏ | Dùng `shape` với `isActive` |
| `Sunburst.textOptions` | `chart/SunburstChart.tsx:183` | Bỏ | Có API label mới |
| `Treemap.animationId` | `chart/Treemap.tsx:468` | Bỏ | Không còn cần |
| `useChartLayout`, `LayoutType` | `context/chartLayoutContext.tsx:130`, `util/types.ts:70` | Bỏ | Thay bằng hook riêng cho cartesian và polar |
| `Cell` | `component/Cell.tsx:27` | Bỏ khỏi core; cân nhắc bản tương thích P2 | Sẽ bị xóa ở 4.0, và dựa vào đọc children. Nhưng rất nhiều ví dụ Recharts dùng nó, nên cần hướng dẫn chuyển sang `fill` trong data |
| `Legend.align`, `Legend.verticalAlign` | `component/Legend.tsx:208` | **Vẫn port** | Deprecated nhưng đang là default quyết định vị trí legend. Thêm `position` song song |
| Lớp legacy theme | `theme/useBackwardsCompatibleTheme.ts` | **Vẫn port** | Sẽ bị xóa ở 4.x, nhưng nó chính là look mặc định hiện tại |

Không port thêm: code zoom (`state/zoomSlice.ts`, `util/zoom/*`). Có trong source nhưng không export và không tìm thấy nơi nào dispatch.

---

## 5. Quyết định cần chốt trước khi code

1. **Look mặc định**: legacy (giống Recharts khi không cấu hình gì) hay `lightTheme`? Đề xuất: legacy, để so ảnh được với Recharts.
2. **Quy ước function = snippet** (3.1). Ảnh hưởng toàn bộ type public, khó đổi về sau.
3. **Cơ chế zIndex** (3.6). Ảnh hưởng mọi graphical item và SSR.
4. **Thứ tự đăng ký series** (3.2). Ảnh hưởng stack, legend, vị trí bar.
5. **Bar, Scatter, Radar, RadialBar màu đen khi không có `fill`**: giữ đúng Recharts hay cho màu mặc định?
6. **Khác biệt có chủ ý**: ErrorBar tôn trọng reduced motion, `onclick` có event, export `CartesianChartProps`/`PolarChartProps`.
