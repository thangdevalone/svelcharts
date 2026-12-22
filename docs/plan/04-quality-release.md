# 04. Chất lượng, test, tooling, accessibility, release

Ngày khảo sát: 2026-12-22. Tham chiếu: Recharts 3.11.3, commit `c4491f1`; LayerChart 2.17.0 (bản npm).

Nhãn dùng trong tài liệu:

- **[Đã kiểm]**: đọc trực tiếp từ source, npm registry, GitHub API hoặc docs chính thức.
- **[Suy luận]**: suy ra từ source, chưa chạy thử.
- **[Chưa xác nhận]**: phải kiểm tra trước khi dựa vào.

> **Cảnh báo về bản clone tham chiếu [Đã kiểm].** Clone đang ở chế độ sparse + `blob:none`. Trên đĩa chỉ có `test/chart` và `test/component` (87 spec), trong khi git tree có **388 spec** trong `test/`. Thiếu `test/util`, `test/state`, `test/cartesian`, `test/helper`, `test-vr`, `scripts`, `.github`. Cần checkout đầy đủ trước khi port. Số liệu ở mục 2 tính trên đủ 388 file, phần thiếu được đọc từ GitHub tại đúng commit.

## 0. Quyết định chính

| # | Quyết định | Lý do ngắn |
|---|---|---|
| Q1 | pnpm workspace, nhưng **chỉ publish một package** `svelcharts` | Cách ly React/Recharts (dùng cho parity test) và docs khỏi package publish |
| Q2 | Peer `svelte: ^5.55.7` | Bản đầu tiên vá lỗi XSS khi SSR spread attribute; chart spread SVG props rất nhiều |
| Q3 | TypeScript **6.0.3** + `@sveltejs/package` **3.0.3** lúc khởi đầu | typescript-eslint chưa nhận TS 7; package 4.x mới ra đúng ngày khảo sát |
| Q4 | Component test chạy trong **Vitest browser mode (Chromium)**, không dùng jsdom | jsdom không có layout; Recharts phải mock `getBoundingClientRect` thì chart mới render |
| Q5 | Bằng chứng "giống Recharts" là **parity test** so geometry với Recharts thật | Không port tay 282 file test React |
| Q6 | SSR + hydration là gate bắt buộc từ đầu | Recharts có 0/388 spec test SSR; đây là lỗ hổng và cũng là điểm khác biệt |
| Q7 | Changesets + npm trusted publishing (OIDC), publish từ tarball đã test | Không giữ npm token dài hạn; thứ được test chính là thứ được publish |

## 1. Repo setup

### 1.1 Cấu trúc

```
svelcharts/
  packages/svelcharts/      # package DUY NHẤT được publish
    src/lib/                # source
    tests/unit/             # logic thuần (node)
    tests/browser/          # component test (Chromium)
    tests/ssr/              # svelte/server
    tests/types/            # type test
  packages/parity/          # private: React + Recharts 3.11.3 pin cứng, fixture, golden
  apps/docs/                # private: SvelteKit + adapter-static
  apps/e2e/                 # private: Playwright (VR, touch, a11y, leak)
  fixtures/consumers/       # private: app tối thiểu cài tarball (Kit, Vite SPA, TS 6, TS 7)
```

Không tách `core`/`themes` thành package riêng ở 0.x: tách thêm package nghĩa là thêm ma trận version mà chưa có lợi ích rõ. Tree-shaking đạt được bằng ESM + `sideEffects`.

### 1.2 Version hiện tại và peer compatibility [Đã kiểm bằng `npm view`]

| Package | Latest | Peer / engine liên quan | Chọn |
|---|---|---|---|
| svelte | 5.63.0 | node >=18 | dev: 5.63.x |
| @sveltejs/kit | 3.6.0 | vite `^8.0.12`, svelte `^5.57.1`, vps `^7.0.0`, TS `^6 \|\| ^7.1`, node >=22.17 | 3.6.0 (docs, consumer) |
| @sveltejs/vite-plugin-svelte (vps) | 7.4.0 | vite `^8`, svelte `^5.46.4` | 7.4.0 |
| vite | 8.4.5 | node ^20.19 \|\| >=22.12 | 8.4.5 |
| vitest | 5.1.2 | vite `^6.4 \|\| ^7 \|\| ^8` | 5.1.2 |
| @vitest/browser-playwright, coverage-v8 | 5.1.2 | vitest **đúng 5.1.2** | nâng cùng lúc với vitest |
| vitest-browser-svelte | 3.1.0 | vitest `^4 \|\| ^5`, svelte 5 | 3.1.0 |
| @sveltejs/package | 4.0.1 | node `^24.22 \|\| >=26.9`; 3.0.3 cần TS `^6` | **3.0.3** |
| svelte-check | 4.8.2 | TS `^5 \|\| ^6 \|\| ^7.1` | 4.8.2 |
| typescript | 7.1.2 | typescript-eslint 8.77.0 chỉ nhận `<6.1.0` | **6.0.3** |
| eslint / eslint-plugin-svelte | 10.17.0 / 3.24.1 | plugin nhận eslint 10 | latest |
| prettier / prettier-plugin-svelte | 3.10.3 / 4.2.0 | prettier ^3 | latest |
| @playwright/test | 1.66.1 | node >=20 | 1.66.1, khớp Docker tag `v1.66.1` |
| @changesets/cli | 3.2.0 | node ^22.11 \|\| ^24 \|\| >=26 | 3.2.0 |
| size-limit | 14.3.0 | node ^22.19 \|\| ^24.5 \|\| >=26 | 14.3.0 |
| publint / attw | 0.3.25 / 0.18.6 | | latest |
| jsdom | 31.3.0 | | không dùng |

