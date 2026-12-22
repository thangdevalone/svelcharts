# 02. Kiến trúc lõi và state

Phạm vi: thay Redux + reselect của Recharts 3.11.3 bằng runes của Svelte 5.63, giữ nguyên API lắp ghép `<LineChart {data}><XAxis/><Line/></LineChart>`.

Quy ước trong tài liệu:

- Đường dẫn `state/...`, `cartesian/...` tính từ `src/` của repo Recharts 3.11.3.
- **[ĐÃ THỬ]**: đã chạy bằng prototype nhỏ với `svelte@5.63.0`, `svelte/server` và jsdom, cả bản dev lẫn prod (trừ khi ghi khác). Danh sách ở mục 6.
- **[CHƯA THỬ]**: suy luận từ mã nguồn hoặc thiết kế, phải kiểm chứng trong giai đoạn đầu.
- Code là bản phác thảo để chốt hướng, chưa phải code biên dịch được nguyên trạng.

## 0. Quyết định chính

| # | Quyết định | Lý do ngắn |
|---|---|---|
| D1 | Một class `ChartState` cho mỗi chart. Input là `$state.raw`, mọi thứ còn lại là `$derived`. Không Redux, không reselect, không immer. | Đồ thị selector ánh xạ gần như 1-1 sang `$derived` |
| D2 | **Render hai pha.** Pha 1: children chỉ *đăng ký* (settings + snippet hiển thị). Pha 2: `LayerOutlet` ở gốc chart vẽ các snippet theo z-index. | Một cơ chế giải quyết cả SSR, hydration, thứ tự và z-index |
| D3 | Trên server chạy thêm một lượt **collect** bằng `render()` lồng nhau của `svelte/server`, rồi seed kết quả vào `ChartState` thật. | Layer âm (grid) đứng trước children trong DOM nhưng cần biết trục khai báo sau |
| D4 | Đăng ký ngay trong init của component, gỡ trong teardown của `$effect` (không dùng `onDestroy`). | `$effect` không chạy trên server, còn `onDestroy` thì có |
| D5 | Mỗi trục là một `AxisPipeline` thuộc sở hữu của chart (`$effect.root`), tạo lười theo `(loại, id)`. | Tránh `derived_inert`, lỗi làm dữ liệu đứng im |
| D6 | Settings là hàm getter, không phải object bị replace. | Đổi `stroke` không chạm vào domain hay scale |
| D7 | Phần tử active (dot, bar, cursor) là overlay riêng. | O(1) thay vì O(n) mỗi lần hover |
| D8 | Hàm thuần của Recharts giữ **nguyên tên, chữ ký và đường dẫn tương đối**. Runes chỉ bọc bên ngoài. | Test logic thuần của Recharts chạy lại được |
| D9 | Z-index dùng **layer registry**, không dùng portal, không chuyển node bằng attachment. | Phương án duy nhất trong ba phương án có SSR đúng, xem 3.10 |
| D10 | Thứ tự item theo **vị trí trong tài liệu**, kể cả khi `{#if}` bật tắt series ở giữa. | Stack, cột, tooltip, lớp vẽ đều phụ thuộc thứ tự, xem 3.2 |

## 1. Recharts 3 hoạt động thế nào

### 1.1 Store và slices

Mỗi chart tạo store riêng (`state/RechartsStoreProvider.tsx:28-43`). Chart nằm trong Brush (panorama) không tạo store mà dùng chung store của chart cha (`:37-39`). Root reducer có 18 slice (`state/store.ts:48-67`):

| Nhóm | Slice | Nội dung |
|---|---|---|
| Input từ chart | `chartData`, `layout`, `rootProps`, `options`, `polarOptions`, `eventSettings`, `zoomSettings` | data và chỉ số brush, kích thước, margin, barGap, syncId, throttle |
| Đăng ký từ children | `cartesianAxis`, `polarAxis`, `graphicalItems`, `errorBars`, `referenceElements`, `legend`, `brush`, `tooltip.tooltipItemPayloads` | settings của từng component con |
| Đo từ DOM | `legend.size`, `renderedTicks`, `cartesianAxis.*.width/height` khi `auto`, `layout.scale` | giá trị phản hồi ngược |
| Tương tác | `tooltip.{itemInteraction, axisInteraction, keyboardInteraction, syncInteraction}`, `zoom` | hover, click, bàn phím, sync, zoom |
| Hạ tầng | `zIndex` | phần tử `<g>` làm đích portal |

### 1.2 Cách component con đăng ký

- Component con dispatch trong effect. Item dùng `useLayoutEffect` cho add, replace, remove (`state/SetGraphicalItem.ts:18-47`). Trục làm tương tự (`cartesian/YAxis.tsx:234-273`). Legend payload ở `state/SetLegendPayload.ts:13-32`, tooltip payload ở `state/SetTooltipEntrySettings.tsx:20-40`.
- Data, layout, margin và size được đẩy vào store bằng `useEffect` (`context/chartDataContext.tsx:12-23`, `state/ReportMainChartProps.tsx:33-38`, `context/chartLayoutContext.tsx:237-241`).
- State luôn chậm hơn props một lần render, nên code phải đọc settings từ store thay vì từ props để tránh lệch (`state/selectors/lineSelectors.ts:47-65`, `cartesian/YAxis.tsx:288-294`).
- `autoBatchEnhancer` gom thông báo bằng `requestAnimationFrame` (`state/store.ts:69-75`, `:123`).
- Thứ tự item là thứ tự mount: `push` vào mảng (`state/graphicalItemsSlice.ts:101-106`). `<Line>` chèn vào giữa về sau sẽ nằm **cuối** mảng.

Hệ quả cho SSR: size ban đầu là 0 (`state/layoutSlice.ts:16-22`) và chỉ được cập nhật trong effect, còn `MainChartSurface` trả `null` khi size không dương (`container/RootSurface.tsx:39-41`). Theo mã nguồn, HTML server của Recharts 3 không có SVG. svelcharts đặt mục tiêu cao hơn: SVG đầy đủ ngay từ server.

### 1.3 Đồ thị phụ thuộc của selector

```mermaid
flowchart TD
  subgraph IN["Input và đăng ký"]
    data["chartData + brush index"]
    size["width, height, margin"]
    axes["axis settings"]
    items["graphicalItems"]
    ref["referenceElements, errorBars"]
    legend["legend size"]
    zoom["zoom viewport"]
  end
  data --> displayed["selectDisplayedData :452"]
  items --> displayed
  displayed --> applied["selectAllAppliedValues :522"]
  items --> stack["selectStackGroups :735"]
  data --> stack
  applied --> dom["selectAxisDomain :1321"]
  displayed --> numdom["selectNumericalDomain :1243"]
  stack --> numdom
  ref --> numdom
  numdom --> dom
  axes --> dom
  dom --> nice["selectNiceTicks :1403"]
  nice --> dom2["domain gồm nice ticks :1441"]
  size --> offset["selectChartOffsetInternal"]
  axes -->|"width, height của trục"| offset
  legend --> offset
  offset --> range["axis range :1600, :1631"]
  range --> range2["range sau zoom :1720"]
  zoom --> range2
  dom2 --> scale["selectAxisScale :1776"]
  range2 --> scale
  scale --> ticks["selectTicksOfAxis :2251"]
  scale --> points["selectLinePoints và tương tự"]
  data --> points
  items --> points
  scale --> tticks["selectTooltipAxisTicks"]
  pointer(("pointer")) --> active["selectActivePropsFromChartPointer"]
  tticks --> active
  offset --> active
  active --> inter["combineTooltipInteractionState"]
  key(("keyboard")) --> inter
  sync(("sync")) --> inter
  inter --> idx["selectActiveTooltipIndex"]
  idx --> label["selectActiveLabel"]
  idx --> payload["selectActiveTooltipPayload"]
  label --> payload
  payload --> TT["Tooltip, Cursor, ActivePoints"]
```

