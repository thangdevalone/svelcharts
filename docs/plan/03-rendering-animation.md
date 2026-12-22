# 03. Rendering, toán đồ thị và animation

Phạm vi: DOM đầu ra, thuật toán, edge case, animation, dependency và đo chữ khi port Recharts 3.11.3 (HEAD `c4491f1`) sang Svelte 5.63.

**Cách đọc.** `cartesian/Line.tsx:717` tính từ `src/` của repo Recharts; `test/...` tính từ gốc repo. Độ tin cậy:

- Không có nhãn: đã đọc trong source hoặc spec.
- **[đã chạy]**: đã chạy thử trên Chrome headless, bằng bản build Recharts 3.11.3 hoặc prototype Svelte 5.63.0.
- **[suy luận]**: suy ra từ việc đọc code, chưa chạy.
- **[chưa xác nhận]**: cần kiểm trước khi dựa vào.

Chưa chạy test suite của Recharts. Spec được tra theo từng edge case, không đọc hết.

---

## 0. Quyết định chính

| # | Quyết định | Lý do ngắn |
|---|---|---|
| D1 | Một rAF ticker dùng chung, ghi attribute thẳng vào DOM; template Svelte luôn render **trạng thái cuối** | SSR đúng, không chạy lại reactive graph mỗi frame |
| D2 | Port nguyên hành vi `matchBy` và `interpolateFn(items, t)` thành TypeScript thuần | Giữ chuyển động giống Recharts, test không cần DOM |
| D3 | CSS transition chỉ cho Tooltip và hover (active bar); không dùng `Tween`/`Spring` cho series | Mục 2.3 |
| D4 | Hydrate từ SSR thì **bỏ entrance animation**; chỉ animate khi mount mới ở client hoặc khi data đổi | Server đã vẽ hình cuối, chạy lại entrance sẽ nháy |
| D5 | Animation chỉ khởi động lại khi **geometry** đổi, không phải khi object props đổi | Sửa lỗi có thật ở Pie **[đã chạy]**, cùng mẫu code ở Radar, RadialBar, Scatter |
| D6 | Dùng thẳng `d3-scale`, `d3-shape`; giữ `decimal.js-light` ở v1; bỏ 8 dependency còn lại | Mục 3 |
| D7 | Đo chữ bằng DOM theo lô, trong wrapper của chart, cache theo font, xóa cache khi font tải xong | Mục 4 |
| D8 | `{#each}` của mark key theo **index**, không theo toạ độ hay giá trị | Svelte ném lỗi `each_key_duplicate` khi trùng key **[đã chạy]**, React chỉ cảnh báo |

---

## 1. Từng component

### 1.1 Lớp nền

- `Surface` → `<svg class="recharts-surface" viewBox>`, luôn có `<title>` và `<desc>` (`container/Surface.tsx`).
- `Layer` → `<g class="recharts-layer {className}">` (`container/Layer.tsx`). Các `g.recharts-*` bên dưới hầu hết tạo từ `Layer` nên có thêm `recharts-layer`; các `g` viết tay (tick, grid) thì không.
- z-index là các "ngăn" SVG, không phải CSS (`zIndex/DefaultZIndexes`): grid -100, barBackground -50, area 100, cursorRectangle 200, bar 300, line 400, axis 500, scatter 600, activeBar 1000, cursorLine 1100, activeDot 1200, labelBackground 1900, label 2000.

**Tên class.** Giữ nguyên `recharts-*` để CSS và snapshot có sẵn dùng lại được. Nếu tài liệu kiến trúc chọn prefix khác thì đặt prefix ở một hằng số duy nhất.

### 1.2 Line

**DOM** (`cartesian/Line.tsx:845-870`)
```
g.recharts-line
  defs > clipPath#clipPath-{id}, clipPath#clipPath-dots-{id}      (chỉ khi needClip)
  path.recharts-curve.recharts-line-curve[fill=none]               (chỉ khi points.length > 1)
  g.recharts-line-dots > circle.recharts-dot.recharts-line-dot
g.recharts-active-dot > circle.recharts-dot                        (ngăn activeDot)
```
**Thuật toán.** `computeLinePoints` (`Line.tsx:958`) → `Curve` gọi d3 `line()` với 13 curve factory (`shape/Curve.tsx:47`); `monotone` và `bump` chọn trục X/Y theo layout (`:100`).

**Edge case**
- `null`/NaN: `defined()` đòi cả x và y hữu hạn (`Curve.tsx:95`). `connectNulls=false` cho **một** path có nhiều lệnh `M` (`test/chart/LineChart.spec.tsx:354`); `true` thì lọc điểm null rồi nối (`:379`).
- Một điểm: không có path, nhưng dot vẫn hiện kể cả `dot={false}` (`component/Dots.tsx:48-56`). Rất dễ bỏ sót.
- Clip của dot được nới thêm `dotSize/2` để dot ở biên không bị cắt (`Line.tsx:847-850`).
- `strokeDasharray="0"` từng gây vòng lặp vô hạn, có spec riêng (`test/cartesian/Line.spec.tsx:52`).
- Layout khác horizontal/vertical → không render (`Line.tsx:924`).

### 1.3 Area

**DOM** (`cartesian/Area.tsx:884`, `cartesian/AreaRevealShape.tsx:136-172`)
```
g.recharts-area
  path.recharts-curve.recharts-area-area[stroke=none]
  path.recharts-curve.recharts-area-curve[fill=none]
  path.recharts-curve.recharts-area-curve                          (thêm đường baseline khi là range)
  g.recharts-area-dots > .recharts-area-dot
```
**Thuật toán.** `computeArea` (`Area.tsx:1060`), baseline từ `getBaseValue` (`:1017`): số, `dataMin`, `dataMax`, hoặc 0 kẹp vào domain (domain toàn âm → lấy max).

**Edge case**
- `points.length <= 1` → không vẽ vùng (`:722`).
- Range `[a, b]`: hai active dot (`:919`), baseline là mảng; `connectNulls` phải lọc điểm và base theo cặp (`shape/Curve.tsx:258-296`).
- Stack có null (`test/chart/AreaChart.spec.tsx:782-870`): thiếu một series và `connectNulls` → coi là 0; **mọi** series đều null → nối thẳng qua (`connectNulls`) hoặc đứt đoạn.
- `Math.max(...points.map())` trong clip rect có thể tràn stack khi data rất lớn **[suy luận]**. Recharts đã sửa đúng kiểu lỗi này ở nơi khác (`util/ChartUtils.ts:613`). Port dùng vòng lặp.
- Chỉ render trong AreaChart/ComposedChart (`Area.tsx:976`).

### 1.4 Bar và BarStack

**DOM** (`cartesian/Bar.tsx:685, 950, 1164-1187`)
```
g.recharts-bar#id
  g.recharts-bar-rectangles[clip-path]
    path.recharts-rectangle.recharts-bar-background-rectangle       (ngăn barBackground)
    g > g.recharts-bar-rectangle > path.recharts-rectangle
```
Khi có bar active: thêm `recharts-active-bar` hoặc `recharts-inactive-bar` (`util/BarUtils.tsx:22`). `Rectangle` là `<path>` nhưng vẫn mang `x y width height radius`; spec so cả các attribute này, nên giữ.