Kết luận: bộ kit 3.6 + vite 8.4 + vitest 5.1 + vps 7.4 + package 3.0.3 + TS 6.0.3 **khớp peer với nhau trên giấy**; chưa cài thử nên **[Chưa xác nhận]** ở mức chạy thực tế. Việc đầu tiên của phase 0 là chứng minh điều này bằng một component mẫu.

`@sveltejs/package`: 4.0.0 và 4.0.1 đều publish ngày 2026-12-22. Bản 4 bỏ preprocessor, đổi layout sang `dist/src` + `dist/types`. Vì vậy:

- Không dùng preprocessor trong library; chỉ TypeScript "xoá được" (không `enum`, không parameter properties). Nâng lên v4 sau này sẽ nhẹ.
- Không mở wildcard export, để layout `dist` luôn là chi tiết nội bộ và việc đổi sang v4 không phải breaking change.

Máy hiện tại có node 26.13.1, pnpm 12.21.0: đạt mọi engine ở trên. CI dùng node 24 (>=24.22) và 26. Pin pnpm bằng `packageManager`.

### 1.3 `package.json` của package publish

```jsonc
{
  "name": "svelcharts",
  "type": "module",
  "license": "MIT",
  "sideEffects": ["**/*.css"],
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "svelte": "./dist/index.js",
      "default": "./dist/index.js"
    },
    "./package.json": "./package.json"
  },
  "files": ["dist", "!dist/**/*.{test,spec}.*", "LICENSE", "THIRD_PARTY_NOTICES.md"],
  "peerDependencies": { "svelte": "^5.55.7" }
}
```

- `types` đứng trước điều kiện runtime, theo docs packaging của Svelte **[Đã kiểm]**. Bỏ điều kiện `svelte` về sau là breaking change.
- Mọi module phải không có side effect ở top level. Có test chứng minh: import một component rồi bundle, kiểm tra component khác không lọt vào.
- `dependencies` tối thiểu: `d3-scale`, `d3-shape`, `decimal.js-light`. **Không** Redux Toolkit, react-redux, immer, reselect: Recharts cần chúng, runes thì không. Dependency mới phải có lý do ghi trong PR.
- Chỉ ESM. Không UMD/CJS.

### 1.4 Vì sao peer `^5.55.7`

- `$props.id()` có từ 5.20.0, `{@attach}` từ 5.29.0, `createContext` từ 5.40.0 **[Đã kiểm changelog]**.
- vps 7 cần svelte `^5.46.4`, nên thấp hơn mức đó thì không test được bằng toolchain đã chọn.
- GitHub Advisory: Svelte `<= 5.55.6` có XSS trong SSR qua spread attribute, vá ở 5.55.7 **[Đã kiểm]**. Component chart nhận `...rest` từ người dùng nên nằm đúng vùng ảnh hưởng.
- LayerChart yêu cầu `^5.57.0`, nên mức này không khắt khe hơn thị trường.

### 1.5 Windows

- `.gitattributes`: `* text=auto eol=lf`, để prettier và golden không lệch vì CRLF.
- Recharts ghi nhận `npm install` hỏng trên Windows do `@codecov/bundle-analyzer`. Tránh devDependency chỉ chạy trên Linux/macOS; script viết bằng Node, không viết bằng bash.
- Baseline ảnh VR chỉ tạo trong Docker Linux. Trên Windows không có Docker thì vẫn chạy được mọi suite khác.

## 2. Test strategy

### 2.1 Test nào của Recharts port được [Đã đếm, 388/388 file]

Phân loại bằng script theo import và cách render; số case đếm tĩnh `it(`/`test(`, nên `it.each`/`describe.each` khi chạy sẽ ra nhiều hơn.