Số dòng trong sơ đồ thuộc `state/selectors/axisSelectors.ts`. Các mốc khác:

- Offset: `state/selectors/selectChartOffsetInternal.ts:72-126`. Offset chỉ phụ thuộc **kích thước đã khai báo hoặc đã đo** của trục, không phụ thuộc ticks, nên đồ thị thuần không có vòng.
- Trục tooltip: `state/selectors/tooltipSelectors.ts`, scale `:348`, ticks `:437`, index `:467`, payload `:613`.
- Từ con trỏ tới index: `state/selectors/selectActivePropsFromChartPointer.ts:14-29`, thuật toán ở `state/selectors/selectors.ts:200-294`.
- Điểm vẽ của Line: `state/selectors/lineSelectors.ts:67-123`, hàm thuần `computeLinePoints` ở `cartesian/Line.tsx:958-1003`.

Hai điểm cần giữ khi port:

1. Một số selector có `resultEqualityCheck` để chặn lan truyền khi kết quả bằng nhau về nội dung (`axisSelectors.ts:1261-1265`, `:355-359`). `$derived` chỉ so sánh `===`, nên cần helper `stable()` (mục 2.2).
2. `tooltipSelectors.ts:101-449` lặp lại gần như toàn bộ chuỗi domain, scale, ticks cho "trục tooltip". Ở svelcharts, tooltip dùng lại `AxisPipeline` của trục đó, chỉ `combineTicksOfTooltipAxis` (`:364-427`) là khác thật. Có một khác biệt nhỏ cần test: bản tooltip truyền thẳng `selectStackOffsetType` (`:286`), còn bản trục dùng `selectStackOffsetTypeOfAxis` (`axisSelectors.ts:1332`).

### 1.4 Middleware sự kiện

- **Chuột**: `RechartsWrapper` gắn handler lên `div` (`chart/RechartsWrapper.tsx:434-447`) và dispatch `mouseMoveAction`. Middleware lấy toạ độ tương đối ngay, rồi throttle theo `raf` hoặc ms mới tính index (`state/mouseEventsMiddleware.ts:88-165`). Rời chart thì huỷ frame đang chờ (`:73-86`). `mouseLeaveChart` chỉ tắt cờ `active`, giữ toạ độ cho animation (`state/tooltipSlice.ts:423-433`).
- **Touch**: loại `axis` dùng toạ độ, loại `item` dùng `document.elementFromPoint` và thuộc tính `data-*` (`state/touchEventsMiddleware.ts:81-122`). Tap có xử lý riêng để tooltip không biến mất (`chart/RechartsWrapper.tsx:263-283`).
- **Bàn phím**: mũi tên, Enter, focus, blur (`state/keyboardEventsMiddleware.ts:35-232`). Biến throttle nằm ở cấp module (`:31-33`), nên hai chart trên cùng trang có thể ghi đè sự kiện của nhau. svelcharts đặt chúng trong instance.
- **Event của người dùng**: một hàng đợi throttle cho mỗi loại event (`state/externalEventsMiddleware.ts:47-155`).
- Mặc định throttle bằng `raf` cho `mousemove`, `touchmove`, `pointermove`, `scroll`, `wheel` (`state/eventSettingsSlice.ts:7-10`).

Thứ tự ưu tiên tương tác: chuột, bàn phím, sync, `active` từ props, `defaultIndex` (`state/selectors/combiners/combineTooltipInteractionState.ts:26-76`).

### 1.5 Đồng bộ, Brush, z-index

- **Sync**: một `EventEmitter` toàn cục (`util/Events.ts:6`). Tooltip phát trong effect (`synchronisation/useChartSynchronisation.tsx:338-385`). Chart nhận quy đổi toạ độ theo `sourceViewBox` và snap về tick của mình (`:78-115`), hoặc khớp theo `value` hay hàm (`:122-205`). Chống lặp bằng `sourceViewBox != null`, không phải bằng `active` (`:298-347`).
- **Brush**: ghi `dataStartIndex` và `dataEndIndex` (`cartesian/Brush.tsx:1142`, `:1156`). Panorama là `cloneElement` chart con với `compact: true` (`:565-573`) trong `PanoramaContextProvider` (`:1058`). Panorama dùng toàn bộ data (`state/selectors/dataSelectors.ts:40-50`) và range của brush (`axisSelectors.ts:1619-1621`). Item của panorama nằm chung mảng `cartesianItems`, nên **cũng ảnh hưởng domain chính**. Phần xếp cột có lọc theo `isPanorama` (`state/selectors/barSelectors.ts:73`).
- **Z-index**: SVG không có `z-index`, nên Recharts tạo `<g>` cho từng mức rồi `createPortal` vào đó (`zIndex/ZIndexLayer.tsx:58-162`, `zIndex/ZIndexPortal.tsx:22-44`). Lần render đầu chưa có đích nên trả `null` (`ZIndexLayer.tsx:156-159`).

## 2. Thiết kế đích trên Svelte 5

### 2.1 Mô hình hai pha

```mermaid
flowchart LR
  A["Chart init: tạo ChartState"] --> B{"Server?"}
  B -->|có| C["collect: render lồng Probe, seed registry"]
  B -->|không| D["Outlet layer âm"]
  C --> D
  D --> E["Pha 1: children init, đăng ký"]
  E --> F["Pha 2: Outlet layer dương"]
  F --> G["Tooltip, Legend: HTML sau svg"]
  G --> H["onMount: đo DOM, live = true"]
```

`Line`, `XAxis`, `Tooltip`... không vẽ tại chỗ. Chúng đăng ký **snippet**. Khi outlet dương chạy, mọi con đã đăng ký xong nên scale chỉ tính một lần. Phần tử SVG thô của người dùng (`<defs>`, `<text>`) vẫn vẽ tại chỗ, tương đương z-index 0.

**[ĐÃ THỬ]** Với Grid, 3 Line, XAxis, YAxis, Tooltip, Legend: trên server và khi hydrate, mỗi scale, domain, offset, points, ticks được tính đúng **1 lần**.

### 2.2 Helper nền

```ts
// src/lib/state/reactivity.svelte.ts
import { BROWSER } from 'esm-env';
import { untrack } from 'svelte';

/** $derived tạo trong fn thuộc về chart, không thuộc effect đang chạy lúc đó. */
export function own<T>(fn: () => T): [T, () => void] {
  // Trên server, compiler thay $effect.root bằng noop và KHÔNG gọi callback.
  if (!BROWSER) return [untrack(fn), () => {}];
  let value!: T;
  const stop = $effect.root(() => { value = untrack(fn); });
  return [value, stop];
}

/** Thay cho resultEqualityCheck của reselect: giữ tham chiếu cũ khi nội dung bằng nhau. */
export function stable<T>(eq: (a: T, b: T) => boolean, fn: () => T): () => T {
  let prev: T | undefined;
  return () => {
    const next = fn();
    if (prev !== undefined && next !== undefined && eq(prev, next)) return prev;
    return (prev = next);
  };
}
```

### 2.3 `ChartState`