**Thuật toán**
- Chia chỗ (`state/selectors/combiners/combineAllBarPositions.ts`): tổng `barSize` ≥ band → gap 0 rồi co về 90% band; không có `barSize` → tính từ `barCategoryGap`/`barGap`; `maxBarSize` thì căn giữa.
- `getBandSizeOfAxis` bỏ qua khoảng cách nhỏ hơn 1e-4 khoảng lớn nhất; một tick thì lấy 2 lần khoảng cách tới biên gần nhất (`util/ChartUtils.ts:676`, `test/cartesian/Bar/Bar.singleBand.spec.tsx`).
- `computeBarRectangles` (`Bar.tsx:1290`). Stack dùng d3 `stack()` với offset `sign`, `positive`, `none`, `expand`, `silhouette`, `wiggle` (`ChartUtils.ts:366, 411, 450-457`).

**Edge case**
- Giá trị âm → width/height âm; path của Rectangle xử lý dấu. Label cũng đảo hướng (`cartesian/getCartesianPosition.tsx:113-123`).
- Stack âm: `sign` tách tổng dương và tổng âm; null coi là 0. Chuỗi số thì cộng đúng, chuỗi không phải số ra NaN, chính spec gọi đây là bug (`test/util/ChartUtils/getStackedData.spec.ts:301, 314`).
- `minPointSize`: `delta = sign(size || min) * (|min| - |size|)` (`Bar.tsx:1380-1385, 1409-1412`), nên bar 0 cũng có kích thước. Trong stack, segment được phóng to **đẩy** các segment sau (`state/selectors/barSelectors.ts:262`). Callback trả về sai kiểu → throw (`BarUtils.tsx:45`).
- Bar có width hoặc height 0 bị lọc bỏ, trừ khi có `shape` tùy biến (`Bar.tsx:1421-1429`, `test/cartesian/Bar.zeroDimensionFiltering.spec.tsx:274`). Phải giữ `originalDataIndex` cho Cell, tooltip và clip của BarStack.
- Trùng category: vẫn ra các bar ở vị trí riêng (`test/chart/BarChart.spec.tsx:3709`).
- Log scale: baseline lấy cạnh domain gần nhất thay vì 0 (`ChartUtils.ts:591`).
- `BarStack` bo góc cả cụm bằng `clipPath#recharts-bar-stack-clip-path-{stackId}-{index}` (`cartesian/BarStack.tsx:77-155`).
- Active bar đổi ngăn z, chờ một rAF rồi mới bật style active để CSS transition chạy, và ở lại đến `transitionend` (`Bar.tsx:787-826`). Không có transition thì event này không đến; port cần đường thoát dự phòng.

### 1.5 Scatter

**DOM** (`cartesian/Scatter.tsx:600, 803, 1104`)
```
g.recharts-scatter#id
  g.recharts-scatter-line > path.recharts-curve                    (line=true; 'joint' hoặc 'fitting')
  g > g.recharts-scatter-symbol > path.recharts-symbols[transform=translate(cx,cy)]
```
**Thuật toán.** `computeScatterPoints` (`:949`), kích thước từ ZAxis. `Symbols` có 7 kiểu d3, quy đổi area/diameter (`shape/Symbols.tsx:48`). `fitting` dùng `getLinearRegression` (`util/DataUtils.ts:186`).

**Edge case**
- cx/cy/size không phải số → không vẽ (`Symbols.tsx:173`; `test/chart/ScatterChart.spec.tsx:634`).
- `fitting` coi toạ độ thiếu là 0 (`DataUtils.ts:198`), nên một điểm null **làm lệch hẳn** đường hồi quy: `M111,126.1L249,9.4` so với `M111,133L249,37` khi bỏ điểm null **[đã chạy]**. Port lọc điểm null.
- React key chứa cx/cy/size (`Scatter.tsx:843`) nên node bị thay mỗi frame khi animate.

### 1.6 Pie

**DOM** (`polar/Pie.tsx:807-930, 1042, 1401`)
```
g.recharts-pie
  g > g.recharts-pie-sector[tabindex=-1] > path.recharts-sector
  g.recharts-pie-labels > g > path.recharts-curve.recharts-pie-label-line + text.recharts-pie-label-text
```
**Thuật toán.** `computePieSectors` (`:1066`); góc ngược chiều kim đồng hồ; cung vẽ bởi `shape/Sector.tsx`.

**Edge case**
- **Một lát đầy vòng tròn**: góc kẹp ở 359.999 (`shape/Sector.tsx:13`) để arc SVG không biến mất; `cornerRadius` bị bỏ khi góc ≥ 360 (`:356`).
- `paddingAngle` bị bỏ khi có ≤ 1 lát khác 0 (`Pie.tsx:1082`). Đủ vòng thì trừ n khoảng, chưa đủ vòng trừ n-1.
- Lát 0 ở đầu không nhận padding (`:1127`, `test/chart/PieChart.spec.tsx:182`). `null` không nhận `minAngle` lẫn padding (`:141-180`).
- `minAngle` chỉ có tác dụng khi có lát nhỏ hơn ngưỡng (`Pie.tsx:1084-1099`).
- Tổng ≤ 0 → không vẽ gì (`:1403`, `PieChart.spec.tsx:374`).
- `startAngle === endAngle` hoặc `outerRadius < innerRadius` → null (`Sector.tsx:347`). Bo góc co lại trên lát hẹp (`:98`).
- Khi một lát animate về 0, khe giữa lát cuối và lát đầu phải đứng yên (`test/polar/Pie/PiePaddingAngleAnimation.spec.tsx:49`).

### 1.7 Radar

**DOM** (`polar/Radar.tsx:360, 546, 690`): `g.recharts-radar > g.recharts-radar-polygon > path.recharts-polygon`, `g.recharts-radar-dots > .recharts-radar-dot`. Range: `g.recharts-polygon` gồm 1 path fill và 2 path stroke (`shape/Polygon.tsx:166`).

**Edge case.** null → bán kính NaN → đứt đoạn, không để NaN lọt ra DOM (`test/polar/Radar.spec.tsx:599`). Path không khép kín thì `fill=none` (`Polygon.tsx:197`), nên một null làm mất phần tô; `connectNulls` nối lại. Range nhận khi giá trị là mảng (`Radar.tsx:369`).

### 1.8 RadialBar

**DOM** (`polar/RadialBar.tsx:244, 726, 760-784`): class gốc là **`recharts-area`**, có vẻ là lỗi copy; bên trong là `g.recharts-radial-bar-background > path.recharts-radial-bar-background-sector` và `g.recharts-radial-bar-sectors > path.recharts-sector.recharts-radial-bar-sector`. Port giữ class cũ để tương thích và thêm `recharts-radial-bar`.

**Thuật toán** `computeRadialBarDataItems` (`:874-1028`). Layout `radial`: góc theo giá trị, bán kính theo category; layout còn lại thì ngược lại.

**Edge case.** Giá trị không map được → góc rỗng, không áp `minPointSize` (`:946-960`). `minPointSize` tính bằng **độ** ở layout radial, bằng px ở layout còn lại (`:960, 1002`). `minAngle` bỏ qua giá trị 0 và chấp nhận số âm (`:972`, `test/polar/RadialBar/RadialBar.spec.tsx:445-510`). Khi stack, phần phóng to **đè** lên segment bên cạnh; source ghi đây là hạn chế có sẵn (`:967-971`).