| Nhóm | File | Case | Xử lý |
|---|---:|---:|---|
| A. Logic thuần, không store | 74 | 954 | **Port gần nguyên văn** (chủ yếu đổi import) |
| B. Redux slice / devtools | 9 | 36 | Viết lại theo state runes; giữ ý định của case |
| C. Render React (102 file RTL, 180 file dùng `createSelectorTestCase`) | 282 | 4.346 | **Không port 1:1**; chuyển thành parity fixture + behavior test chọn lọc |
| D. Chỉ import React, đa số là `*.typed.spec` | 17 | 48 | Viết lại thành type test; bỏ phần thuần React (`ReactUtils`, `no-clone-element`) |
| E. Hạ tầng repo (helper, script, gallery) | 6 | 46 | Bỏ, trừ `helper/a11y/color` nếu port theme test |
| **Tổng** | **388** | **5.430** | |

- Theo đuôi file: 93 `.ts`, 295 `.tsx`.
- Nhóm A nặng nhất ở `test/util` (scale, nice ticks, domain, DataUtils, zoom), kèm `getTicks`, `getCartesianPosition`, combiner, animation easing/`matchBy`, theme.
- **Điều kiện để nhóm A port được:** giữ nguyên tên và signature của các hàm thuần trong Recharts. Đây là ràng buộc cho phần architecture: selector/combiner phải là pure function, runes chỉ bọc bên ngoài.
- Nhóm C: 180 file dùng helper kiểm tra selector Redux và số lần gọi. Kỳ vọng về giá trị (domain, ticks, tooltip payload) đáng giữ; kỳ vọng về số lần re-render của React thì không áp dụng.
- 40 file có assert trực tiếp thuộc tính `d`: nguồn tốt để chọn fixture parity đầu tiên.

Mỗi spec gốc có một dòng trong `packages/parity/port-map.json`: `ported | covered-by-parity | rewritten | dropped(lý do)`. CI báo lỗi nếu còn spec chưa phân loại, để "đủ tính năng" là con số chứ không phải cảm nhận.

### 2.2 Vitest browser mode hay jsdom

Chọn browser mode, vì **[Đã kiểm]** trong `test/README.md` và `vitest.setup.ts` của Recharts:

- phải mock `getBoundingClientRect`, "otherwise nothing renders and nothing happens";
- phải fake `requestAnimationFrame`, và vá `getTotalLength`;
- nghĩa là đo chữ, ResizeObserver, hit-testing trong jsdom đều là giá trị giả, đúng những chỗ chart hay lỗi nhất.

Vitest projects:

| Project | Môi trường | Nội dung |
|---|---|---|
| `unit` | node | Nhóm A/B, thuật toán, property-based cho NaN |
| `ssr` | node | `render()` từ `svelte/server` |
| `browser` | Chromium headless | Component, event, ResizeObserver, keyboard, axe |
| `types` | tsc / svelte-check | `expectTypeOf`, `@ts-expect-error` |

Setup chung: `console.warn`/`console.error` ngoài dự kiến làm test **fail** (Recharts cũng làm vậy qua `consoleWarningToError`); `TZ=UTC`; font test đóng gói sẵn; animation tắt mặc định.

### 2.3 Parity test (differential): suite quan trọng nhất

**Cách chạy**

1. Fixture là module TS độc lập framework: `{ chart, props, children: [{ type, props }] }`, cho phép function props.
2. Hai adapter dựng cùng fixture bằng React + Recharts 3.11.3 và bằng Svelte + svelcharts, **trong cùng trang Chromium**, cùng font, cùng kích thước.
3. Chờ ổn định: DOM không đổi qua 2 frame liên tiếp (Recharts dispatch kích thước trong `useEffect` nên không xong ở lần render đầu).
4. Trích và chuẩn hoá SVG, rồi so.

**Chuẩn hoá**

- So danh sách phần tử theo **thứ tự vẽ**, không so cây DOM (cách làm z-index của hai bên sẽ khác).
- `d` parse thành lệnh tuyệt đối + số; `transform` cộng dồn thành toạ độ tuyệt đối.
- Sai số số học khởi điểm 0,01px, hiệu chỉnh sau loạt fixture đầu. Text: nội dung phải bằng tuyệt đối, vị trí theo sai số.
- `id` và `url(#id)` ánh xạ sang số thứ tự; bỏ `data-*`, class nội bộ, `tabindex` của layer.
- So paint style đã tính (`fill`, `stroke`, `stroke-width`, `opacity`, dash).

**Mức phủ**

- Mỗi public component có ít nhất: mặc định, tuỳ biến, dữ liệu rỗng, một điểm, có `null`, có số âm.
- Bổ sung theo prop (ma trận pairwise, không nhân tổ hợp đầy đủ) và 89 file story của Recharts làm nguồn ý tưởng.
- Trạng thái tương tác: hover/keyboard tại index N, so tooltip payload, cursor, active dot.

**Tốc độ:** kết quả của Recharts lưu thành golden JSON đã commit, nên PR thường không cần chạy React. Job đêm render lại Recharts thật để chắc golden không lệch.

**Khác biệt có chủ đích:** ghi trong `known-divergences.json` với lý do và issue. Khác biệt không khai báo làm fail; mục khai báo mà không còn khác cũng fail, để danh sách không phình ra.