```ts
// src/lib/state/ChartState.svelte.ts
import { createContext, getAllContexts, untrack } from 'svelte';

export const [getChartOrThrow, setChart] = createContext<ChartState>();
/** Ngoài chart trả undefined, giống useAppSelector của Recharts (state/hooks.ts:34-49). */
export function getChart(): ChartState | undefined {
  try { return getChartOrThrow(); } catch { return undefined; }
}

export type ViewReg = {
  id: string; owner: string; z: () => number;
  slot?: 'legend' | 'tooltip';
  snippet: Snippet; contexts: Map<unknown, unknown>;
};

export class ItemReg<S extends GraphicalItemSettings = GraphicalItemSettings> {
  constructor(readonly id: string, private read: ItemReader<S>) {}
  // Chỉ chứa trường ảnh hưởng hình học: dataKey, axisId, stackId, hide, data, barSize...
  settings = $derived.by(() => this.read.settings());
  legend = $derived.by(() => this.read.legend());
  tooltip = $derived.by(() => this.read.tooltip());
}

export class ChartState {
  // ---- registry (pha 1) ----
  axes = $state.raw<readonly AxisReg[]>([]);
  items = $state.raw<readonly ItemReg[]>([]);
  views = $state.raw<readonly ViewReg[]>([]);
  references = $state.raw<readonly RefReg[]>([]);
  errorBars = $state.raw<readonly ErrorBarReg[]>([]);
  domOrder = $state.raw<ReadonlyMap<string, number> | null>(null);

  // ---- đo từ DOM; null nghĩa là dùng giá trị ước lượng ----
  legendMeasured = $state.raw<Size | null>(null);
  axisMeasured = $state.raw<ReadonlyMap<string, number>>(new Map());
  live = $state.raw(false);

  readonly interaction = new Interaction();
  readonly tooltip: TooltipState;
  readonly brush: BrushState;
  readonly isPanorama: boolean;

  #read: () => ResolvedChartProps;
  #pipes = new Map<string, AxisPipeline>(); // Map thường: chỉ là cache, không phải state
  #stops: Array<() => void> = [];
  #counters: Record<string, number> = {};
  #seed: Registration[] | null = null;
  #cursor = 0;

  constructor(readonly uid: string, read: () => ResolvedChartProps, readonly parent?: ChartState) {
    this.#read = read;
    this.isPanorama = parent !== undefined;
    this.brush = new BrushState(this);
    this.tooltip = new TooltipState(this);
  }

  get props() { return this.#read(); }

  data = $derived(this.props.data ?? EMPTY);

  /** Cùng hình dạng ChartDataState của Recharts, để truyền thẳng vào combiner. */
  chartData = $derived.by((): ChartDataState => ({
    chartData: this.data, computedData: this.props.computedData,
    dataStartIndex: this.isPanorama ? 0 : this.brush.start,
    dataEndIndex: this.isPanorama ? this.data.length - 1 : this.brush.end,
  }));

  /** Khoá có typeof vì Recharts phân biệt 0 và '0' (axisSelectors.ts:309). */
  axisSettings = $derived.by(() => {
    const map = new Map<string, AxisSettings>();
    for (const a of this.axes) map.set(axisKey(a.kind, a.settings.id), a.settings); // khai báo sau thắng
    return map;
  });

  /** Thân hàm tách từ selector vô danh ở selectChartOffsetInternal.ts:85-125. */
  offset = $derived.by(stable(shallowEqual, () => combineChartOffsetInternal(
    this.props.width, this.props.height, this.props.margin, this.brush.height,
    this.axesOffset('left'), this.axesOffset('right'), this.axesOffset('top'), this.axesOffset('bottom'),
    this.legendSettings, this.legendMeasured ?? this.legendEstimate)));

  legendPayload = $derived.by(() => sortLegend(this.items.flatMap((i) => i.legend), this.legendSettings));

  layers = $derived.by(() => groupByZ(this.views, this.domOrder)); // [{ z, views }] tăng dần theo z

  axis(kind: AxisKind, id: AxisId): AxisPipeline {
    const key = axisKey(kind, id);
    let pipe = this.#pipes.get(key);
    if (!pipe) {
      const [created, stop] = own(() => new AxisPipeline(this, kind, id));
      this.#pipes.set(key, (pipe = created));
      this.#stops.push(stop);
    }
    return pipe;
  }

  // ---- đăng ký ----
  #claim<T extends Registration>(make: () => T): T {
    const seeded = this.#seed?.[this.#cursor++]; // bản thật kiểm tra seeded.kind khớp
    return (seeded as T | undefined) ?? make();
  }
  #nextId(kind: string) {
    return `${this.uid}-${kind}-${(this.#counters[kind] = (this.#counters[kind] ?? 0) + 1)}`;
  }
  addItem(kind: string, userId: string | undefined, read: ItemReader): ItemReg {
    return this.#claim(() => {
      const reg = new ItemReg(userId ?? this.#nextId(kind), read);
      untrack(() => { this.items = [...this.items, reg]; });
      return reg;
    });
  }
  // addAxis, addView, addReference, addErrorBar, remove*, fork, seed: cùng khuôn mẫu

  destroy() { for (const stop of this.#stops) stop(); }
}
```

`AxisPipeline` thay các selector theo trục. Mỗi `$derived` chỉ gọi hàm thuần giữ nguyên chữ ký:

```ts
// src/lib/state/AxisPipeline.svelte.ts
export class AxisPipeline {
  constructor(private c: ChartState, readonly kind: AxisKind, readonly id: AxisId) {}

  /** Không khai báo trục thì dùng trục ngầm định, và trục đó không chiếm offset. */
  settings = $derived.by(() =>
    this.c.axisSettings.get(axisKey(this.kind, this.id)) ?? implicitAxis(this.kind, this.id));
  items = $derived.by(stable(sameArray, () => combineGraphicalItemsSettings(
    this.c.itemsForDomain, this.settings, itemAxisPredicate(this.kind, this.id))));
  displayedData = $derived.by(() => combineDisplayedData(combineGraphicalItemsData(this.items), this.c.chartData));
  stackGroups = $derived.by(() => combineStackGroups(/* ... */));
  numericalDomain = $derived.by(stable(numberDomainEqualityCheck, () => combineNumericalDomain(/* ... */)));
  domain = $derived.by(() => combineAxisDomain(/* ... */));
  realScaleType = $derived(combineRealScaleType(this.settings, this.c.hasBar, this.c.props.chartName));
  niceTicks = $derived.by(() => combineNiceTicks(this.domain, this.settings, this.realScaleType));
  finalDomain = $derived.by(stable(domainEqual, () =>
    combineAxisDomainWithNiceTicks(this.settings, this.domain, this.niceTicks, this.kind)));
  range = $derived.by(stable(pairEqual, () => axisRangeOf(this.c, this.kind, this.settings))); // gồm reverse, zoom
  scale = $derived.by(() => rechartsScaleFactory(combineConfiguredScale(
    this.settings, this.realScaleType, combineCheckedDomain(this.realScaleType, this.finalDomain), this.range)));
  ticks = $derived.by(() => combineAxisTicks(/* ... */));
  graphicalTicks = $derived.by(() => combineGraphicalItemTicks(/* ... */));
}
```

`$derived` tính lười, nên trục không ai đọc sẽ không tốn gì.

### 2.4 Hàm đăng ký

```ts
// src/lib/state/register.svelte.ts   (gọi trong init của component)
export function useItem(kind: string, userId: string | undefined, read: ItemReader): ItemReg {
  const chart = getChartOrThrow();
  const reg = chart.addItem(kind, userId, read); // chạy cả trên server
  $effect(() => () => chart.removeItem(reg));    // chỉ chạy trên client
  return reg;
}

export function useView(owner: string, z: () => number, snippet: Snippet, slot?: ViewReg['slot']) {
  const chart = getChartOrThrow();
  const contexts = getAllContexts();
  if (isInsideOutlet()) { // context do Bridge đặt: đang ở pha 2, xem 3.3
    $effect(() => {
      const v = chart.addView(owner, z, snippet, slot, contexts);
      return () => chart.removeView(v);
    });
    return;
  }
  const v = chart.addView(owner, z, snippet, slot, contexts);
  $effect(() => () => chart.removeView(v));
}
```

Đăng ký trục cũng theo mẫu `useItem`:

```svelte
<!-- XAxis.svelte (rút gọn) -->
<svelte:options namespace="svg" />
<script lang="ts">
  let { xAxisId = 0, hide = false, zIndex = DefaultZIndexes.axis, ...rest }: XAxisProps = $props();
  const chart = getChartOrThrow();
  const reg = useAxis('xAxis', () => toXAxisSettings({ xAxisId, hide, ...rest }, chart.props.layout));
  useView(reg.id, () => zIndex, view);
  const pipe = $derived(chart.axis('xAxis', xAxisId));
</script>
{#snippet view()}
  {#if !hide}<CartesianAxis axisType="xAxis" ticks={pipe.ticks} position={pipe.position} {...rest} />{/if}
{/snippet}
```

### 2.5 Gốc chart và outlet

```svelte
<!-- src/lib/chart/CartesianChart.svelte (rút gọn) -->
<script lang="ts">
  import { collect } from '#collect'; // bản server, hoặc bản browser rỗng, xem 3.1
  let { children, ...rest }: Props = $props();
  const uid = $props.id();
  const chart = new ChartState(uid, () => resolveChartProps(rest));
  setChart(chart);
  collect(chart, children);

  let layer0: SVGGElement;
  let wrapper: HTMLDivElement;
  const events = createChartEvents(chart, () => wrapper); // thay các middleware
  onMount(() => {
    chart.live = true;
    const stopOrder = watchDomOrder(chart, layer0); // MutationObserver, xem 3.2
    return () => { stopOrder(); events.destroy(); chart.destroy(); };
  });
  const htmlViews = $derived(chart.views.filter((v) => v.slot));
</script>

<div bind:this={wrapper} class={['recharts-wrapper', rest.class]} {...events.handlers}>
  <svg id="{uid}-surface" class="recharts-surface" role="application" tabindex="0">
    <LayerOutlet {chart} side="below" />
    <g bind:this={layer0}>{@render children?.()}</g>
    <LayerOutlet {chart} side="above" />
  </svg>
  {#each htmlViews as view (view.id)}<Bridge {view} />{/each}
</div>
```

```svelte
<!-- LayerOutlet.svelte -->
{#each layers as layer (layer.z)}
  <g class="recharts-zIndex-layer_{layer.z}">
    {#each layer.views as view (view.id)}<Bridge {view} />{/each}
  </g>
{/each}
```

```svelte
<!-- Bridge.svelte: trả lại context của nơi khai báo cho snippet vẽ ở nơi khác -->
<script lang="ts">
  let { view } = $props();
  for (const [key, value] of view.contexts) setContext(key, value);
  markInsideOutlet();
</script>
{@render view.snippet()}
```

`Bridge` là bắt buộc. Snippet vẽ ở outlet sẽ thấy context của outlet, nên provider của người dùng đặt giữa chart và `<Line>` sẽ mất nếu không có nó. **[ĐÃ THỬ]** Có `Bridge`: context đúng trên server và client.

### 2.6 `Line`

```svelte
<!-- src/lib/cartesian/Line.svelte (rút gọn) -->
<svelte:options namespace="svg" />
<script lang="ts">
  let { dataKey, data, xAxisId = 0, yAxisId = 0, hide = false, stroke = '#3182bd',
        activeDot = true, zIndex = DefaultZIndexes.line, id, name, children, ...rest }: LineProps = $props();
  const chart = getChartOrThrow();

  const item = useItem('line', id, {
    settings: () => ({ type: 'line', dataKey, data, xAxisId, yAxisId, zAxisId: 0, hide }),
    legend: () => legendPayloadOfLine({ dataKey, name, stroke, hide }),
    tooltip: () => tooltipEntryOfLine({ dataKey, name, stroke, hide, data }),
  });
  useView(item.id, () => zIndex, curve);
  useView(item.id, () => DefaultZIndexes.activeDot, active);

  const x = $derived(chart.axis('xAxis', xAxisId));
  const y = $derived(chart.axis('yAxis', yAxisId));
  const points = $derived.by(() => {
    if (!x.scale || !y.scale) return [];
    return computeLinePoints({ // nguyên chữ ký của cartesian/Line.tsx:958
      layout: chart.props.layout, xAxis: x.withScale, yAxis: y.withScale,
      xAxisTicks: x.graphicalTicks, yAxisTicks: y.graphicalTicks,
      bandSize: chart.bandSizeOf(x, y), dataKey,
      displayedData: data?.length ? data : chart.displayedData,
    });
  });
  const activePoint = $derived(findActivePoint(points, chart.tooltip.activeDataPoints));
  setItemContext({ item, get points() { return points; } }); // cho LabelList, ErrorBar
</script>

<g data-rc={item.id}>{@render children?.()}</g>

{#snippet curve()}
  {#if !hide}
    <g class="recharts-layer recharts-line">
      <Curve {...rest} {points} {stroke} layout={chart.props.layout} />
    </g>
  {/if}
{/snippet}

{#snippet active()}
  {#if activeDot && activePoint}<ActiveDot point={activePoint} {activeDot} color={stroke} />{/if}
{/snippet}
```

`children` chạy ở pha 1, vì `<ErrorBar>` phải đăng ký trước khi tính domain.

### 2.7 `Tooltip`

```svelte
<!-- src/lib/component/Tooltip.svelte (rút gọn) -->
<script lang="ts">
  let { shared, trigger = 'hover', active, defaultIndex, axisId = 0,
        content, cursor = true, portal, ...rest }: TooltipProps = $props();
  const chart = getChartOrThrow();
  useTooltipSettings(() => ({ shared, trigger, active, axisId, defaultIndex: toIndex(defaultIndex) }));
  useView('tooltip', () => 0, box, 'tooltip');
  useView('cursor', () => cursorZIndex(chart), cursorView); // suy ra từ loại chart và layout
  const t = chart.tooltip;
  const isActive = $derived(active ?? t.isActive);
  const payload = $derived(isActive ? preparePayload(t.payload, rest) : EMPTY);
</script>

{#snippet box()}
  <TooltipBoundingBox {isActive} coordinate={t.coordinate} viewBox={chart.viewBox} {portal} {...rest}>
    {#if content}{@render content({ active: isActive, payload, label: t.label, coordinate: t.coordinate })}
    {:else}<DefaultTooltipContent {payload} label={t.label} {...rest} />{/if}
  </TooltipBoundingBox>
{/snippet}

{#snippet cursorView()}
  {#if isActive && cursor}<Cursor {cursor} coordinate={t.coordinate} {payload} />{/if}
{/snippet}
```

Tooltip là slot HTML nằm ngay trong wrapper, đúng vị trí DOM mà Recharts portal tới, nên mặc định không cần portal. Riêng prop `portal` (đích do người dùng chọn) chuyển phần tử bằng attachment và chỉ hoạt động trên client **[CHƯA THỬ]**.

## 3. Các vấn đề khó và lời giải

### 3.1 SSR và hydration

**Vấn đề a: `$derived` trên server chỉ tính một lần.** Trong lúc render, server bọc mỗi `$derived` bằng `once()` và không vô hiệu hoá nó (`svelte/src/internal/server/index.js:500-504`). Nếu component đọc `chart.offset` trước khi `<YAxis>` phía sau đăng ký, giá trị sai bị đóng băng. **[ĐÃ THỬ]** Ba anh em tự đăng ký rồi vẽ tại chỗ cho ra `1 1 1` trên server và `3 3 3` trên client. Vì vậy thiết kế "mỗi component vẽ tại chỗ" không dùng được cho SSR.

**Vấn đề b: layer âm nằm trước children trong DOM** nhưng cần thông tin từ children (grid mặc định ở -100, `zIndex/DefaultZIndexes.tsx:11`).

**Lời giải: lượt collect trên server.**

```ts
// collect.server.ts
import { render } from 'svelte/server';
export function collect(chart: ChartState, children?: Snippet) {
  const probe = chart.fork(); // instance MỚI, vì derived đã đọc sẽ bị đóng băng
  try {
    render(Probe, { props: { chart: probe, children }, context: new Map(getAllContexts()) }).body;
    chart.seed(probe);        // lượt thật nhận lại registration theo đúng thứ tự
  } catch {
    chart.degraded = true;    // xem giới hạn bên dưới
  }
}
// collect.browser.ts
export function collect() {}
```

`package.json` chọn bản theo điều kiện, nên code server không vào bundle client:

```json
"imports": {
  "#collect": {
    "worker": "./dist/state/collect.server.js",
    "browser": "./dist/state/collect.browser.js",
    "default": { "default": "./dist/state/collect.server.js" }
  }
}
```

Chỉ dùng API công khai: `render`, `getAllContexts`, `setContext`, `$props.id`. Lượt collect không vẽ view nên rẻ.

**[ĐÃ THỬ]**

- HTML server có đủ grid (5 dòng), ticks, 3 path, legend, đúng thứ tự `-100, children, 400, 500, 1200`.
- HTML sau hydrate **giống hệt** HTML server (sau khi bỏ comment), không có cảnh báo. 38/45 node được giữ nguyên.
- 7 node bị tạo lại đều thuộc layer âm (grid), vì trên client outlet âm chạy trước children. Svelte tự sửa trong cùng một lần flush đồng bộ. Chấp nhận chi phí này.
- SSR trung bình khoảng 0,03 ms (7 điểm) và 0,5 ms (1000 điểm) với prototype, riêng pha 1 khoảng 0,01 ms. Con số bản thật sẽ lớn hơn.
- `#collect` phân giải đúng bằng esbuild, bundle client không chứa code server. Giai đoạn 0 đã xác nhận với Vite, Vitest và SvelteKit 3. `default` phải lồng một cấp, nếu không `svelte-package` thay import này bằng bản server cho mọi phía.

**Hệ quả phải ghi vào tài liệu người dùng:** script của children chạy hai lần trên server, nên không được có side effect.

**Giới hạn:** children chứa `await` ở cấp component (`experimental.async`) làm lượt collect ném `await_invalid`. **[ĐÃ THỬ]** (prod) Khi đó chế độ `degraded` bỏ trống outlet âm trên server, line vẫn có. Grid xuất hiện sau hydrate. Mục đăng ký bên trong component async sẽ thiếu trong HTML server.

**Đo chữ và hydration.** Server không đo được chữ. Recharts trả size 0 và bỏ qua thuật toán va chạm tick khi SSR (`util/DOMUtils.ts:72`, `cartesian/getTicks.ts:160`). Nếu client đo thật ngay khi hydrate thì số tick có thể lệch. Quy tắc:

1. Khi `chart.live === false`, đo bằng bảng độ rộng ký tự (thuần, cùng kết quả ở hai phía). Khi `live === true`, đo bằng DOM.
2. `live` chỉ bật trong `onMount`, sau khi hydrate xong. Mọi giá trị đo chỉ được ghi trong effect.
3. Khi mount thuần client có thể đo ngay. Phát hiện hydrate bằng API công khai: `document.getElementById(uid + '-surface') !== null` trong init, vì `$props.id()` trả lại đúng id của server. **[ĐÃ THỬ]** đúng với nhiều chart, cả mount lẫn hydrate. Nên dùng cách này thay cho việc đọc tiền tố `s`/`c` của id trong `03-rendering-animation.md`, vì tiền tố là chi tiết nội bộ của Svelte.

**[ĐÃ THỬ]** Legend và trục Y `auto` dùng ước lượng lúc hydrate rồi mới đo: HTML vẫn khớp server tại thời điểm đo đầu tiên. **[CHƯA THỬ]** Bảng độ rộng ký tự và cờ `live` cho va chạm tick.

**Animation**: khi SSR và khi hydrate, tiến độ bắt đầu ở 1 (hình cuối). Animation vào chỉ chạy khi mount thuần client **[CHƯA THỬ]**.

**Kích thước**: `ResponsiveContainer` trên server cần `initialDimension`. Không có thì không vẽ SVG, giống Recharts.

### 3.2 Thứ tự khi `{#if}` hoặc `{#each}` chèn vào giữa

Ở lần mount đầu, thứ tự init trùng thứ tự tài liệu. Về sau, component chèn giữa luôn đăng ký ở cuối. Thứ tự quyết định thứ tự stack, vị trí cột, payload tooltip và lớp vẽ, nên phải đúng.

**Quyết định:** mỗi item để lại một `<g data-rc={id}>` rỗng tại chỗ trong layer 0. Một `MutationObserver` (`childList`, `subtree`) trên layer 0 đọc lại thứ tự và chỉ ghi `items` cùng `domOrder` khi thứ tự thật sự đổi. Callback là microtask, chạy trước khi trình duyệt vẽ. Nó cũng bắt được trường hợp `{#each}` có khoá **đổi chỗ** node mà không mount lại, điều mà lifecycle của component không báo.

**[ĐÃ THỬ]** Kết quả giống nhau ở dev và prod, không có cảnh báo:

| Thao tác | Thứ tự item, layer vẽ (và legend ở dòng `{#if}`) |
|---|---|
| `{#if}` ở giữa: bật, tắt, bật lại; sau `mount` và sau `hydrate` | `uv,pv` → `uv,amt,pv` → `uv,pv` → `uv,amt,pv` |
| `{#each}` thêm `a` rồi thêm `b` trước `a` | `uv,a,pv` → `uv,b,a,pv` |
| `{#each}` có khoá đổi chỗ | `uv,a,b,pv` |
| Xoá item đầu | `a,b,pv` |

Đây là điểm **khác Recharts có chủ ý**: Recharts đẩy item mới xuống cuối. Kết quả ở lần mount đầu giống nhau. Ghi vào hướng dẫn chuyển đổi.

Mỗi lần chèn giữa tốn thêm một lượt tính, vì item đăng ký trước rồi mới được sắp lại. Layer 0 không thay đổi khi hover, nên observer không chạy trong lúc di chuột.

### 3.3 `state_unsafe_mutation`

Svelte cấm ghi state trong `$derived` và biểu thức template (`svelte/src/internal/client/reactivity/sources.js:153-166`).

| Nơi gọi `register()` | Kết quả **[ĐÃ THỬ]** |
|---|---|
| Script init, kể cả trong `{#if}`, `{#each}`, `{#key}`, `<svelte:boundary>` | Được |
| Trong `$derived` | Ném `state_unsafe_mutation` |
| Trong biểu thức template `{fn()}` | Ném `state_unsafe_mutation` |
| Trong init khi **outlet đang vẽ** (pha 2, ví dụ `ZIndexLayer` trong snippet `shape`) | **Không ném lỗi nhưng mất cập nhật**, layer mới không hiện |
| Như trên nhưng đăng ký trong `$effect` | Đúng |

Dòng thứ tư là bẫy im lặng nguy hiểm nhất, nên có các quy tắc:

- `Bridge` đặt cờ context "đang ở pha 2". `useView` thấy cờ thì đăng ký trong `$effect` (mục 2.4).
- Component có sẵn phải đăng ký **mọi** view ở pha 1, bên trong view mới dùng `{#if}`. Active dot là view luôn tồn tại, không phải view tạo khi hover.
- Không bọc `children` trong khối đọc registry.
- Trên server, layer tạo ở pha 2 không xuất hiện **[ĐÃ THỬ]**. Ghi rõ trong tài liệu.

### 3.4 `effect_update_depth_exceeded` và đo ngược

Hai vòng phản hồi chính là kích thước Legend và kích thước trục `auto`. Cả hai đi qua `offset`.

1. `$effect` chỉ dùng để đo DOM và gọi ra ngoài. Mọi phép tính là `$derived`.
2. Chỉ ghi khi lệch quá 1px, theo Recharts (`component/Legend.tsx:336-337`, `util/useElementSize.ts:143-145`).
3. Chống dao động A → B → A bằng lịch sử 3 giá trị, port từ reducer `updateYAxisWidth` và `updateXAxisHeight` trong `state/cartesianAxisSlice.ts`. Recharts chỉ chặn khi lệch không quá 1px. svelcharts thêm trần số lần đo cho mỗi thay đổi data hoặc size; hết trần thì giữ **giá trị lớn hơn** để không cắt chữ.
4. `ResizeObserver` ghi qua một hàm chung có ngưỡng, không ghi thẳng vào state.

**[ĐÃ THỬ]** Dao động không chặn: ném `effect_update_depth_exceeded` sau 1001 lần. Có chặn: hội tụ sau 4 lần. Legend cao động cùng trục Y `auto`: mỗi effect đo chạy 2 lần, offset tính 3 lần, hội tụ trong một lần flush. Phép đo được giả lập vì jsdom không có layout, nên phải chạy lại trên trình duyệt thật. Trần số lần đo **[CHƯA THỬ]**.

### 3.5 Trục `width="auto"`

- Ước lượng ban đầu: độ rộng chữ lớn nhất theo bảng ký tự, cộng `tickSize + tickMargin` và nhãn, cùng công thức với `util/YAxisUtils.tsx:13-51`.
- Sau mount: effect đọc `pipe.ticks`, gọi `getCalculatedYAxisWidth` trên các `<text>` thật, ghi vào `chart.axisMeasured`.
- Bỏ qua khi `label` là snippet hoặc hàm, như `cartesian/YAxis.tsx:311-322`.
- Font tải xong làm chữ đổi cỡ: đo lại một lần sau `document.fonts.ready` **[CHƯA THỬ]**.

### 3.6 Legend

- Payload là `$derived` từ `items`, không có slice riêng. Item `hide` vẫn hiện trong legend.
- Kích thước trên server là ước lượng: icon, chữ, khoảng cách, xuống dòng theo chiều rộng khả dụng. Người dùng có thể đặt `height` để layout không nhảy.
- Có `portal` thì không báo kích thước (`component/Legend.tsx:327-328`).

### 3.7 ID

- Chỉ gốc chart gọi `$props.id()`. ID con là `${uid}-${loại}-${n}` theo bộ đếm trong `ChartState`, nên lượt collect, lượt thật và client cho cùng id.
- `clipPath`, gradient, marker đều lấy tiền tố `uid`. Recharts sinh id clipPath bằng bộ đếm toàn cục (`container/ClipPathProvider.tsx:19`), không phù hợp với SSR.
- **[ĐÃ THỬ]** Hai chart cùng trang, mỗi chart có panorama: không trùng id, hydrate khớp.
- Nhiều app Svelte trên một trang: dùng `idPrefix` của `render()`.

### 3.8 Nhiều trục, stack, thanh lỗi

- `AxisPipeline` theo `(loại, typeof id, id)`. Khai báo trùng id thì cái sau thắng.
- Vị trí nhiều trục cùng phía: sắp theo id rồi cộng dồn, port từ `selectAllXAxesOffsetSteps` và `selectAllYAxesOffsetSteps` (`axisSelectors.ts:1907-1957`).
- Stack: `combineStackGroups` (`:691-728`) nhận item theo thứ tự `chart.items`, nên mục 3.2 là điều kiện để stack đúng. Domain của stack chỉ tính vào trục số (`:1177-1185`).
- `stackOffset="expand"` cho domain `[0, 1]` (`:1298-1300`). Item ẩn vẫn được tính khi xét loại stack (`:1304-1310`).
- `ErrorBar` và `Reference*` có `ifOverflow="extendDomain"` tham gia domain, nên phải đăng ký ở pha 1.

### 3.9 Panorama trong Brush

Chart con trong `<Brush>` thấy đã có chart cha trong context và tạo `ChartState` con với `parent`:

- Data là toàn bộ data của cha, range lấy từ kích thước brush, trục đọc settings của cha, không zoom.
- Children đăng ký vào scope con ở pha 1. Chart con đăng ký **một** view (bề mặt `<svg>` nhỏ) vào chart cha, bên trong có outlet riêng.
- `itemsForDomain` của cả hai phía là hợp của item cha và item panorama, để khớp Recharts (mục 1.5). Phần xếp cột chỉ dùng item của scope mình.

**[ĐÃ THỬ]** Scope lồng nhau, SSR, hydrate và id. **[CHƯA THỬ]** Hợp item cho domain, trục đọc từ cha.

Chỉ số brush dùng `$derived` ghi đè được, thay cho reducer `setChartData` và effect áp lại props:

```ts
end = $derived.by(() => { const n = this.c.data.length; return this.propEnd ?? Math.max(0, n - 1); });
// kéo tay: this.end = i;  khi data hoặc prop đổi, giá trị tự tính lại
```

**[ĐÃ THỬ]** Kéo tay giữ được giá trị; đổi data thì `end` về cuối và `start` bị kẹp vào biên, đúng hành vi `state/chartDataSlice.ts:79-93`. Phiên bản thật phải kẹp cả `propEnd` vào biên.

### 3.10 Z-index: quyết định dùng layer registry

| Phương án | SSR | Hydrate | Nhược điểm |
|---|---|---|---|
| Portal bằng `mount()` vào `<g>` đích | Không, `mount` không dùng được trên server | Tạo mới phía client | Cây component tách rời, context và dọn dẹp phải làm tay |
| Attachment hoặc action chuyển node | Attachment không chạy trên server, HTML sai lớp | Node bị dời sau khi vẽ | Svelte vẫn giữ tham chiếu vị trí cũ, dễ lỗi khi `{#each}` sắp lại |
| **Layer registry + outlet (chọn)** | **Đúng thứ tự lớp** | **Khớp** | Cần `Bridge` cho context; layer âm tạo lại lúc hydrate |

Hai dòng đầu đánh giá theo ngữ nghĩa Svelte, không thử nghiệm riêng. Dòng cuối **[ĐÃ THỬ]** (mục 2.5, 3.1, 3.2, 3.3).

Chi tiết:

- Không có khung hình rỗng đầu tiên, không cần đếm consumer như `state/zIndexSlice.ts`.
- `zIndex` là getter nên đổi được khi chạy. **[ĐÃ THỬ]** chuyển layer từ 700 sang 450.
- Trong một layer, thứ tự theo `domOrder`.
- `ZIndexLayer` có `zIndex` là `undefined` hoặc 0, hoặc nằm ngoài chart, thì render tại chỗ, như Recharts. `LayerOutlet` chỉ nhận z khác 0 **[CHƯA THỬ]**.
- Đổi `zIndex` khiến view bị mount lại ở layer mới, nên trạng thái animation phải nằm trong script của `Line`, không nằm trong snippet.
- Không tạo sẵn `<g>` rỗng cho mọi mức mặc định như Recharts. Test so sánh DOM cần chuẩn hoá điểm này.

### 3.11 Dọn dẹp và quyền sở hữu `$derived`

`$derived` thuộc effect đang chạy khi nó được tạo. Effect đó bị huỷ thì `$derived` trả giá trị cũ mãi, chỉ kèm cảnh báo `derived_inert`. Đây là rủi ro lớn vì `AxisPipeline` được tạo lười.

**[ĐÃ THỬ]** (dev cho trường hợp lỗi) Xoá `<Line>` đầu tiên rồi đổi data. Không có `own()`: domain trục Y đứng im. Có `own()`: cập nhật đúng thành 230, không cảnh báo.

- Không dùng `onDestroy` để gỡ đăng ký, vì nó chạy trên server ở cuối lượt collect và sẽ xoá registry.
- Mọi `rAF`, `setTimeout`, listener trên `document`, `ResizeObserver` có hàm dừng gọi trong cleanup của `onMount`.
- **[ĐÃ THỬ]** 150 lần mount rồi unmount: chỉ còn 1 `ChartState` chưa được GC trong jsdom (prod).
- **[CHƯA THỬ]** `{#if}` có `out:` transition: component ở trạng thái inert trong khi chart vẫn đổi data.

### 3.12 Đồng bộ giữa các chart

- Bus là `Map<syncId, Set<ChartState>>` ở cấp module, chỉ đụng tới trong effect nên không rò giữa các request SSR. Thay `eventemitter3`.
- Giữ thuật toán quy đổi và cơ chế `sourceViewBox` (mục 1.5), tách thành hàm thuần `resolveSyncPayload()`.
- Phát trong `$effect` của Tooltip, bọc `untrack` khi gọi sang chart khác. Chart đang nhận thì không phát.
- Khi unmount mà vừa phát trạng thái active, phát một sự kiện tắt (`useChartSynchronisation.tsx:309-336`).
- Toàn bộ mục này **[CHƯA THỬ]**. Cần test vòng lặp với 3 chart có data thưa.

## 4. Tooltip cập nhật mịn

### 4.1 Luồng

```mermaid
flowchart LR
  mm["mousemove"] -->|biến thường| raf["rAF: chỉ giữ sự kiện mới nhất"]
  raf -->|"đọc ticks, range đã cache"| calc["tính index và toạ độ"]
  calc --> S["state.raw hover"]
  S --> idx["activeIndex: chuỗi"]
  S --> coord["coordinate"]
  idx --> payload["payload, label"]
  idx --> dot["active dot, active bar"]
  coord --> box["transform của tooltip"]
  coord --> cur["cursor"]
```

Scale, points và path không đọc state tương tác, nên **về cấu trúc** chúng không thể bị tính lại khi hover.

```ts
// src/lib/state/TooltipState.svelte.ts
export class Interaction {
  axisHover = $state.raw(noInteraction); axisClick = $state.raw(noInteraction);
  itemHover = $state.raw(noInteraction); itemClick = $state.raw(noInteraction);
  keyboard = $state.raw(noInteraction);  sync = $state.raw(noSync);
}

export class TooltipState {
  #view: TooltipStateShape;
  constructor(private c: ChartState) {
    // Object gồm các getter, cùng hình dạng TooltipState của Recharts. Combiner dùng được
    // nguyên xi và chỉ theo dõi trường mà nó thật sự đọc.
    this.#view = toTooltipStateView(c, () => this.settings);
  }
  settings = $state.raw(defaultTooltipSettings);
  eventType = $derived.by(() => combineTooltipEventType(this.settings.shared, /* ... */));
  current = $derived.by(() => combineTooltipInteractionState(
    this.#view, this.eventType, this.settings.trigger, this.settings.defaultIndex));

  activeIndex = $derived.by(() => combineActiveTooltipIndex(
    this.current, this.displayedData, this.axis.settings.dataKey, this.axis.domain)); // string | null
  isActive = $derived(this.current.active && this.activeIndex != null);
  label = $derived(combineActiveLabel(this.ticks, this.activeIndex));
  payload = $derived.by(() => combineTooltipPayload(this.configurations, this.activeIndex /* ... */));
  coordinate = $derived.by(stable(pointEqual, () => tooltipPointerCoordinate(this.c, this.current)));
}
```

`activeIndex` là giá trị nguyên thuỷ. Di chuột trong cùng một tick thì `$derived` trả về giá trị bằng nhau và chuỗi dừng ở đó: payload, active dot, nội dung tooltip không chạy.

### 4.2 Kết quả đo **[ĐÃ THỬ]** (jsdom, không tính layout và paint)

| Tình huống | Kết quả |
|---|---|
| 1000 lần di chuột, mỗi lần đổi index | `index` 1000, `tooltip` 1000; **scale, domain, points, path, ticks: 0** |
| 100 lần di chuột trong cùng index | `index` 100, `tooltip` **1** |
| 100 điểm so với 5000 điểm (prod) | khoảng 0,05 và 0,06 ms mỗi lần, gần như không phụ thuộc số điểm |
| Đổi `stroke` | 0 phép tính lại |
| `fill={idx === i ? ...}` trên 5000 phần tử (prod) | 0,55 ms mỗi lần đổi index |
| Overlay riêng trên 5000 phần tử (prod) | 0,03 ms mỗi lần đổi index |

### 4.3 Quy tắc

- Không đọc `chart.tooltip.*` trong `{#each}` của điểm, cột hay sector. Với `activeBar` hoặc `shape` cần `isActive`, vẽ overlay ở layer `activeBar` (1000).
- `calculateActiveTickIndex` (`util/getActiveCoordinate.ts:100`) giữ nguyên chữ ký. Nếu cần nhanh hơn với ticks lớn thì chỉ đổi thuật toán bên trong, sau khi test cũ và test đối chiếu đều xanh.
- Active dot của Recharts dùng `points.find(...)` với `includes` theo payload (`component/ActivePoints.tsx:127`), là O(n). Dùng `Map<payload, point>` dạng `$derived` lười.
- `getBoundingClientRect` mỗi lần mousemove có thể gây reflow. Cache rect, xoá cache khi `scroll`, `resize`, `pointerenter` **[CHƯA THỬ]**.
- Vị trí tooltip chỉ đổi `transform`. Kích thước hộp đo bằng `ResizeObserver`, không đo mỗi lần di chuột.
- Mỗi chart một scheduler: mousemove, touch, bàn phím có hàng đợi riêng, và mỗi loại event người dùng một hàng đợi.

## 5. Bản đồ module

### 5.1 Cấu trúc thư mục đề xuất

```
src/lib/
  core/                  thuần TypeScript, không import svelte, test bằng Node
    util/                GIỮ đường dẫn như Recharts: ChartUtils, DataUtils, scale/, zoom/, cursor/, tooltip/...
    state/selectors/     combiners/*, axisSelectors.ts (chỉ các hàm thuần), numberDomainEqualityCheck...
    cartesian/           getTicks, getEquidistantTicks, getCartesianPosition, computeLinePoints...
    polar/  chart/       computePieSectors..., layout của Sankey, Treemap, Sunburst
    synchronisation/     resolveSyncPayload
  state/                 *.svelte.ts
    ChartState  AxisPipeline  PolarPipeline  TooltipState  BrushState  ZoomState
    register  reactivity  events  collect.server  collect.browser
  chart/  container/     LineChart ... ; Surface, Layer, LayerOutlet, Bridge, ResponsiveContainer
  cartesian/  polar/  shape/  component/  animation/  theme/  fill/      component .svelte
  hooks.ts               useChartWidth, usePlotArea, useXAxisScale ... (trả getter)
  index.ts
```

### 5.2 Quy ước cho hàm thuần

Ràng buộc: khoảng 954 test logic thuần của Recharts (số do nhóm kế hoạch kiểm thử đếm) phải dùng lại được. Repo tham chiếu đã có `test/` đầy đủ.

1. `core/` **giữ tên, thứ tự tham số, kiểu trả về và đường dẫn tương đối** của Recharts. Test port chủ yếu bằng cách đổi `../../src/` thành `../../src/lib/core/`.
2. `core/` không import `svelte` và không chứa rune (kiểm bằng lint). Input là dữ liệu thường, không bao giờ là `ChartState`.
3. `$derived` chỉ gọi hàm thuần. Logic mới phát sinh trong `state/` phải kéo xuống `core/`.
4. Selector có thân vô danh trong `createSelector` được tách thành hàm mới có tên, tham số đúng thứ tự input selector. Ví dụ `combineChartOffsetInternal` từ `selectChartOffsetInternal.ts:85-125`.
5. `compute*` đang nằm trong file component (`computeLinePoints`, `computeBarRectangles`...) chuyển sang `core/`, và component re-export để giữ tên công khai.

Phân loại thô `test/state` và `test/util` theo import: 56 file (696 lệnh `it`/`test` tĩnh) không đụng React hay store, 53 file (509 lệnh) có đụng. Trong nhóm đầu vẫn có vài file test reducer (`chartDataSlice`, `zoomSlice`, `zoomSettingsSlice`, `cartesianAxisSlice`, `optionsSlice`) và test `propsAreEqual` không port thẳng được. Nhóm sau dùng làm số liệu vàng: dựng `ChartState` với cùng input rồi so kết quả.

### 5.3 Port gần như nguyên văn

Số dòng gốc đếm trên repo tham chiếu, gồm cả comment. Số dòng đích là **ước lượng**.

| Nguồn | Dòng gốc | Dòng đích |
|---|---|---|
| `state/selectors/combiners/*` | 1.048 | ~950 |
| Hàm thuần trong `axisSelectors.ts` (file 2.495 dòng) | ~960 | ~900 |
| `ChartUtils`, `DataUtils`, `PolarUtils`, `CartesianUtils`, `getActiveCoordinate` | 1.420 | ~1.300 |
| `util/scale/**` | 738 | ~700 |
| `util/zoom/*` | 903 | ~850 |
| `util/` thuần còn lại | ~1.700 | ~1.200 |
| `cartesian/getTicks`, `getEquidistantTicks`, `getCartesianPosition`... | 735 | ~700 |
| Tám hàm `compute*` của Line, Bar, Area, Scatter, Funnel, Pie, Radar, RadialBar | ~930 | ~870 |
| Thuật toán layout trong Sankey, Treemap, Sunburst (ước lượng) | ~1.500 | ~1.400 |
| `util/types.ts` và settings types | ~2.000 | ~1.500 |
| **Cộng** | **~11.900** | **~10.400** |

### 5.4 Viết lại

| Phần | Nguồn (dòng gốc) | Dòng đích |
|---|---|---|
| `ChartState`, `AxisPipeline`, register, reactivity, collect | slices + store (2.134), phần dây của `axisSelectors` (~1.500) | ~1.100 |
| `TooltipState` | `tooltipSelectors`, `selectors` (926) | ~350 |
| `PolarPipeline` và dây nối item | 13 file selector của item và polar (2.667) | ~700 |
| `events` | 4 middleware (715) | ~400 |
| Sync | `useChartSynchronisation` (405) | ~200 |
| Z-index, outlet, bridge | `zIndex/` (425) | ~150 |
| Gốc chart, wrapper, container, context | ~1.900 | ~600 |
| Trục, Grid, Reference*, Brush | 4.892 | ~3.000 |
| Line, Area, Bar, Scatter, Funnel, ErrorBar (trừ `compute*`) | ~6.750 | ~2.900 |
| Polar (trừ `compute*`) | ~4.500 | ~2.400 |
| Sankey, Treemap, Sunburst (phần vẽ) | ~3.000 | ~1.600 |
| Tooltip, Legend, Label, LabelList, Text, Cursor | 4.183 | ~2.700 |
| Shape, animation, theme, fill | 6.088 | ~4.000 |
| **Cộng** | | **~20.100** |

Toàn thư viện khoảng 30.500 dòng, so với 57.325 dòng gốc (nhiều JSDoc và khai báo kiểu). Coi sai số là ±25%.

### 5.5 Phụ thuộc

- **Bỏ**: `@reduxjs/toolkit`, `react-redux`, `reselect`, `immer`, `use-sync-external-store`, `eventemitter3`.
- **Giữ**: `decimal.js-light`, `d3-scale`, `d3-shape` (thay `victory-vendor`, cần kiểm ESM khi SSR), `es-toolkit` vì hàm thuần phụ thuộc ngữ nghĩa của `get`, `sortBy`, `range`, `omit`. Chỉ thay sau khi test port đã xanh.
- **Peer**: `svelte`. `04-quality-release.md` đề xuất `^5.55.7` vì lý do bảo mật. Prototype của tài liệu này chỉ chạy trên 5.63.0, nên chỉ hạ xuống `^5.55.7` khi CI chạy bộ thí nghiệm ở mục 6 xanh trên đúng bản đó; trước đó dùng `^5.63.0`.

### 5.6 Thứ tự triển khai

1. `core/` cùng test thuần port từ Recharts.
2. `ChartState`, `AxisPipeline`, register, collect, outlet. Dựng lại toàn bộ thí nghiệm ở mục 6 thành test CI, chạy trên SvelteKit thật.
3. LineChart đủ trục, Grid, Tooltip, Legend. Đây là điểm quyết định có giữ kiến trúc hay không.
4. Bar và Area có stack, rồi Brush và panorama.
5. Sync, bàn phím, touch, zoom.
6. Polar, Scatter, Funnel, sau đó Sankey, Treemap, Sunburst.

## 6. Bằng chứng và rủi ro

### 6.1 Đã thử

Prototype nằm ngoài repo, trong thư mục tạm `exp-arch`. Đây là bản mini với scale tuyến tính tự viết, không phải thư viện.

| Khẳng định | Kết quả |
|---|---|
| `$derived` server chỉ tính một lần | Đúng, vẽ tại chỗ cho kết quả sai |
| Lượt collect cho HTML đầy đủ | Đúng ở dev, prod và prod với `experimental.async` |
| Hydrate không lệch | HTML giống hệt, không cảnh báo, chỉ layer âm bị tạo lại |
| Child có `await` | Collect thất bại, chế độ dự phòng vẫn vẽ line |
| `Bridge` giữ context | Đúng trên server và client |
| `{#if}` bật tắt ở giữa, đổi chỗ có khoá, xoá | Thứ tự item, layer và legend đúng |
| Quyền sở hữu `$derived` | Không có `own()` thì dữ liệu đứng im |
| Đăng ký ở pha 2 trong init | Mất cập nhật im lặng; trong `$effect` thì đúng |
| Hover không tính lại scale, points | Đúng, 0 lần |
| Chặn dao động | Hội tụ; không chặn thì ném lỗi |
| Scope panorama lồng, id duy nhất | Đúng |
| Phát hiện hydrate, brush ghi đè `$derived` | Đúng |
| Rò bộ nhớ | 1/150 còn sống |
| `<defs>`, `<linearGradient>` trong children | Đúng namespace SVG |

### 6.2 Chưa thử

- Trình duyệt thật: layout, `ResizeObserver`, font, INP, touch, trình đọc màn hình.
- Vite, SvelteKit, Vitest, adapter edge, HMR.
- Combiner thật của Recharts chạy trong `AxisPipeline`; test Recharts chưa được chạy hay port thử.
- Stack thật, nhiều series, nhiều chart trên một trang.
- Sync, zoom, prop `portal`, transition `out:`.
- Bảng đo chữ và mức nhảy layout sau hydrate.
- Child ném lỗi giữa lượt collect khi có `<svelte:boundary>`.

### 6.3 Rủi ro còn lại

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Component tuỳ biến vẽ ở layer 0 và đọc scale trong lúc hydrate sẽ thấy registry chưa đủ | Trung bình | Registry đủ thì tự cập nhật lại; hướng dẫn bọc trong `<ZIndexLayer>` hoặc `<Customized>` |
| Children chạy hai lần trên server | Trung bình | Ghi tài liệu, cảnh báo ở dev khi hai lượt đăng ký khác nhau |
| Svelte đổi hành vi effect hoặc `once()` trong bản minor | Trung bình | CI chạy bộ thí nghiệm với bản Svelte mới nhất hằng tuần |
| Layout nhảy sau hydrate do ước lượng chữ | Trung bình | Prop cố định kích thước, bảng ký tự cho các font phổ biến |
| Thứ tự khác Recharts khi chèn động | Thấp | Có chủ ý, ghi trong hướng dẫn chuyển đổi |
| DOM có thêm `<g data-rc>` rỗng | Thấp | Không ảnh hưởng hình ảnh, cần chuẩn hoá khi so snapshot |