### 1.9 Funnel

**DOM** (`cartesian/Funnel.tsx:514, 751`): `g.recharts-trapezoids > g > g.recharts-funnel-trapezoid > g > path.recharts-trapezoid`.

**Thuật toán** `computeFunnelTrapezoids` (`:810`): rộng = value/max, cao = height/số dòng, `lastShapeType` là triangle hoặc rectangle, `reversed` lật hàng.

**Edge case**
- Toàn 0 → không NaN (`test/cartesian/Funnel.spec.tsx:186`). Giá trị kế tiếp null → 0.
- Giá trị là **chuỗi số**: hình thang đứng ngay **trước** nó biến mất mà không báo lỗi (data `10, "5", 2` chỉ còn 2 hình) **[đã chạy]**. Port ép số.

### 1.10 Treemap

**DOM** (`chart/Treemap.tsx:944, 1458, 1541-1583`): `svg > g.recharts-treemap-depth-{n}` lồng nhau `> g[transform] > g > path.recharts-rectangle[data-recharts-item-index]`. `type="nest"` thêm breadcrumb **HTML** `div.recharts-treemap-nest-index-wrapper > div.recharts-treemap-nest-index-box`, chiếm 30px (`:136`).

**Thuật toán.** Squarify tự viết (`:273-433`), làm tròn số nguyên, ô cuối nhận phần dư; `nodeInset`, `nodeGap`. Không thay bằng `d3-hierarchy` vì kết quả làm tròn sẽ khác.

**Edge case**
- Lá âm/NaN → 0.
- `aspectRatio={NaN}` **treo cả trang** **[đã chạy]** → kiểm đầu vào, dùng giá trị mặc định.
- Label mặc định chỉ hiện khi ô > 20px và chữ vừa (`:822`); chữ được đo không kèm style (`:827`).
- `nestIndex.push(node)` sửa thẳng state (`:1393`); port tạo mảng mới.

### 1.11 Sankey

**DOM** (`chart/Sankey.tsx:1084, 1229, 1310, 1496`): `g.recharts-sankey-links > g > path.recharts-sankey-link` (độ dày stroke = linkWidth), `g.recharts-sankey-nodes > g > path.recharts-rectangle.recharts-sankey-node`.

**Thuật toán** `computeData` (`:623`): depth theo đường dài nhất, 32 vòng relax với alpha × 0.99, xử lý va chạm, tránh link đi xuyên qua node.

**Edge case** (`test/chart/Sankey.spec.tsx`). Chu trình và node tự trỏ (`:1052-1098`); link trỏ tới node không tồn tại bị bỏ (`:1002`); mọi link = 0 → không NaN, không vẽ node (`:829`); đồ thị nhiều nhánh phải chạy tuyến tính (`:982`). Một node, không link: không vẽ, không NaN **[đã chạy]**. Link chỉ đọc `value`, không theo `dataKey` (`Sankey.tsx:78`). Hai link giống hệt nhau làm trùng key → key theo index (D8).

### 1.12 Sunburst

**DOM** (`chart/SunburstChart.tsx:758`): `svg > g.recharts-sunburst > g > path.recharts-sector`, label qua `Text`.

**Thuật toán.** `scaleLinear([0, root.value] → [0, end - start])` (`:592`), độ dày = (outer - inner)/treeDepth. `padding` chỉ là **stroke width** mặc định, không phải khoảng cách góc (`:519`). Tooltip đặt tại góc **bắt đầu** của sector (`:703`), không phải giữa; giữ parity, ghi vào danh sách cải tiến.

### 1.13 ErrorBar

**DOM** (`cartesian/ErrorBar.tsx:233, 257`): `g.recharts-errorBars > g.recharts-errorBar > 3 × line`.

**Edge case.** Giá trị là số, chuỗi số hoặc `[thấp, cao]`; 0 hoặc rỗng → bỏ (`:160`). Một đầu không hữu hạn, ví dụ log ≤ 0, → bỏ cả thanh (`:195, 214`; `test/cartesian/ErrorBar.spec.tsx:2593-2652`). Hướng x đòi trục number (`:152`). Mặc định `isAnimationActive: true` chứ **không phải** `'auto'` (`:282`), nên bỏ qua reduced motion; port đổi sang `'auto'`.

### 1.14 ReferenceLine, ReferenceArea, ReferenceDot

- Line: `g.recharts-reference-line > line.recharts-reference-line-line` (`cartesian/ReferenceLine.tsx:180, 358`). Trùng category vẫn chỉ ra **một** đường (`test/cartesian/ReferenceLine/ReferenceLine.spec.tsx:432`).
- Area: `g.recharts-reference-area > path.recharts-rectangle.recharts-reference-area-rect`. Thiếu cạnh thì kéo tới biên range (`cartesian/ReferenceArea.tsx:182`).
- Dot: `g.recharts-reference-dot > circle.recharts-dot.recharts-reference-dot-dot`, r = 10.
- Toạ độ không hữu hạn (log của 0 hoặc số âm) → không vẽ **cả hình lẫn label**, với mọi `ifOverflow` (`test/cartesian/ReferenceArea.spec.tsx:755-795`).
- `ifOverflow`: `discard` (mặc định), `hidden` (clip), `visible`, `extendDomain`. `extendDomain` tác động ngược lại domain, nên phải đăng ký **trước** khi tính scale.
- Không có animation.

### 1.15 CartesianAxis, XAxis, YAxis, tick

**DOM** (`cartesian/CartesianAxis.tsx:193, 472-537, 608`; `cartesian/XAxis.tsx:348`)
```
g.recharts-cartesian-axis.recharts-xAxis.xAxis
  line.recharts-cartesian-axis-line
  g.recharts-cartesian-axis-ticks.recharts-xAxis-ticks
    g.recharts-cartesian-axis-tick-labels.recharts-xAxis-tick-labels       (ngăn label)
      g.recharts-cartesian-axis-tick-label > text.recharts-cartesian-axis-tick-value > tspan
    g.recharts-cartesian-axis-tick-lines.recharts-xAxis-tick-lines
      g.recharts-cartesian-axis-tick > line.recharts-cartesian-axis-tick-line
```

**Nice ticks** (`util/scale/getNiceTickValues.ts`): thuật toán mặc định làm tròn bước theo bội 0.05 (`:37`), `snap125` theo 1, 2, 2.5, 5 (`:72`). 0 luôn là tick nếu nằm trong khoảng (`:190`). Khoảng cắt 0 cần ít nhất 3 tick, nếu không sẽ đệ quy vô hạn (`:180-182`). Trường hợp riêng: min = max (`:252`), domain vô cực (`:243`), `rangeStep` dừng ở 100000 vòng (`util/scale/util/arithmetic.ts:44`).

**Chọn tick hiển thị** (`cartesian/getTicks.ts:149-197`)