**Giới hạn:** parity chép cả bug của Recharts. Bug đã biết phải khai báo là divergence và có behavior test riêng.

### 2.4 Visual regression (Playwright)

- Chỉ giữ những gì geometry không bắt được: clip, z-index, gradient/pattern, theme sáng/tối, halo chữ, animation đóng băng tại các mốc t.
- Số lượng cố ý nhỏ. Recharts đang giữ hơn 3.600 file trong thư mục snapshot VR và chạy 9 project (3 browser x 3 theme); không nên bắt đầu ở quy mô đó.
- `threshold: 0.05`, học từ Recharts vì nét chart rất mảnh.
- Chạy trong image Playwright `v1.66.1`. PR: Chromium. Nightly và release: thêm Firefox, WebKit.

### 2.5 SSR + hydration

Hiện trạng **[Đã kiểm]**: không spec nào trong 388 file dùng `renderToString` hay `hydrateRoot`.
Hệ quả **[Suy luận]**: Recharts 3 không xuất SVG khi SSR, vì state khởi tạo `width: 0`, `setChartSize` nằm trong `useEffect`, và `MainChartSurface` trả `null` khi kích thước không dương.

Hợp đồng cho svelcharts:

- Có `width`/`height` số: SSR xuất **đủ SVG geometry**. Layout phải tính bằng `$derived`, không bằng `$effect`.
- Responsive không có `initialDimension`: SSR xuất container giữ chỗ, không cảnh báo.
- Đo chữ trên server không có DOM: dùng ước lượng tất định; **lần render hydrate đầu tiên phải dùng đúng ước lượng đó**, đo thật sau mount.

Test: (1) SSR từng chart, không throw, không `NaN`/`undefined` trong markup; (2) render 2 lần cho cùng kết quả; (3) hydrate trong Chromium, không có `hydration_mismatch`, và so DOM trước/sau; (4) nhiều chart một trang, `id` không trùng; (5) nhiều request song song không lẫn state; (6) app SvelteKit thật chạy từ tarball.

### 2.6 Memory leak

- Test nhanh trong PR: spy `addEventListener`, `ResizeObserver`, `requestAnimationFrame`, timer; sau unmount số đăng ký phải về 0. Bao gồm unmount **giữa** animation, giữa drag Brush, giữa throttle.
- Nightly: mount/unmount nhiều vòng qua CDP, ép GC, so số DOM node và listener; fail khi tăng tuyến tính theo số vòng.
- Kịch bản dài: cập nhật data liên tục trên một chart, heap phải phẳng sau GC; cache đo chữ phải có giới hạn.

### 2.7 Type test

- `dataKey`, tooltip payload, formatter, custom shape và snippet phải suy ra kiểu từ `data`. Recharts có 39 file `*.typed.spec` làm danh sách yêu cầu.
- Kiểm tra `.d.ts` đã build, không chỉ source, từ `fixtures/consumers` với TS 6.0.3 và 7.1.2, `skipLibCheck: false`.
- Snapshot danh sách public export; thay đổi phải hiện trong PR.

### 2.8 Chạy song song và feedback nhanh

- Vitest: `vitest run --reporter=blob --shard=i/n`, gộp bằng `vitest run --merge-reports`. Vitest chia theo **file** **[Đã kiểm]**, nên mỗi spec giữ nhỏ (một component hoặc một hành vi). Shard kết hợp browser mode: docs không nói rõ, **[Chưa xác nhận]**, thử ở phase 0.
- Playwright: `--shard=i/n` + `fullyParallel: true` để chia theo từng test, gộp bằng `merge-reports`.
- `isolate: false` chỉ cho project `unit`. Project có DOM giữ isolation cho đến khi leak test xanh ổn định.
- Test phải độc lập: không state module-level, không phụ thuộc thứ tự, không cổng cố định.
- Local: `pnpm test` chỉ chạy `unit` + phần liên quan thay đổi (`vitest --changed`). Tránh như Recharts, nơi pre-push hook chạy build + test + types + lint, theo `AGENTS.md` mất khoảng 5 phút. Hook của svelcharts chỉ format/lint file đã stage.
- Shard khởi đầu: browser 3, parity 2, VR 2. Tăng khi một lane trở thành lane chậm nhất, dựa trên số đo CI thật.

## 3. CI matrix, gate, size

### 3.1 Lane

`build` chạy một lần, tạo tarball; mọi lane consumer dùng chung tarball đó. Các lane chạy song song.