| `interval` | Hành vi |
|---|---|
| số | lấy mỗi n+1 tick, không đo chữ |
| `preserveEnd` (mặc định) | giữ tick cuối, đi ngược về đầu |
| `preserveStart` | giữ tick đầu, đi tới |
| `preserveStartEnd` | giữ cả hai đầu |
| `equidistantPreserveStart/End` | tìm bước đều nhỏ nhất không chồng; xấu nhất O(n²) |

- `sign` suy từ hai tick đầu để xử lý trục `reversed` (`:180`). `range()` của scale wrapper luôn được sort (`util/scale/RechartsScale.ts:81-131`), nên chiều đảo chỉ còn trong chính d3 scale.
- Label ở biên được đẩy vào trong bằng `tickCoord`; vạch tick vẫn ở `coordinate`.
- Trùng category: tìm theo index rồi theo giá trị (`util/ChartUtils.ts:506`); tick trùng vẫn vẽ đủ (`test/cartesian/XAxis/XAxis.tick.spec.tsx:29`).
- Trục đọc font-size/letter-spacing của tick đầu tiên **sau** khi mount rồi render lại (`CartesianAxis.tsx:570-589`).
- `width="auto"`/`height="auto"`: đo tick rồi cập nhật state (`cartesian/YAxis.tsx:311-335`); chỉ so sau làm tròn, không có giới hạn vòng lặp ở đây.

### 1.16 CartesianGrid

**DOM** (`cartesian/CartesianGrid.tsx:267, 344, 370, 409, 448, 733`): `g.recharts-cartesian-grid > rect.recharts-cartesian-grid-bg`, `g.recharts-cartesian-gridstripes-horizontal|vertical > rect`, `g.recharts-cartesian-grid-horizontal|vertical > line`.

**Edge case.** Grid tự gọi lại `getTicks` và chỉ biết font khai báo trong object `tick` (`:458-508`), nên font đặt bằng CSS có thể làm vạch lệch tick; port dùng chung một `$derived` tick với trục. Không `syncWithTicks` thì thêm vạch ở hai biên. Khi zoom, lọc vạch ngoài vùng ±0.5px (`:725`). Hai điều kiện lạ của stripe được chính source đặt câu hỏi (`:380, 386`); giữ nguyên. Kích thước ≤ 0 → null (`:646`).

### 1.17 PolarGrid, PolarAngleAxis, PolarRadiusAxis

- Grid: `g.recharts-polar-grid > g.recharts-polar-grid-concentric > (circle|path).recharts-polar-grid-concentric-circle|polygon`, `g.recharts-polar-grid-angle > line` (`polar/PolarGrid.tsx:176-248, 341`). Nền vẽ trước để không che stroke; `outerRadius <= 0` → null.
- Angle axis: `g.recharts-polar-angle-axis > .recharts-polar-angle-axis-line`, `g.recharts-polar-angle-axis-ticks > g.recharts-polar-angle-axis-tick > line + text` (`polar/PolarAngleAxis.tsx:379-470`). Anchor theo cos với eps 1e-5; vùng ±45° trên/dưới đổi vertical anchor (`:349-377`).
- Radius axis: `g.recharts-polar-radius-axis > line.recharts-polar-radius-axis-line`, tick xoay `rotate(90 - angle)` (`polar/PolarRadiusAxis.tsx:319-395`). Không có tick → không render (`:414`), nhờ vậy extent ±Infinity không lọt ra DOM.
- Key theo `coordinate` hoặc góc (`PolarAngleAxis.tsx:456`, `PolarGrid.tsx:181`) có thể trùng → key theo index.

### 1.18 Brush

**DOM** (`cartesian/Brush.tsx:338, 476, 521, 1045`): `g.recharts-brush > rect (nền)`, chart thu nhỏ (panorama), `rect.recharts-brush-slide`, 2 × `g.recharts-brush-traveller[role=slider][tabindex=0] > rect + 2 line`, `g.recharts-brush-texts > 2 × text`.

**Thuật toán.** `scalePoint` trên index (`:613`), tìm index bằng binary search (`:382`), làm tròn theo `gap` nhưng index cuối luôn tới được (`:402`).

**Edge case.** Hai tay kéo có thể vượt qua nhau (`:961-988`). Listener đặt trên `window`; rời vùng thì đợi `leaveTimeOut` 1000 ms rồi kết thúc (`:791-824`). Bàn phím trái/phải theo `gap`. Data đổi thì index điều khiển từ props được áp lại (`:1135-1143`, `test/cartesian/Brush.spec.tsx:857`). `aria-valuenow` đang là **toạ độ px** (`:337`); port dùng index kèm `aria-valuemin/max/text`.

**Port.** Pointer Events + `setPointerCapture` thay cho cặp mouse/touch và timer; gộp cập nhật theo ticker; panorama là snippet con trong context `compact`, không cần `cloneElement` (`:565`).

### 1.19 Tooltip, Cursor, ActivePoints

- DOM: `div.recharts-tooltip-wrapper[.recharts-tooltip-wrapper-left|right|top|bottom] > div.recharts-default-tooltip > p.recharts-tooltip-label + ul.recharts-tooltip-item-list > li.recharts-tooltip-item > span` (`util/tooltip/translate.ts:12-31`, `component/DefaultTooltipContent.tsx:191-242`).
- Vị trí (`translate.ts:58-109`): bên dương trước, tràn thì lật, rồi kẹp vào viewBox; tooltip to hơn viewBox thì canh đầu. Chưa có kích thước → ẩn; kích thước 0 thì dùng lại kích thước hợp lệ gần nhất để không bay từ góc trên trái (`component/TooltipBoundingBox.tsx:98-107`).
- Transition `transform 400ms ease` chỉ khi active; `'auto'` tôn trọng reduced motion (`:37-52`). Phím Escape ẩn đến khi toạ độ đổi (`:72-96`).
- `filterNull` mặc định true, có sort và uniq (`component/Tooltip.tsx:395-401`).
- Cursor `.recharts-tooltip-cursor` (`component/Cursor.tsx:111-140`): ScatterChart → Cross; BarChart → Rectangle rộng bằng band; layout radial → Sector; còn lại → Curve.
- ActivePoints: `g.recharts-active-dot > circle.recharts-dot`, r = 4, tìm điểm bằng `points.find(... includes(p.payload))` (`component/ActivePoints.tsx:127`), O(n·m) và phụ thuộc identity của payload. Port tra theo **index**; với `$state` proxy thì so identity còn dễ sai.

### 1.20 Legend

- DOM: `div.recharts-legend-wrapper > ul.recharts-default-legend > li.recharts-legend-item.legend-item-{i}[.inactive] > svg.recharts-surface + span.recharts-legend-item-text` (`component/DefaultLegendContent.tsx:441-517`). Icon vẽ trong hệ 32×32.
- Kích thước đo bằng ResizeObserver, bỏ qua thay đổi ≤ 1px để tránh lặp (`component/Legend.tsx:332-339`), rồi trả về layout. Đây là vòng phản hồi layout chính: legend → offset → scale → toàn bộ geometry.
- Port render thẳng vào wrapper, dùng chiều cao ước lượng khi SSR.

### 1.21 Label, LabelList

- `Label`: `text.recharts-text.recharts-label`; label cung tròn dùng `textPath` với class `recharts-radial-bar-label` (`component/Label.tsx:297-362, 600-625`). Có 21 tên vị trí và dạng `{x, y}`. Phần Cartesian nằm trong `cartesian/getCartesianPosition.tsx:95-293`, là hàm thuần, port gần như nguyên văn; có sẵn spec để đối chiếu (`test/cartesian/getCartesianPosition.spec.ts`).
- `LabelList`: `g.recharts-label-list` (`component/LabelList.tsx:348`). Label của mark nằm ngoài vùng clip bị bỏ (`:296-307`). Danh sách chỉ tính khi có nơi dùng (`test/component/LabelList.lazy.spec.tsx:72`); `$derived` cho hành vi này sẵn.
- Label ẩn trong lúc animate (ví dụ `Line.tsx:756`, `Bar.tsx:1078`).

### 1.22 Text

**DOM** (`component/Text.tsx:917-954`): `text.recharts-text > tspan[x][dy]` mỗi dòng; có `background` thì bọc `g.recharts-text-with-background > rect.recharts-text-background`.

**Thuật toán.** Tách từ theo khoảng trắng, không tách ở NBSP (`:31`); `breakAll` tách theo grapheme bằng `Intl.Segmenter`, thiếu thì theo code point (`:63-87`); `maxLines` cắt bằng binary search cộng dấu `…` (`:432-462`). `dy` tính bằng `em`, `capHeight` 0.71em (`:902-913`).

**Edge case.** x/y không hữu hạn → null (`:898`); nội dung `NaN` thì in "NaN" (`test/component/Text.spec.tsx:313`); SSR không xuống dòng (`:474`). Nền gọi `getBBox` sau **mỗi** render (`:852`), tốn kém. Port đo một lần cho mỗi bộ (chữ, style) và lưu hộp **tương đối** với gốc chữ.

---

## 2. Animation

### 2.1 Recharts đang làm gì

Mỗi animation có vòng rAF riêng (`animation/AnimationControllerImpl.ts:12-36`), mỗi frame gọi setState và render lại cây con. `AnimatedItems` ghép item cũ/mới bằng `matchBy`, rồi gọi `interpolateFn(items, t)`.

| Component | Entrance | Update | begin / duration / easing | Khởi động lại khi |
|---|---|---|---|---|
| Line | vẽ dần bằng `stroke-dasharray` | nội suy x, y; ghép theo tỉ lệ index | 0 / 1500 / ease | points đổi |
| Area | clip rect rộng dần | nội suy x, y và baseline, không clip | 0 / 1500 / ease | points hoặc baseline đổi (`Area.tsx:775`) |
| Bar | cao từ baseline của stack | nội suy x, y, w, h; ghép append | 0 / 400 / ease | rectangles đổi |
| Scatter | size 0 → size | cx, cy, size | 0 / 400 / linear | **props đổi** (`Scatter.tsx:916`) |
| Pie | góc quét từ góc đầu | nội suy độ lớn cung | 400 / 1500 / ease | **props đổi** (`Pie.tsx:1307`) |
| Radar | từ tâm ra | x, y theo đường thẳng | 0 / 1500 / ease | **props đổi** (`Radar.tsx:617`) |
| RadialBar | endAngle từ startAngle | hai góc; bán kính nhảy | 0 / 1500 / ease | **props đổi** (`RadialBar.tsx:328`) |
| Funnel | nở từ tâm | x, y, hai cạnh, chiều cao | 400 / 1500 / ease | trapezoids đổi |
| Treemap | CSS transition trượt từ trái | như entrance | 0 / 1500 / linear | key đổi |
| ErrorBar | CSS scale 0 → 1 | như entrance | 0 / 400 / ease-in-out | key đổi |
| Sankey, Sunburst, Reference*, axes, grid | không có | không có | | |

**Khi số điểm đổi**, Line và Area vẫn nội suy trên trình duyệt thật: 3 → 5 điểm thì các điểm mới tách ra từ điểm cũ gần nhất theo tỉ lệ index **[đã chạy]**. Lưu ý: `test/animation/legacyAnimationLengthChange.spec.tsx:293-341` ghi "uses the final curve geometry immediately". Đó là kết quả trong jsdom, nhiều khả năng vì `getTotalLength` không hoạt động nên điểm cũ không được lưu (`Line.tsx:759-763`) **[suy luận]**. Đừng lấy spec này làm chuẩn cho port.

**Dash trick của Line** (`cartesian/LineDrawShape.tsx:19-99`, `cartesian/useAnimatedLineLength.ts:22`)
- Dùng `"{len}px {total}px"`: khoảng trống bằng **total**, không phải total - len, để đầu bo tròn không để lại chấm ma ở cuối.
- Dash của người dùng được lặp tới `len` rồi mới thêm khoảng trống; pattern lẻ được nhân đôi.
- Độ dài hiện chỉ tăng. Data đổi giữa lúc vẽ thì vẽ tiếp từ độ dài hiện tại; đã vẽ đủ thì không vẽ lại, và `stroke-dasharray` bị gỡ hẳn (`test/cartesian/Line.animation.spec.tsx:873`).

**Hành vi phải giữ**
- `onAnimationStart` gọi **ngay**, trước cả `animationBegin` (`animation/AnimationHandle.ts:72-73`). `onAnimationEnd` chỉ gọi khi chạy hết, không gọi khi bị ngắt (`:180-187`).
- Bị ngắt thì bắt đầu lại từ đúng frame cuối **đã hiện trên màn hình** (`animation/useAnimationStartSnapshot.ts:58-121`, `test/cartesian/Area.animation.spec.tsx:740-966`); easing chạy lại từ 0, vận tốc không được giữ.
- `matchByIndex` co giãn theo tỉ lệ độ dài, `matchAppend` là 1:1, `matchByDataKey` có thêm trạng thái `removed` (`animation/matchBy.ts:102-151`, `test/animation/matchBy.spec.ts`).
- `spring` là bảng frame mô phỏng sẵn rồi ép vào `duration` (`animation/easing.ts:143-189`), không phải spring thời gian thực.
- `isAnimationActive='auto'` = không SSR và không reduced motion (`animation/JavascriptAnimate.tsx:55`). `true` thì chạy bất kể reduced motion.

### 2.2 Lỗi và điểm yếu không nên port

1. **Không có SSR**: `renderToString` của LineChart có đủ `width`/`height` chỉ ra một `<div class="recharts-wrapper">` rỗng, không trục, không path, không legend **[đã chạy]**. Phần SSR của svelcharts vì vậy là tính năng mới, không có hành vi gốc để so.
2. **Pie chạy lại animation khi component cha render lại**, dù data không đổi và callback ổn định (`onAnimationStart` tăng từ 1 lên 3) **[đã chạy]**. Bar có spec cấm đúng lỗi này (`test/cartesian/Bar/Bar.rerenderStability.spec.tsx:54-102`); port áp tiêu chuẩn đó cho mọi component.
3. **Easing sai chính tả làm line vô hình vĩnh viễn**: dừng ở `stroke-dasharray="0px 0px"` **[đã chạy]** (`JavascriptAnimate.tsx:67-71`).
4. **Scatter không bao giờ gọi `onAnimationStart/End`** của người dùng **[đã chạy]** (`Scatter.tsx:902`).
5. Callback inline nằm trong dependency của effect (`JavascriptAnimate.tsx:87`), nên đổi identity là khởi động lại **[suy luận]**.
6. Key chứa toạ độ ở Pie (`:1040`) và Scatter (`:843`) → thay node mỗi frame. Bar đã sửa lỗi này (`Bar.tsx:946-949`).
7. Kiểm tra hội tụ bezier so sai vế (`easing.ts:99`); kết quả vẫn dùng được, chỉ phí vòng lặp. Đừng "tối ưu" nếu chưa so số.