| Lane | OS | Svelte | Khi nào |
|---|---|---|---|
| static: format, eslint, svelte-check, type test | Linux | latest | PR |
| build + pack: publint, attw, export snapshot, kiểm tra notice | Linux + **Windows** | latest | PR |
| unit | Linux + **Windows** | latest | PR |
| unit + ssr + browser bản tối thiểu | Linux | **5.55.7** | PR |
| browser (3 shard) | Linux | latest | PR |
| browser smoke | **Windows** | latest | PR |
| parity với golden (2 shard) | Linux | latest | PR |
| ssr + hydration + consumer app (Kit cần >=5.57.1) | Linux | latest | PR |
| VR Chromium (2 shard), a11y axe | Linux Docker | latest | PR |
| size + tree-shaking | Linux | latest | PR |
| VR Firefox/WebKit, touch emulation, leak dài, benchmark, parity với Recharts thật | Linux | latest | nightly + release |
| Node 26, TS 7.1 consumer | Linux | latest | nightly + release |

Job cuối `ci-ok` phụ thuộc mọi lane PR, là required check duy nhất. Dùng `concurrency` để huỷ run cũ.

### 3.2 Gate để merge

1. `ci-ok` xanh, không có retry bị che: test chỉ qua nhờ retry phải mở issue.
2. Không có divergence chưa khai báo.
3. Coverage: hàm thuần >= 95% line; component theo dõi, không đặt ngưỡng cứng (coverage component dễ cao mà vô nghĩa).
4. PR đụng package phải có changeset.
5. Đổi golden hoặc baseline ảnh phải được review riêng.
6. axe không có violation; không có console warning.

### 3.3 Size-limit

- esbuild không tự biên dịch `.svelte`, nên bundle các entry bằng Vite trước, rồi đo file kết quả bằng `@size-limit/file` (brotli).
- Entry: chỉ `LineChart`; cartesian đầy đủ; polar; Treemap; Sankey; toàn bộ. Đo hai số: không kể và có kể Svelte runtime.
- **Chưa đặt con số tuyệt đối vì chưa có code để đo.** Lấy baseline ở alpha đầu tiên, sau đó PR tăng quá 5% phải giải trình.
- Trần: nhỏ hơn bundle Recharts cho cùng fixture, đo bằng cùng công cụ, không kể React lẫn Svelte runtime. (Bundlewatch của Recharts đặt trần 300 kB cho nhóm cartesian, 600 kB cho UMD; đó là trần của họ, không phải kích thước thật.)

## 4. Accessibility

### 4.1 Recharts đang làm gì [Đã kiểm từ source]

| Hành vi | Nguồn |
|---|---|
| `accessibilityLayer` mặc định `true` cho cartesian, polar, Sankey | `chart/CartesianChart.tsx`, `PolarChart.tsx`, `Sankey.tsx` |
| SVG gốc có `role="application"`, `tabIndex=0`; prop người dùng truyền được ưu tiên | `container/RootSurface.tsx` |
| Focus mở tooltip ở index 0; blur đóng tooltip, giữ index | `state/keyboardEventsMiddleware.ts` |
| ArrowLeft/ArrowRight di chuyển, dừng ở biên, đảo chiều khi trục reversed; Enter bật/tắt tooltip | như trên |
| Index nằm ngoài domain sau zoom thì nhảy về điểm nhìn thấy gần nhất | như trên |
| Chỉ `preventDefault` khi target là chính SVG; bỏ qua Alt/Ctrl/Meta | `chart/RechartsWrapper.tsx` |
| Tooltip `role="status"` + `aria-live="assertive"` | `component/DefaultTooltipContent.tsx` |
| Escape ẩn tooltip | `component/TooltipBoundingBox.tsx` |
| Brush traveller `role="slider"`, `tabIndex=0`, phím trái/phải | `cartesian/Brush.tsx` |
| Animation `"auto"` tôn trọng `prefers-reduced-motion` | `animation/*`, `util/usePrefersReducedMotion.ts` |
| Theme sáng/tối có test contrast (màu series >= 4,5:1) | `theme/lightTheme.ts`, `test/theme/themeAccessibility.spec.ts` |

Giữ nguyên các hành vi trên làm mặc định. `AccessibilityLayer.spec.tsx` là danh sách yêu cầu cho keyboard.

### 4.2 Điểm yếu và cách cải tiến

| Vấn đề trong Recharts [Đã kiểm] | svelcharts |
|---|---|
| `Surface` luôn render `<title>`/`<desc>`, kể cả rỗng; `role="application"` có thể không có tên | Chỉ render khi có giá trị; nối `aria-labelledby`/`aria-describedby`; dev warning khi thiếu tên |
| `status` (vốn polite) đi cùng `assertive`: đọc dồn dập khi giữ phím | Mặc định `polite`, có prop đổi lại |
| Slider Brush: `aria-valuenow` là **pixel**, không có `valuemin/max/valuetext` | Dùng index dữ liệu, thêm min/max và `aria-valuetext` đã format |
| Chuỗi tiếng Anh cứng: `Min value: …, Max value: …`, `… legend icon` | Prop/formatter cho mọi chuỗi; icon legend trang trí thì `aria-hidden` |
| Chỉ có Left/Right/Enter | Thêm Home/End, PageUp/PageDown, Up/Down cho layout dọc |
| TODO trong source: chart không có index số chưa điều hướng được. Sankey có `tabIndex` + role; Treemap và Sunburst không đặt | Điều hướng theo cây/đồ thị cho Treemap, Sunburst, Sankey |
| Legend `<li>` nhận onClick nhưng không focus được | Khi có handler, dùng `<button>` với `aria-pressed` |
| Biến throttle phím nằm ở **cấp module**, dùng chung mọi chart; bản sửa #8029 mới làm cho mouse/touch | State theo từng chart instance |
| Không có bảng dữ liệu thay thế | Tuỳ chọn: bảng ẩn hoặc nút xem bảng, tắt mặc định để giữ parity DOM |