`duration=0` chạy đúng với controller mặc định **[đã chạy]**; port vẫn nên xử lý riêng `duration <= 0` → tới thẳng trạng thái cuối, để không chia 0/0.

### 2.3 So sánh phương án

| Tiêu chí | `Tween` | `Spring` | **Ticker chung, ghi attribute** | CSS / WAAPI |
|---|---|---|---|---|
| Khớp chuyển động Recharts | Được, qua `interpolate` và easing tùy biến | Không: spring vật lý, không có duration, khác bảng frame | Được, dùng lại hàm thuần | Từng phần; `d` không nội suy được khi số điểm khác nhau |
| Vòng rAF | Đã dùng chung một vòng toàn cục | Như Tween | Một vòng, thay được clock | Trình duyệt lo |
| Chi phí mỗi frame | `set()` state → `$derived` → template effect cho từng attribute | Như Tween | Tính + `setAttribute` | Thấp nhất với transform/opacity |
| Ngắt giữa chừng | Tiếp từ `current` | Giữ được vận tốc | Tiếp từ frame đang hiện | Phải đọc ngược computed style |
| onStart / onEnd / begin | Có `delay` và Promise; tự thêm phần còn lại | Không có duration/delay | Đủ | Có event, khác thứ tự gọi |
| SSR | `current` là giá trị khởi tạo, phải tự chọn trạng thái cuối | Như Tween | Template là trạng thái cuối | Dễ kẹt ở trạng thái đầu nếu CSS viết sai |
| Test với clock giả | Phải can thiệp API nội bộ | Như Tween | Có sẵn | Khó |

Nguồn cho hai cột đầu: `svelte/src/motion/tweened.js`, `spring.js`, `internal/client/loop.js` bản 5.63.0. Nói cho công bằng: `Tween` **cũng** gộp rAF, nên lý do bỏ nó không phải số vòng rAF mà là chi phí reactive mỗi frame, việc nối tiếp snapshot nhiều item, và clock không thay được. Chi phí reactive ở đây là lập luận từ cơ chế; tôi chưa đo so sánh.

**Chọn: ticker chung ghi attribute.** Ngoại lệ: Tooltip và hover của bar dùng CSS transition vì trình duyệt tự xử lý ngắt giữa chừng. Treemap và ErrorBar chuyển sang ticker để có cùng luật SSR, reduced motion và callback.

### 2.4 Thiết kế

```
data/size đổi
  → $derived tính geometry cuối (hàm thuần)
  → template render attribute CUỐI        ← SSR và no-JS dừng ở đây
  → $effect: start = frame đang hiện ?? trạng thái entrance
             ghi frame t=0 ngay (trước paint)
  → ticker: mỗi frame interpolate → setAttribute
  → t=1: ghi đúng chuỗi mà template đã render, gọi onAnimationEnd
```

```ts
// ticker.ts: một vòng rAF cho mọi chart trên trang
interface Clock { now(): number; request(cb: () => void): () => void }
interface AnimationJob<T> {
  items: readonly AnimationItem<T>[];   // từ matchBy
  interpolate(items, t, layout): readonly T[];
  write(frame: readonly T[], t: number): void;  // chỉ setAttribute, không đọc layout
  begin: number; duration: number; easing: EasingFunction;
  onStart?(): void; onEnd?(): void;     // đọc lúc gọi, không phải dependency
}
```
`Clock` truyền qua context, thay cho `AnimationControllerProvider` công khai của Recharts.

**Hai chế độ**
- *Trực tiếp* (mặc định): shape dựng sẵn → `write()` ghi `d`, `stroke-dasharray`, `width`, `transform`.
- *Reactive* (dự phòng): khi người dùng truyền snippet `shape`, frame được đặt vào `$state.raw` để snippet nhận `animationElapsedTime`, `isAnimating`, `isEntrance`. Chậm hơn nhưng đúng API. `animationInterpolateFn` chạy được ở cả hai chế độ.

**Bằng chứng từ prototype [đã chạy]**

| Kiểm tra | Kết quả |
|---|---|
| HTML từ `render()` | có `d` cuối, xem được không cần JS |
| Mount ở client | ngay sau `mount()` DOM là hình cuối; sau microtask đã là t = 0, tức trước paint |
| Đổi data giữa lúc chạy | frame sau khi ngắt trùng khít frame trước đó; `onEnd` gọi đúng một lần |
| Hydrate | không đổi hình, bỏ qua entrance |

Prototype chỉ có một path, kiểm bằng cách đọc attribute; chưa đo hiệu năng, chưa thử Safari và Firefox. Trong một lần chạy, trình duyệt khựng lại lúc khởi động làm mất trọn animation 300 ms, vì tiến độ tính theo đồng hồ thật. Vì vậy test phải dùng clock giả. Có nên giới hạn bước thời gian tối đa mỗi frame hay không là lựa chọn mở; mặc định giữ như Recharts.

**Các luật bắt buộc**

- **R1. Ngắt hay hủy đều phải để DOM ở trạng thái đúng.** Svelte nhớ giá trị attribute nó ghi lần cuối và bỏ qua nếu template ra cùng chuỗi (`svelte/src/internal/client/dom/elements/attributes.js:193-217`). Sau khi ticker sửa `d`, Svelte **không tự sửa lại** nếu giá trị cuối không đổi **[đã chạy]**. Tắt animation, bật reduced motion hay hủy job đều phải tự ghi frame cuối. Đây là bẫy lớn nhất của thiết kế này.
- **R2.** Template cập nhật giữa lúc animate (đổi `type`, `stroke`...) thì effect phải ghi lại frame hiện tại trước paint.
- **R3.** Frame t = 1 và template dùng **cùng** hàm tạo chuỗi, cùng mức làm tròn 4 chữ số (`util/round.ts`).
- **R4.** Mỗi component khai báo danh sách attribute do ticker sở hữu. Nhánh `{...spread}` cũng bỏ qua giá trị không đổi (`attributes.js:422-425`), nên R1 áp dụng cho cả hai cách viết.
- **R5.** Mark đổi ngăn z (active bar) thì node mới phải nhận frame hiện tại; dùng `{@attach}` để đăng ký/hủy node.
- **R6.** `removed` (chỉ có với `matchByDataKey`) cần node sống thêm tới hết animation: danh sách render = cuối + đang rời, chỉ đổi ở đầu và cuối animation.
- **R7.** Trong một frame: đọc layout trước, ghi sau. `getTotalLength()` chỉ gọi một lần khi bắt đầu.
- **R8.** Easing không hợp lệ → cảnh báo ở dev và dùng `ease`. Lỗi trong `interpolate` của người dùng → ghi frame cuối, bỏ job, không làm chết ticker của chart khác.
- **R9.** Unmount → hủy job; ticker dừng hẳn khi không còn job.