Test: axe trên mọi chart (axe không bắt hết), keyboard test trong Chromium, và **kiểm tra tay** NVDA + Firefox/Chrome, VoiceOver + Safari trước 1.0. Chưa kiểm tra tay thì không tuyên bố "WCAG compliant".

## 5. Production error list

Nguồn: `CHANGELOG.md` của Recharts chỉ ghi đến 2.2.0 (2022), nên phần 3.x lấy từ GitHub Releases; kèm test và comment trong source. Số `#` là PR/issue của Recharts.

Quy mô theo tiêu đề issue trên GitHub (mọi thời kỳ, chỉ để tham khảo): Tooltip 393, Brush 131, YAxis 127, ResponsiveContainer 79, animation 75, touch 11, NaN 9.

| # | Lớp lỗi | Bằng chứng | Phòng ngừa trong svelcharts | Test chặn |
|---|---|---|---|---|
| 1 | Container 0 size, cảnh báo sai lúc khởi tạo | `warn(...)` trong `ResponsiveContainer.tsx`; #7174 | Phân biệt "chưa đo" với "đo được 0"; chỉ cảnh báo khi 0 kéo dài sau mount, một lần, chỉ ở dev; tự vẽ khi hiện lại | `display:none`, tab ẩn, flex/grid, cha không có height |
| 2 | Chart tự phình vì vòng lặp resize | Comment ở `RootSurface.tsx` (`display:block`), `Sankey.tsx`; #7671 | SVG `display:block`; đo content-box; phần tử được đo không phụ thuộc kết quả đo; ngưỡng 1px cho Legend/Tooltip | Đếm callback ResizeObserver sau khi ổn định phải bằng 0 |
| 3 | Vòng lặp cập nhật vô hạn | #6247, #6616; Svelte có lỗi tương đương `effect_update_depth_exceeded`, LayerChart đang có issue mở về lỗi này | Luật: state suy ra phải là `$derived`; `$effect` chỉ để đồng bộ DOM/observer; lint cấm ghi state trong `$effect` ngoài danh sách cho phép | Object/array inline làm prop; cha cập nhật liên tục |
| 4 | Hydration mismatch, ID không ổn định | `useId.ts` phải có fallback bằng bộ đếm; prop `id` từng thêm riêng cho SSR | Chỉ `$props.id()`; cấm bộ đếm module và `Math.random` | Suite 2.5; hai chart không trùng `clipPath` id |
| 5 | `NaN`/`Infinity` trong path | #7184, #7185, #8273, #8276 | Một cửa format số cho mọi `d`/`x`/`y`; toạ độ không hữu hạn thì bỏ hình, không vẽ tại gốc | Property-based: null, chuỗi, Infinity, tổng 0, một điểm; DOM không chứa `NaN` |
| 6 | `null`/`0`/`""` bị xử lý như nhau | #8219 (`label={0}`), #8026 (z = 0), #7971, #8010, #7175 | Cấm kiểm tra truthy cho dữ liệu; helper `isNil` | Bộ dữ liệu `[null, undefined, 0, "", "5"]` cho mọi series |
| 7 | Touch: tooltip mất sau tap, kẹt sau throttle | #8303, #7994, #7884 | Pointer Events, phân biệt `pointerType`; huỷ throttle khi leave; `touch-action` để không chặn scroll | Playwright touch: tap, kéo, scroll trang, tap ra ngoài |
| 8 | State dùng chung giữa nhiều chart | #8029; `keyboardEventsMiddleware.ts` vẫn còn biến module | Không state thay đổi được ở cấp module (trừ cache có giới hạn); quan trọng gấp đôi khi SSR | Hai chart tương tác đồng thời; SSR song song |
| 9 | Leak observer/listener/animation | #7161 | Mọi đăng ký đi qua `{@attach}`/`$effect` có cleanup trả về | Suite 2.6 |
| 10 | Animation: chạy lại vô cớ, nháy, kẹt giữa chừng | #7644, #6641, #7022, #8172 | Khoá theo identity dữ liệu; frame cuối ghi đúng giá trị đích; hỗ trợ ngắt giữa chừng | Đồng hồ giả tại t = 0, 0.5, 1; cập nhật giữa animation; so frame cuối với chế độ tắt animation |
| 11 | Tooltip sai dòng: category trùng, series thưa, dữ liệu riêng, sau Brush/zoom | #8318, #8174, #7573, #7929 | Tách kiểu `dataIndex` và `renderIndex` (branded type) | Ma trận trùng category x null x Brush |
| 12 | Tooltip tràn ra ngoài hoặc sai toạ độ khi chart co lại, có CSS scale | #8264, #5548 | Kẹp vào viewBox sau mỗi lần đổi size; tính toạ độ có scale | Resize khi tooltip mở; `transform: scale()` |
| 13 | Nice ticks/domain: tick trùng, treo, tràn stack | #7482, #7622, #8192, #8208 | Port nguyên thuật toán cùng test; giới hạn số vòng lặp | Nhóm A; fuzz domain |
| 14 | Dữ liệu lớn: tràn call stack, thuật toán mũ | #7878 (spread vào `Math.min`), #7479 (Sankey) | Cấm `Math.min(...arr)`; benchmark theo n | 100k điểm; Sankey dày đặc |
| 15 | ReDoS / vòng lặp khi parse `calc()` | #7610, #7620 | Parser có giới hạn độ dài, không regex lồng | Fuzz chuỗi |
| 16 | Đo chữ sai trước khi font tải xong; cache phình | #7715 (LRU); font chậm **[Suy luận]** | Đo lại khi `document.fonts.ready`; LRU có giới hạn | Font tải trễ giả lập |
| 17 | Focus ring lạ, phần tử thừa trong tab order | #6687, #7805, #8285 | Không portal; mỗi chart đúng một tab stop (cộng Brush) | Đếm tab stop |
| 18 | Phím làm cuộn trang hoặc chặn phím của control con | #8049, #8212 | Chép logic kiểm tra target và modifier | Test nút bên trong chart |
| 19 | Lệch pha dữ liệu và index của Brush | #7916, #7530, #7618 | Kẹp index bằng `$derived`; quy ước rõ controlled/uncontrolled với `$bindable` | Thu nhỏ data khi Brush ở cuối |
| 20 | Prop người dùng gây XSS hoặc va key prototype | Advisory Svelte; #7655 | Peer >= 5.55.7; không `{@html}`; dùng `Map`, không object làm từ điển | Category tên `constructor`, `__proto__`, `<img onerror>` |

**Error boundary:** một custom shape hoặc formatter của người dùng throw không được làm sập cả trang. Bọc nội dung chart bằng `<svelte:boundary>`, có callback `onerror`; mặc định vẫn báo lỗi ra console.

## 6. Docs, license, release

### 6.1 Docs site

- SvelteKit + `@sveltejs/adapter-static`, prerender toàn bộ. Docs chính là bài test SSR/hydration trên quy mô thật.
- Nội dung tối thiểu cho 1.0: bắt đầu, từng component (props sinh từ type), **"Chuyển từ Recharts"** (bảng ánh xạ JSX sang Svelte, render prop sang snippet), sizing, SSR, accessibility, performance, danh sách khác biệt so với Recharts.
- Ví dụ là file `.svelte` thật, vừa hiển thị vừa chạy trong test; không viết code chỉ nằm trong Markdown.
- Không chép nguyên văn văn bản docs của Recharts; viết lại. Không cần Storybook lúc đầu: docs và gallery của Playwright đủ dùng.

### 6.2 License

- Recharts, LayerChart: MIT **[Đã kiểm file LICENSE]**. d3-scale, d3-shape: ISC; decimal.js-light: MIT **[Đã kiểm npm]**.
- MIT của Recharts yêu cầu copyright notice và permission notice có mặt trong "all copies or substantial portions". Port sang Svelte nên coi là phần đáng kể của bản gốc. Việc làm:
  1. `LICENSE`: MIT của svelcharts.
  2. `THIRD_PARTY_NOTICES.md`: **nguyên văn** MIT + `Copyright (c) 2015-present recharts`.
  3. Hai file trên nằm trong tarball npm; CI kiểm tra sự có mặt.
  4. File port có header: đường dẫn gốc, version 3.11.3, commit. Áp dụng cả với **test** và fixture data.
  5. `src/util/clsx.ts` của Recharts mang notice riêng của Luke Edwards; nếu chép phải giữ. Nên bỏ, Svelte đã nhận class dạng object/array.
- Bundler của người dùng cuối có thể xoá comment notice; cần nêu trong README hay không: **[Chưa xác nhận, vấn đề pháp lý]**.

### 6.3 Tên và trademark

- `svelcharts` chưa có trên npm (404 ngày 2026-12-22) **[Đã kiểm]**; điều này không giữ chỗ và không bảo đảm npm chấp nhận tên. Có package tên gần giống là `svelte-charts` (0.0.1, "svelte + echarts").
- Chỉ dùng chữ "Recharts" để mô tả tương thích. Không dùng logo, không đặt tên kiểu "Recharts for Svelte". README ghi rõ: không liên kết, không được Recharts bảo trợ.
- **[Chưa xác nhận, vấn đề pháp lý]**: "Recharts", "Svelte" có đăng ký nhãn hiệu không và phạm vi nào; MIT không nói gì về nhãn hiệu. Cần tra cứu hoặc hỏi luật sư trước khi quảng bá rộng.