**Entrance theo component.** Line: chỉ đổi `stroke-dasharray`, gỡ ở t = 1. Area: `clipPath` **luôn có mặt** trong DOM và chỉ đổi `width`/`height`, vì Recharts thêm/bớt wrapper làm path bị mount lại. Id của `clipPath` lấy từ `$props.id()` để khớp SSR.

**Label khi animate.** Cờ `animating` là `$state`, chỉ đổi hai lần. Khởi tạo đúng ngay từ đầu để label không nháy.

### 2.5 SSR và hydrate

- Template luôn là trạng thái cuối nên không cần nhánh SSR riêng.
- Điều kiện: trục và series phải đăng ký **trong lúc khởi tạo component**, không phải trong effect. Effect không chạy trên server, và đó nhiều khả năng là lý do Recharts ra wrapper rỗng **[suy luận]**.
- Phát hiện hydrate: `$props.id()` trả `s…` khi hydrate và `c…` khi mount mới (`svelte/src/internal/client/dom/template.js:405-422`, `internal/server/renderer.js:977`) **[đã chạy]**. Định dạng này là **chi tiết nội bộ của Svelte**: bọc trong một hàm, có test CI, và khi không nhận ra thì mặc định an toàn là bỏ entrance.
- Cờ hydrate đặt ở chart gốc, truyền qua context, tắt sau khi root mount. Series thêm về sau vẫn có entrance.
- Chart có kích thước theo container thì server không biết px; cần `width`/`height` hoặc kích thước khởi tạo.

### 2.6 Reduced motion

- `'auto'` (mặc định cho **mọi** component, gồm cả ErrorBar) đọc `prefersReducedMotion` của `svelte/motion`; trên server giá trị là false.
- Bật reduced motion giữa lúc chạy → ghi frame cuối (R1), không gọi `onAnimationEnd`.
- `isAnimationActive={true}` vẫn ép chạy như Recharts; tài liệu phải khuyên dùng `'auto'`.

### 2.7 Test cần có

Clock giả chạy từng bước: t = 0, 0.5, 1 cho mỗi component; ngắt ở 0.3 rồi so frame liền kề; A → B → A giữa chừng (bắt R1); đổi độ dài data hai chiều; cha render lại không khởi động lại animation; unmount khi đang chạy; hydrate; reduced motion bật giữa chừng; `duration=0`; easing sai; 20 chart cùng lúc chỉ có một rAF. So `easing.ts` và `matchBy.ts` với bản gốc bằng dữ liệu sinh ngẫu nhiên. Test entrance của Line phải chạy trên **trình duyệt thật**, vì jsdom không có `getTotalLength`.

---

## 3. Dependency

| Gói trong Recharts | Dùng để làm gì | Port |
|---|---|---|
| `victory-vendor` ^38.1.1 | Đóng gói lại d3-scale, d3-shape | Bỏ, dùng trực tiếp `d3-scale` 4 và `d3-shape` 3 |
| `decimal.js-light` ^2.5.1 | Chỉ ở `getNiceTickValues.ts` và `arithmetic.ts` | **Giữ ở v1** để tick trùng khít |
| `es-toolkit` ^1.39.3 | 12 hàm: get, omit, range, isEqual, maxBy, minBy, sumBy, sortBy, uniqBy, last, throttle, once | Tự viết; `get` phải hiểu `'a.b[0]'` |
| `eventemitter3` ^5.0.1 | Chỉ `util/Events.ts`: đồng bộ tooltip và brush theo `syncId` | `Map<syncId, Set<listener>>` |
| `immer` ^11.1.8 | Chủ yếu chạy gián tiếp qua Redux Toolkit; các slice import `castDraft` | Bỏ, dùng `$state.raw` |
| `@reduxjs/toolkit`, `react-redux`, `reselect`, `use-sync-external-store` | Store và selector | Bỏ, dùng runes |
| `tiny-invariant` | Kiểm tra trong `BarUtils` | Hàm nhỏ |

**Kích thước đo được [đã chạy]** (esbuild 0.28.2, minify, kèm dependency con):

| Import | min | gzip |
|---|---|---|
| `import * as d3Scales` rồi tra theo tên | 56.3 KB | 20.0 KB |
| linear + band + point | 29.9 KB | 11.8 KB |
| thêm log, pow, sqrt | 32.1 KB | 12.6 KB |
| band + point | 5.0 KB | 2.0 KB |
| d3-shape: line, area, stack, các curve | 22.5 KB | 5.1 KB |
| d3-shape: 7 symbol | 19.0 KB | 4.1 KB |
| decimal.js-light | 13.8 KB | 6.0 KB |

Các dòng dùng chung một phần code, không cộng dồn.

- Recharts tra scale bằng chuỗi (`state/selectors/combiners/combineConfiguredScale.ts:14-26`) nên bundler giữ cả gói. Port dùng **registry tường minh**: có sẵn linear, band, point, log, pow, sqrt, symlog; scale khác (`time`, `utc`, `quantize`...) đăng ký bằng `registerScale()` hoặc truyền hàm scale. Lợi khoảng 7 KB gzip.
- Đánh đổi: `scale="time"` phải import thêm một dòng. Recharts âm thầm chuyển tên lạ thành `point` (`combineRealScaleType.ts:40`); port **báo lỗi rõ** ở dev để không ra chart sai.
- Các gói d3 cần dùng đều là ESM với `sideEffects: false`. `decimal.js-light` là gói kiểu cũ (`main` CJS, `module` ESM, không có `exports`): dùng import default và kiểm SSR trong Node.
- `@types/d3-scale`, `@types/d3-shape` phải là dependency thường nếu type lộ ra API công khai.
- Đặt `"sideEffects": ["**/*.css"]`; module không được chạy code khi import (registry mặc định khai báo trong chart, không bằng side effect).
- Thay `decimal.js-light` là việc sau v1, chỉ khi đã so khớp trên lượng lớn domain ngẫu nhiên.

---

## 4. Đo chữ

### 4.1 Recharts hiện tại (`util/DOMUtils.ts`)

Một `<span>` ẩn gắn vào `body`, đọc `getBoundingClientRect` cho từng chuỗi, LRU 2000 mục; SSR trả 0×0. Vấn đề:

1. Span nằm ở `body` **[đã chạy]** nên **không kế thừa font của container**. `getTicks` chỉ truyền fontSize và letterSpacing, không có fontFamily (`cartesian/getTicks.ts:168-175`).
2. **Style rò rỉ giữa các lần đo** (`DOMUtils.ts:61`): đo chữ đậm xong, lần đo sau không khai báo `fontWeight` vẫn dùng 700 **[đã chạy]**, rồi kết quả sai được cache.
3. Không xử lý web font: cả source không có `document.fonts`. Đo trước khi font tải xong thì giá trị sai nằm lại trong cache.
4. Kết quả 0×0 cũng được cache.
5. Ghi rồi đọc lần lượt từng chuỗi → mỗi chuỗi một lần tính layout.

### 4.2 Đề xuất