### 6.4 Versioning và release

- SemVer riêng, bắt đầu `0.1.0`; **không** bám số version Recharts. Mỗi release ghi "parity với Recharts 3.11.3".
- Dist-tag: `next` cho alpha/beta, `latest` từ khi beta ổn định.
- Changesets tạo version PR và changelog. Bump Recharts tham chiếu là một PR riêng: cập nhật pin, tạo lại golden, xem diff.
- Publish theo cách của Recharts **[Đã kiểm workflow]**: build -> pack -> publint + attw trên tarball -> job riêng có `id-token: write` publish đúng tarball đó.
- Trusted publishing cần npm CLI >= 11.5.1, node >= 22.14, GitHub-hosted runner; provenance tự sinh khi repo và package đều public; `repository.url` phải khớp repo **[Đã kiểm docs npm]**. Lần publish đầu tiên có cần làm tay hay không: docs không nói, **[Chưa xác nhận]**.
- GitHub environment có người duyệt cho bước publish. Tạo repo, tài khoản, publish lần đầu là việc của chủ dự án.

**Điều kiện lên 1.0:** mọi spec trong port-map đã phân loại; mọi public component có parity fixture; không divergence ngoài danh sách; SSR/hydration xanh với Kit; kiểm tra tay screen reader xong; leak nightly xanh liên tục; có trang migration.

### 6.5 LayerChart đã làm được chưa?

**LayerChart là lựa chọn tốt cho phần lớn người chỉ cần chart trong Svelte 5.** 2.17.0, khoảng 414 nghìn lượt tải/tuần (Recharts khoảng 72,6 triệu), 1.392 sao, và là nền của component Chart trong shadcn-svelte **[Đã kiểm]**. Nó còn rộng hơn Recharts: geo, canvas, force, 3D, render ảnh phía server.

Khác biệt còn lại **[Đã kiểm trong `dist` 2.17.0]**:

| | LayerChart | svelcharts |
|---|---|---|
| API | Riêng (`Spline`, `Rule`, `Highlight`, …) | Tên và props của Recharts |
| Chart dựng sẵn | Line, Area, Bar, Pie, Arc, Scatter | Thêm Composed, Radar, RadialBar, Funnel, Sunburst (LayerChart ghép được một số loại từ primitive) |
| `ReferenceLine`/`Area`, `ErrorBar`, `syncId` | Không có tên tương ứng; có `Annotation*` | Có |
| Keyboard, `aria-live` | Không thấy: handler `onkeydown` rỗng, SVG `role="figure"`; issue a11y #222 đang mở | Theo mục 4 |
| `prefers-reduced-motion` | Không thấy trong `dist` | Có |
| Bằng chứng parity với Recharts | Không phải mục tiêu | Có, tự động |

**Lý do tồn tại của svelcharts:** (1) đường chuyển từ React/Recharts sang Svelte mà gần như không phải học lại API; (2) keyboard/screen reader mặc định; (3) tương đương được chứng minh bằng test. Nếu không giữ được cả ba, nên đóng góp vào LayerChart thay vì làm thư viện mới.

## 7. Rủi ro

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Phạm vi quá lớn: 5.430 case gốc, 282 file render không port thẳng được | Cao | port-map + parity; ra alpha chỉ với cartesian |
| Recharts đổi nhanh: 3.11.1, 3.11.2, 3.11.3 ra trong một tuần | Cao | Pin 3.11.3; chỉ nâng tham chiếu theo đợt |
| Đo chữ làm parity và VR chập chờn | Trung bình | Font đóng gói; so cùng trang; baseline trong Docker |
| Toolchain vừa đổi major (package 4, TS 7) | Trung bình | Giữ package 3.0.3 + TS 6.0.3; consumer test TS 7 ở nightly |
| Shard Vitest browser mode không như mong đợi | Thấp | Thử ở phase 0; dự phòng: chia lane theo thư mục |
| Trùng vai trò với LayerChart, ít người dùng | Cao | Tập trung ba lý do ở 6.5; trang migration có ngay từ beta |

## 8. Việc đầu tiên (phase 0)

1. Checkout đầy đủ repo tham chiếu.
2. Dựng workspace, cài đúng version ở 1.2, chứng minh bằng một component mẫu: build, pack, cài vào app Kit, SSR, hydrate.
3. Dựng parity harness với **một** `LineChart` tĩnh; hiệu chỉnh sai số.
4. Port nhóm A trước khi viết component: 954 case này chốt phần thuật toán.
5. Bật CI đủ lane PR khi còn ít test, để đo thời gian thật và chỉnh shard sớm.