- **Nơi đo**: một phần tử ẩn trong wrapper của chart, kế thừa đúng CSS. `aria-hidden`, `position:absolute`, `visibility:hidden`. Mỗi lần đo đặt lại toàn bộ style.
- **Theo lô**: gom mọi chuỗi thiếu cache, ghi hết, đọc một lượt.
- **Cache**: `Map` LRU cấp module, key = chữ ký font (family, size, weight, style, letter-spacing, text-transform, stretch) + chuỗi. Không cache 0×0 của chuỗi khác rỗng (chart đang `display:none`).
- **Interface `TextMeasurer`** để thay được trong test và để sau này thử canvas `measureText`. Canvas không cần layout nhưng độ khớp với SVG text, nhất là letter-spacing trên Safari, là **[chưa xác nhận]**; không chọn cho v1.
- **Tránh đo khi không cần**: `interval` là số thì bỏ qua; giữ tối ưu kiểm vị trí trước khi đo (`util/TickUtils.ts:26-42`).
- **`width="auto"`**: tính bằng `$derived` từ phép đo; chỉ đọc DOM khi tick là snippet tùy biến, khi đó giới hạn 3 vòng rồi lấy giá trị lớn nhất.

### 4.3 SSR và hydrate

- Server ước lượng độ rộng theo nhóm ký tự (số, chữ hẹp, chữ rộng, CJK/emoji) × font-size, mặc định 16px, để `preserveEnd` vẫn lược bớt tick.
- Client **phải dùng cùng bộ ước lượng trong lần render hydrate**, nếu không số tick lệch và hydrate lỗi. Sau mount mới đo thật và cập nhật.
- Bảng ước lượng cần hiệu chỉnh; sai số chưa đo.

### 4.4 Font tải muộn

Khi `document.fonts.status !== 'loaded'`, chờ `document.fonts.ready` và nghe `loadingdone` → tăng `fontEpoch` (`$state.raw` cấp module) → xóa cache → `$derived` tính lại. Chỉ cập nhật layout nếu lệch > 1px, và cập nhật này **không** kích hoạt animation. Trình duyệt không có `document.fonts` thì bỏ qua.

---

## 5. Độ khó và thứ tự

Thang tương đối: S nhỏ, M vừa, L lớn, XL rất lớn. Không phải ước tính thời gian.

| Bước | Hạng mục | Độ khó | Điểm khó |
|---|---|---|---|
| 0 | Toán thuần: DataUtils, scale, nice ticks, stack, polar, band | L | Sai một chỗ là lệch mọi chart |
| 0 | `matchBy`, easing, dash array | S | So số với bản gốc |
| 1 | Surface, Layer, Rectangle, Sector, Curve, Symbols, Polygon, Trapezoid, Dot, Cross | M | Sector bo góc |
| 1 | Đo chữ + Text | L | SSR, font, cắt dòng |
| 2 | Ticker và engine animation | **XL** | R1–R9, hydrate |
| 3 | CartesianAxis, getTicks, XAxis, YAxis | **XL** | Vòng đo ↔ layout, các kiểu interval |
| 3 | CartesianGrid | S | Dùng chung tick với trục |
| 4 | Line | L | Dash trick, một điểm, clip dot |
| 4 | Bar, BarStack | **XL** | Stack, minPointSize, active layer |
| 4 | Area | L | Range, stack có null, baseline |
| 5 | Tooltip, Cursor, ActivePoints | L | Vị trí, giữ kích thước cũ |
| 5 | Legend | M | Vòng phản hồi layout |
| 6 | Label, LabelList | M | Vị trí, nền, ngăn z |
| 6 | Reference*, ErrorBar | M | `extendDomain` |
| 6 | Scatter, ZAxis | M | Nhiều node, reactive mode |
| 7 | Brush | L | Kéo, bàn phím, panorama |
| 8 | Polar axes, PolarGrid | M | Anchor chữ |
| 8 | Pie | L | Padding, minAngle, label |
| 8 | Radar, RadialBar | M | Gap, minAngle |
| 9 | Funnel | M | Kiểu dữ liệu giá trị |
| 9 | Sankey | L | Layout, chu trình |
| 9 | Treemap | L | Squarify, nest, breadcrumb HTML |
| 9 | Sunburst | M | Thừa kế màu |

**Vì sao thứ tự này.** Bước 0 test được không cần trình duyệt. Engine animation làm **trước** series đầu tiên, vì cách template render (trạng thái cuối + attribute do ticker sở hữu) quyết định cấu trúc mọi mark; thêm sau sẽ phải viết lại. Line là lát cắt dọc đầu tiên: trục, đo chữ, animation, SSR. Sankey và Sunburst không có animation nên có thể làm song song khi bước 1 xong.

**Cổng ra của mỗi component**
1. Hàm thuần khớp số với Recharts trên cùng input, gồm các edge case ở mục 1. Lấy fixture từ `test/cartesian`, `test/polar`, `test/shape`, `test/util`.
2. DOM khớp cấu trúc và class ở mục 1.
3. SSR ra hình cuối, hydrate không cảnh báo.
4. Test animation ở mục 2.7.
5. Không có NaN trong attribute với data rỗng, null, một điểm, toàn 0, âm, chuỗi số.

---

## 6. Khác biệt có chủ ý với Recharts

| Khác biệt | Ảnh hưởng người dùng |
|---|---|
| SSR ra chart thật | Recharts chỉ ra wrapper rỗng |
| Hydrate không chạy entrance | Chart hiện ngay, không có hiệu ứng vào |
| Animation không chạy lại khi chỉ đổi callback, style hoặc cha render lại | Hết animation thừa ở Pie và các chart tương tự |
| ErrorBar mặc định `'auto'` | Tôn trọng reduced motion |
| Scatter gọi `onAnimationStart/End` | Callback bắt đầu hoạt động |
| Đường `fitting` bỏ qua điểm null | Đường hồi quy khác Recharts khi data có null |
| Funnel nhận chuỗi số | Không mất hình thang |
| Easing sai → cảnh báo và dùng `ease` | Không còn line vô hình |
| Tên scale lạ báo lỗi ở dev | Trước đây âm thầm thành `point` |
| `scale="time"` cần đăng ký | Thêm một dòng import |
| Brush `aria-valuenow` là index | Trình đọc màn hình đọc đúng nghĩa |

## 7. Chưa xác nhận, cần kiểm sớm

1. Thứ tự effect trước paint trên Safari và Firefox; mới chạy trên Chrome.
2. Hiệu năng ticker với nhiều nghìn node, và so sánh trực tiếp với `Tween`.
3. Sai số của bảng ước lượng độ rộng chữ khi SSR, và mức dịch layout sau hydrate.
4. Hình học của Line, Area, Bar trên log scale: spec tìm được chủ yếu ở ErrorBar, ReferenceArea và ZAxis; cần tự tạo fixture từ Recharts.
5. Radar, RadialBar, Scatter có chạy lại animation khi cha render lại như Pie không: cùng mẫu code, chưa chạy riêng.
6. `getTicksOfAxis` so `realScaleType === 'scaleBand'` (`util/ChartUtils.ts:238`), trong khi giá trị hiện nay có dạng `'band'`, nên nhánh này có thể không bao giờ đúng **[suy luận]**. Port nguyên văn rồi so số.
