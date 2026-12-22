# 05. Hiệu năng: số đo, budget, quy tắc, cách giữ trong CI

Phạm vi: Recharts 3.11.3 → svelcharts trên Svelte 5.63.0. Đo ngày 2026-12-22.

Nhãn dùng trong tài liệu:

- **[ĐO]**: có số đo thật, xem mục 1 để biết điều kiện.
- **[ĐỌC MÃ]**: đọc từ source Recharts, không đo.
- **[ƯỚC LƯỢNG]**: suy luận hoặc mục tiêu tự đặt, chưa có số đo chứng minh.

"Prototype" là chart Svelte nhỏ viết riêng để đo, **không phải svelcharts**. Nó có grid, 2 trục, tooltip, cursor, active dot, line; không có Legend, đo chữ, đăng ký component, animation, accessibility. Số của prototype là **cận dưới**, bản thật sẽ chậm và nặng hơn.

---

## 0. Kết luận chính

| # | Kết luận | Bằng chứng |
|---|---|---|
| P1 | **Mount là chỗ thắng lớn nhất**, không phải hover. Recharts 10k điểm mất 205 ms, prototype 3,4 ms. | 2.1 |
| P2 | Thủ phạm chính ở 10k điểm là **đo chữ của tick**: khoảng 17.000 lần đọc layout mỗi lần mount. | 2.2 |
| P3 | Dữ liệu dùng `$state.raw`. Deep proxy chậm hơn 2 đến 7 lần và tốn khoảng 0,9 KB mỗi điểm. | 2.3 |
| P4 | Hover fine-grained rẻ. Khi có nhiều dot, chi phí nằm ở **paint của trình duyệt**, không ở JS. Giảm số phần tử hiệu quả hơn tối ưu JS. | 2.4, 2.5 |
| P5 | Dot mặc định, số lượng lớn: gộp thành **một `<path>`**. Chưa cần Canvas ở v1. | 2.5 |
| P6 | Đọc container rect **một lần ở đầu rAF, trước khi ghi DOM**. Nhanh bằng cache dài hạn mà không bao giờ cũ. | 2.6 |
| P7 | Animation path 10k điểm vừa trong một frame, kể cả CPU chậm 4 lần. Hàng nghìn phần tử riêng lẻ thì không. | 2.7 |
| P8 | Gate trong PR bằng **bộ đếm xác định**, không bằng thời gian. Thời gian chỉ gate ở nightly, theo tỉ lệ so với Recharts. | 5 |

---

## 1. Điều kiện đo

| Mục | Giá trị |
|---|---|
| Máy | Intel Core i7-14700K (8 P-core, 12 E-core, 28 luồng), RAM 32 GB, RTX 3060, Windows 11, power plan Balanced |
| Trình duyệt | Chrome **159.0.8154.110** có sẵn trên máy, headless, qua playwright-core 1.66.1, viewport 1000×700, DPR 1, vsync 60 Hz, WebGL báo GPU thật |
| Bản build | esbuild 0.28.2, minify, `NODE_ENV=production`, Svelte `dev: false`; React 19.3.1 |
| Đồng hồ | `performance.now()` trong trang cross-origin isolated |
| Lặp lại | 3 vòng độc lập, mỗi vòng một trình duyệt mới; thứ tự phương án xáo trộn trong vòng; có bước làm nóng bị loại bỏ |
| Hai mức CPU | **x1**: máy thật. **x4**: `Emulation.setCPUThrottlingRate = 4`, mô phỏng máy yếu |
| Song song | Không. Mỗi lúc chỉ một phép đo. Vòng nào CPU toàn máy vượt 30% thì bỏ và chạy lại |

Cách đọc số: `trung vị [min–max của trung vị giữa 3 vòng]`, p95 là trung vị của p95 ba vòng, n là số mẫu **mỗi vòng**. "Tổng" là thời gian main thread trong một frame: script + style + layout + ghi lệnh paint + commit. **Không gồm** raster và GPU.

### 1.1 Sự cố khi đo và cách xử lý

- **P-core và E-core.** Đợt đầu có vòng chậm khoảng 2,2 lần ở mọi phép tính, kể cả vòng lặp thuần CPU. Ghim tiến trình vào E-core thì tái hiện đúng con số đó (4,63 µs so với 2,05 µs cho cùng một phép tra). Vì vậy đã **bỏ toàn bộ số thời gian của đợt đầu** và đo lại với tiến trình ghim vào P-core. Mọi số dưới đây là của đợt ghim.
- 3 vòng của đợt đầu bị loại vì máy bận. Đợt ghim không có vòng nào bị loại, nhưng một vòng x4 của bench đo chữ và bar chạy lúc tải 29%, sát ngưỡng.
- Ở x1, các giá trị dưới khoảng 4 ms có thể lệch gần 2 lần giữa hai lần đo, nhiều khả năng do CPU đổi xung khi tải nhẹ (chưa kiểm chứng). **Khi so hai phương án gần nhau, tin cột x4 hơn.**

---

## 2. Số đo

### 2.1 Baseline: Recharts thật và prototype **[ĐO]**

800×400, một `Line`, grid, 2 trục, tooltip, tắt animation.

**Mount** (tổng của frame mount, ms; n = 20 / 16 / 12 / 8 mỗi vòng)

| Trường hợp | Recharts x1 | Prototype x1 | Recharts x4 | Prototype x4 |
|---|---|---|---|---|
| 1k, không dot | 14,3 [13,4–15,4], p95 15,8 | 1,6 [1,4–1,8], p95 4,3 | 59 [58–60] | 5,1 [5,1–5,3] |
| 1k, có dot | 28,3 [25,2–29,1], p95 31,5 | 6,4 [5,4–8,6], p95 8,4 | 113 [111–113] | 22,9 [22,3–23,2] |
| 10k, không dot | **205** [205–209], p95 211 | 3,4 [3,2–3,5], p95 4,3 | **962** [959–967] | 12,5 [12,2–12,6] |
| 10k, có dot | 328 [327–331], p95 366 | 43,8 [43,4–47,7], p95 54,9 | 1491 [1491–1497] | 188 [187–192] |

**Hover** (tổng mỗi lần đổi điểm active, ms; n = 100 mỗi vòng; đã kiểm tra tooltip đổi nội dung đủ 100/100 lần)

| Trường hợp | Recharts x1 | Prototype x1 | Recharts x4 | Prototype x4 |
|---|---|---|---|---|
| 1k, không dot | 1,33, p95 1,64 | 0,61, p95 0,85 | 4,1, p95 5,9 | 1,8, p95 2,5 |
| 1k, có dot | 1,60, p95 1,86 | 0,89, p95 1,12 | 4,7, p95 6,2 | 2,4, p95 3,5 |
| 10k, không dot | 1,74, p95 1,95 | 0,63, p95 0,91 | 5,5, p95 7,1 | 1,4, p95 2,6 |
| 10k, có dot | 3,69, p95 4,43 | 3,65, p95 4,52 | 13,0, p95 16,3 | 10,9, p95 12,5 |

**Animation khi đổi data** (`Line`, tổng mỗi frame, ms)

| Điểm | Recharts x1 | Recharts x4 | Ghi chú x4 |
|---|---|---|---|
| 1k | 3,0 [1,3–3,6] | 5,1 [5,1–5,9] | gần như đủ 60 fps |
| 10k | 7,6 [7,5–7,6] | **32,2** [31,3–32,9] | khoảng cách frame 33 ms, tức **khoảng 30 fps** |

**Đọc cho công bằng**

- Hover của Recharts 3 **không chậm** trên máy này. Lợi ích hover của bản port là có thật nhưng nhỏ về tuyệt đối, và **biến mất ở 10k dot** vì khi đó paint quyết định. Không nên quảng cáo "hover nhanh hơn nhiều lần".
- Một phần chênh lệch mount là do prototype thiếu tính năng (33 phần tử DOM so với 190–214). Recharts chỉ có `Line`, không trục và grid, mount 10k hết khoảng 12–15 ms (đo nhanh, một vòng, n = 3). Con số này cho thấy phần lớn 205 ms đến từ trục và grid.

**Kích thước bundle** (esbuild, minify, byte / 1000)

| Fixture | min | gzip | brotli |
|---|---|---|---|
| Recharts tối thiểu (`LineChart` + `Line`), **không kể React** | 353,4 | **106,7** | 90,4 |
| Recharts thường gặp (+ trục, grid, tooltip, legend, `ResponsiveContainer`), không kể React | 450,7 | **130,9** | 109,2 |
| Recharts tối thiểu, kể React | 578,6 | 175,9 | 148,9 |
| Recharts thường gặp, kể React | 676,5 | 200,1 | 167,7 |
| React + ReactDOM, trang rỗng | 222,7 | 68,9 | 59,4 |
| Prototype, không kể Svelte | 50,3 | 16,3 | 14,3 |
| Prototype, kể Svelte | 124,5 | 44,2 | 39,3 |
| Svelte, trang rỗng | 60,4 | 22,6 | 20,4 |

Trong prototype, `d3-color` + `d3-interpolate` + `d3-format` (đi kèm `d3-scale`) chiếm khoảng 21 KB min.

### 2.2 Vì sao Recharts mount chậm ở 10k điểm **[ĐO]**

- CPU profile: hai hàm tốn nhất là `getBoundingClientRect` và `measureTextWithDOM`.
- Đếm trực tiếp: trung bình khoảng **17.000 lần đo chữ mỗi lần mount** ở 10k điểm (68.292 lần cho 4 lần mount, 8.475 chuỗi khác nhau). Ở 1k điểm chỉ khoảng 325.
- Cơ chế **[ĐỌC MÃ]**: `isVisible` (`util/TickUtils.ts`) bỏ qua tick đã vượt biên trước khi đo, nhưng khi các tick cách nhau 0,07 px thì sau mỗi nhãn được hiện vẫn còn hàng trăm tick lân cận phải đo. Cache LRU chỉ có 2000 mục (`util/DOMUtils.ts:14`) nên bị đẩy ra liên tục.

Cách đo chữ, trung vị ms, n = 10 mỗi vòng:

| Cách | 1k nhãn x1 | 10k nhãn x1 | 10k nhãn x4 |
|---|---|---|---|
| Tuần tự: ghi rồi đọc từng chuỗi (như Recharts) | 8,0 | 74,7 | 344 |
| Theo lô: ghi hết rồi đọc hết | 4,2 | 47,0 | 215 |
| Canvas `measureText` | 1,4 | 14,4 | 66 |

**Đo theo lô chỉ nhanh hơn khoảng 1,6 lần ở 10k nhãn**, không đủ. Phải giảm **số nhãn cần đo**. Canvas lệch DOM tối đa 0,01 px trên 4 nhãn mẫu, `12px sans-serif`, Chrome; chưa thử letter-spacing, web font, Safari.

### 2.3 `$state` deep proxy và `$state.raw` **[ĐO]** (x1, ms)

| Thao tác | 1k proxy / raw | 10k proxy / raw | 100k proxy / raw |
|---|---|---|---|
| Tạo state | < 0,01 / < 0,01 | 0,01 / 0,01 | 0,01 / 0,01 |
| Tính path lần đầu | 0,79 / 0,31 | 7,1 / 1,8 | **113** / 26,2 |
| Tính lại path (đổi width) | 0,39 / 0,20 | 3,8 / 1,4 | 60,5 / 18,0 |
| Thêm 1 điểm | 0,36 / 0,16 | 3,7 / 1,3 | 55,6 / 16,8 |
| Thay cả mảng | 0,61 / 0,14 | 8,7 / 1,3 | 105 / 15,8 |
| Heap giữ thêm | 0,8 MB / ~0 | 8,7 MB / ~0 | **87 MB** / ~0 |

n = 60 / 40 / 12 mỗi vòng. "Thêm 1 điểm" là `push` với proxy và `[...data, p]` với raw.

- Tạo proxy gần như miễn phí vì proxy con được tạo lười. **Chi phí nằm ở lần đọc đầu.** Benchmark chỉ đo lúc tạo sẽ kết luận sai.
- `push` trên proxy **không** nhanh hơn copy mảng raw, vì path vẫn phải tính lại toàn bộ.

### 2.4 Hover: fine-grained và tính lại tất cả **[ĐO]**

Tổng mỗi lần hover, ms, n = 100 mỗi vòng:

| Cách | 1k x1 | 10k x1 | 1k x4 | 10k x4 |
|---|---|---|---|---|
| **Chỉ path**: fine-grained | 1,16, p95 1,42 | 0,75, p95 1,29 | 2,0, p95 3,2 | 1,6, p95 2,6 |
| Chỉ path: tính lại tất cả | 1,43, p95 2,09 | 3,66, p95 5,15 | 2,0, p95 3,4 | 6,7, p95 8,2 |
| **Có dot**: active dot là overlay riêng | 1,65, p95 2,32 | 2,95, p95 3,58 | 2,6, p95 3,7 | 11,1, p95 13,3 |
| Có dot: mỗi dot tự so `active === i` | 1,99, p95 2,97 | 4,52, p95 5,39 | 3,8, p95 4,6 | 19,3, p95 22,6 |
| Có dot: tính lại tất cả | 1,66, p95 3,72 | 7,85, p95 9,55 | 4,3, p95 5,9 | **33,7**, p95 45,1 |
| Có dot: cursor ở `<svg>` riêng, không promote | 1,84 | 2,92 | 2,4 | 10,4 |
| Có dot: `<svg>` riêng + `will-change: transform` | 1,77 | 3,94 | 2,6 | 8,4 |

- Script của bản fine-grained chỉ khoảng 0,2–0,3 ms ở x1, **không tăng theo số điểm**. Phần còn lại ở 10k dot là trình duyệt vẽ lại.
- Tách cursor ra `<svg>` riêng **không cho lợi ích rõ**: chậm hơn ở x1, nhanh hơn khoảng 25% ở x4. Không đáng đánh đổi với z-index chung một SVG (02, D9).

Tìm điểm gần nhất, µs mỗi lần (x1):

| Điểm | Quét tuyến tính (kiểu Recharts) | Bisect |
|---|---|---|
| 1k | 2,1 | 0,03 |
| 10k | 21 | 0,03 |
| 100k | 213 (x4: 910) | 0,09 (x4: 0,53) |

Quét tuyến tính chỉ đáng kể từ khoảng 100k điểm. Bisect vẫn là lựa chọn đúng vì rẻ và đơn giản, nhưng **không phải** nguồn tăng tốc chính ở cỡ dữ liệu thường gặp.

### 2.5 Một `<path>` và N phần tử **[ĐO]**

Mount, tổng ms (n = 12 mỗi vòng):

| Cách vẽ | 1k x1 | 5k x1 | 10k x1 | 1k x4 | 5k x4 | 10k x4 |
|---|---|---|---|---|---|---|
| 1 `<path>` line | 2,9 | 2,4 | 2,4 | 2,9 | 6,3 | 9,3 |
| N `<circle>` | 9,1 | 21,3 | 41,1 | 19,5 | 87,7 | **178** |
| N `<circle>`, mỗi dot một component | 10,5 | 24,0 | 44,4 | 21,5 | 97,6 | 198 |
| N `<rect>` | 9,8 | 23,4 | 45,1 | 22,0 | 98,5 | 200 |
| N dot gộp vào 1 `<path>` | 3,5 | 4,3 | 6,1 | 4,7 | 13,8 | **25,3** |
| Canvas | 2,4 | 2,9 | 3,3 | 3,0 | 7,5 | 13,2 |

p95 của N `<circle>`: 11,5 / 25,3 / 47,5 ms (x1) và 25 / 97 / 195 ms (x4).

Chi phí vẽ lại khi cursor di chuyển trên nền dot (tổng ms, n = 80 mỗi vòng):

| Nền | 1k x1 | 10k x1 | 10k x4 |
|---|---|---|---|
| N `<circle>` | 1,27 | 2,42 | 8,9 |
| 1 `<path>` gộp | 0,48 | **0,26** | **0,57** |
| Canvas + SVG phủ trên | 0,56 | 0,56 | 0,62 |

- Bọc mỗi dot trong một component chỉ tốn thêm khoảng 8–15%. Có thể ưu tiên code rõ ràng.
- Gộp dot rẻ hơn khoảng 7 lần khi mount ở 10k và làm hover gần như miễn phí. Canvas chỉ nhanh hơn path gộp khoảng 2 lần khi mount, không nhanh hơn khi hover.

### 2.6 Đọc layout trong handler **[ĐO]**

Kịch bản **cố ý xấu nhất**: trang có thêm khối 3000 dòng bị code khác làm bẩn layout trước mỗi event.

| Cách lấy rect | 1 event/frame x1 | 4 event/frame x1 | 4 event/frame x4 |
|---|---|---|---|
| Đọc trong handler (như Recharts) | 6,7 | **23,4** | **100** |
| Đọc một lần, đầu rAF, trước khi ghi | 6,2 | 6,4 | 28,5 |
| Cache dài hạn | 6,4 | 6,9 | 28,4 |

- Với **một** event mỗi frame, không có khác biệt đáng kể.
- Khi trang tĩnh, chỉ chart tự đổi tooltip, cũng không thấy khác biệt rõ.
- Lợi ích chỉ xuất hiện khi có nhiều event trong một frame **và** layout bị bẩn giữa các event. Trình duyệt hiện đại thường gộp `pointermove` theo frame, nên đây là **bảo hiểm cho đuôi xấu**, không phải tăng tốc hằng ngày.

Recharts đọc `getBoundingClientRect` và `offsetWidth` ở **mỗi** `mousemove`, trước khi throttle bằng rAF (`state/mouseEventsMiddleware.ts:115`, `util/getRelativeCoordinate.ts:67-79`) **[ĐỌC MÃ]**.

### 2.7 Animation khi đổi data **[ĐO]**

Path, tổng mỗi frame, ms (n = 75 mỗi vòng):

| Cách | 1k x1 | 10k x1 | 1k x4 | 10k x4 |
|---|---|---|---|---|
| Object mới mỗi điểm + `d3-shape` | 1,18, p95 1,44 | 3,45, p95 4,97 | 1,4 | 6,7, p95 8,3 |
| `Float64Array` + tự ghép chuỗi | 0,60, p95 1,24 | 3,39, p95 4,51 | 1,2 | 5,3, p95 6,4 |
| 10k giảm còn 1000 điểm bằng LTTB | | 0,51, p95 1,29 | | **1,2**, p95 1,8 |
| Reveal bằng `clipPath` | 0,61 | 0,35 | 0,66 | 0,62 |
| Reveal bằng `stroke-dasharray` + `pathLength="1"` | 0,46 | 0,30 | 0,45 | 0,49 |

Mọi cách trên giữ 60 fps, không có frame trễ (> 20 ms), kể cả x4. `getTotalLength()` ở 10k điểm: 0,28 ms (x1), 1,2 ms (x4). Recharts gọi hàm này ở mỗi lần render `Line` (`cartesian/Line.tsx:750`) **[ĐỌC MÃ]**.

Ghi qua Svelte reactive và ghi attribute trực tiếp, tổng mỗi frame, ms (n = 60 mỗi vòng):

| | Reactive x1 | Trực tiếp x1 | Reactive x4 | Trực tiếp x4 |
|---|---|---|---|---|
| Line 1k | 1,23 | 1,19 | 1,6 | 1,8 |
| Line 10k | 3,99 | 4,04 | 6,6 | 6,7 |
| Bar 100 | 2,48 | 2,25 | 3,4 | 3,0 |
| Bar 1000 | 3,63 | 3,85 | 12,4 | 10,1 |
| Bar 5000 | 13,5 | 11,1 | **67,9** | **54,7** |

- **Với line, hai cách bằng nhau.** Với nhiều bar, ghi trực tiếp nhanh hơn khoảng 20% ở x4. Quyết định D1 của 03 (ticker ghi thẳng attribute) vẫn hợp lý vì SSR và ngắt giữa chừng, nhưng **không nên biện minh bằng hiệu năng**.
- 5000 bar ở x4 không cách nào kịp frame (khoảng 15 fps). Phải tắt animation, không phải tối ưu nó.
- Typed array là tối ưu phụ (ở 10k: nhanh hơn khoảng 20% ở x4, không khác ở x1). Giảm số điểm mới là tối ưu chính.

---

## 3. Performance budget

Budget là **mục tiêu tự đặt [ƯỚC LƯỢNG]**, chọn giữa cận dưới của prototype và số của Recharts, chừa chỗ cho tính năng còn thiếu. Xem lại sau alpha đầu tiên. Áp dụng cho chart ở mục 2.1, trên máy tham chiếu ở mục 1.

### 3.1 Thời gian (trung vị, tổng main thread)

| Hạng mục | Budget x1 | Budget x4 | Prototype x1 / x4 | Recharts x1 / x4 |
|---|---|---|---|---|
| Mount 1k, không dot | ≤ 6 ms | ≤ 25 ms | 1,6 / 5,1 | 14,3 / 59 |
| Mount 1k, có dot | ≤ 12 ms | ≤ 45 ms | 6,4 / 22,9 | 28,3 / 113 |
| Mount 10k, không dot | ≤ 15 ms | ≤ 50 ms | 3,4 / 12,5 | 205 / 962 |
| Mount 10k, dot gộp | ≤ 25 ms | ≤ 80 ms | chưa đo nguyên chart | 328 / 1491 (N `<circle>`) |
| Hover 1k và 10k, không dot hoặc dot gộp | ≤ 1,3 ms | ≤ 4 ms | 0,6 / 1,4–1,8 | 1,3–1,7 / 4,1–5,5 |
| Hover, p95, cùng điều kiện | ≤ 2 ms | ≤ 6 ms | 0,9–1,1 / 2,5–3,5 | 1,6–2,0 / 5,9–7,1 |
| Animation frame, line 1k | ≤ 2 ms | ≤ 4 ms | 1,2 / 1,4–1,8 | 3,0 / 5,1 |
| Animation frame, line 10k | ≤ 5 ms | ≤ 8 ms | 3,5–4,0 / 6,7 | 7,6 / 32,2 |

Mức 8 ms cho animation ở x4 được chọn để chart dùng không quá nửa một frame 60 Hz. Trang còn việc khác và raster chưa được tính.

### 3.2 Bundle gzip, không kể Svelte runtime

| Fixture | Budget | Mốc đã đo |
|---|---|---|
| `LineChart` + `Line` | **≤ 45 KB** | Recharts 106,7 KB |
| Thường gặp (+ trục, grid, tooltip, legend, responsive) | **≤ 60 KB** | Recharts 130,9 KB, prototype 16,3 KB (thiếu tính năng) |

Cơ sở **[ƯỚC LƯỢNG]**: `d3-scale` 11,8 KB, `d3-shape` 5,1 KB, `decimal.js-light` 6,0 KB (số đo ở 03, mục 3), khoảng 23 KB cho dependency; phần còn lại cho code của ta. Đo bằng Vite trong CI sẽ hơi khác esbuild. CI ở 04 báo brotli; ngưỡng tương ứng khoảng 38 và 51 KB.

---

## 4. Quy tắc cho người viết code

### 4.1 State và dữ liệu

- **R1. Dữ liệu và hình học dùng `$state.raw`** và object bất biến. Không dùng `$state` cho mảng điểm, tick, layout.
- **R2. Người dùng có thể truyền vào mảng `$state` của họ.** Phải chạy đúng, kể cả khi họ `push`. Đọc mỗi `dataKey` **một lần** thành mảng số thường trong một `$derived`; mọi bước sau chỉ đọc mảng đó. Như vậy chi phí proxy chỉ trả một lần. Docs khuyên dùng `$state.raw` từ khoảng 1000 điểm.
- **R3. `$derived` tách theo tầng**: data → domain → scale → points → path. Không gộp thành một "model". Hình học không được đọc bất kỳ state tương tác nào.
- **R4. Vòng lặp `for`** cho min/max. Cấm `Math.min(...arr)`, vì mảng lớn làm tràn stack.

### 4.2 Hover

- **R5. Handler chỉ lưu `clientX/clientY`** và đặt một rAF nếu chưa có. Không tính, không đọc layout, không ghi state trong handler.
- **R6. Trong rAF: đọc trước, ghi sau.** Đọc rect của container một lần, tính index, rồi mới ghi state. **Không cache rect dài hạn**: scroll, transform hay layout của trang cha làm nó cũ, còn tốc độ thì như nhau (mục 2.6). Điểm này **thay** cho đề xuất "cache rồi xoá khi scroll/resize" ở 02, mục 4.3.
- **R7. `pointerleave`, `pointercancel` và unmount phải huỷ rAF đang chờ**, nếu không tooltip hiện lại sau khi đã rời chart.
- **R8. Tìm index:** trục category đều thì tính thẳng bằng phép chia; còn lại bisect trên mảng toạ độ đã sắp. Giữ nguyên quy tắc biên của `calculateActiveTickIndex` (điểm giữa thuộc tick trước, trục đảo, trục góc quay vòng) và test đối chiếu với bản gốc. Không bisect trên toạ độ chưa sắp.
- **R9. Chỉ ghi khi đổi.** Index là giá trị nguyên thuỷ; toạ độ so sánh từng trường.
- **R10. Active dot, cursor, active bar là overlay riêng.** Cấm `active === i` trong `{#each}` của mark.
- **R11. Tooltip di chuyển bằng `transform`.** Kích thước lấy từ `ResizeObserver`, không đo mỗi lần hover. Không đặt `will-change` cố định.

### 4.3 Vẽ

- **R12. Một series là một `<path>`.** Không tách theo điểm.
- **R13. Dot mặc định:** tới 1000 điểm dùng N `<circle>` như Recharts. Trên 1000 điểm thì gộp vào một `<path>`, **chỉ khi** người dùng không truyền snippet, handler hay props riêng cho dot. Điều này làm DOM khác Recharts (mất `.recharts-line-dot` từng điểm), nên cần prop để ép kiểu cũ và phải ghi trong bảng khác biệt có chủ ý. **Cần chốt với chủ dự án.**
- **R14. `{#each}` có key**, key theo index với mark (03, D8), theo id với series và tick. Không tạo object mới cho item không đổi. Chi phí keyed so với unkeyed chưa đo.
- **R15. Chuỗi path làm tròn** ở một hàm chung. Số chữ số phải khớp test parity (03, R3).

### 4.4 Trục và đo chữ

- **R16. Giảm số nhãn cần đo trước khi nghĩ đến đo nhanh hơn.** Sau khi hiện một nhãn, lọc các ứng viên bằng cận dưới của bề rộng (ví dụ `measureText`), chỉ đo DOM những ứng viên sát biên. Mục tiêu: **≤ 200 lần đo DOM cho 10k category**, so với khoảng 17.000 của Recharts. Danh sách tick hiện ra phải giống hệt Recharts, kiểm bằng test đối chiếu. Thuật toán này là **[ƯỚC LƯỢNG]**, chưa viết thử; nên làm spike sớm vì đây là phần lợi lớn nhất.
- **R17. Phần còn lại đo theo lô** (03, D7). Không ghi rồi đọc xen kẽ. Cache phải lớn hơn số chuỗi của một trục.

### 4.5 Kích thước

- **R18. Một `ResizeObserver` dùng chung** cho cả module, map phần tử sang callback. Bỏ qua thay đổi không đổi pixel nguyên. Gộp cập nhật vào một rAF. Lợi ích so với mỗi chart một observer **chưa đo**; lý do chọn là gộp cập nhật và dọn dẹp ở một chỗ.
- Unmount phải `unobserve`, rồi `disconnect` khi hết phần tử.

### 4.6 Animation

- **R19. Reveal của line dùng `pathLength="1"` + `stroke-dasharray`**, tránh `getTotalLength()`. Cần kiểm lại khi người dùng tự đặt `strokeDasharray`: khi đó dùng `clipPath`.
- **R20. `isAnimationActive="auto"` tự tắt** khi chart có hơn 1000 phần tử riêng lẻ hoặc line trên 10.000 điểm, khi `prefers-reduced-motion`, và khi hydrate. Người dùng đặt `true` thì vẫn chạy.
- **R21. Một ticker rAF chung**; tab ẩn hoặc chart unmount thì không còn job.

### 4.7 Dữ liệu lớn: LTTB và Canvas

| Cỡ dữ liệu mỗi series | Cách làm |
|---|---|
| ≤ 1k | Mặc định, giống Recharts |
| 1k–10k | Path đầy đủ; dot gộp (R13); animation tự quyết định (R20) |
| > 10k | Khuyên bật `decimate="lttb"`, khoảng 2 điểm mỗi pixel bề rộng |
| ≥ 100k | `decimate` hoặc giảm mẫu ở server. Riêng tính path đã mất khoảng 26 ms ở x1 |

- **LTTB là tuỳ chọn, mặc định tắt**, vì nó thay đổi hình được vẽ. Chỉ áp dụng cho chuỗi path; domain, tooltip, active dot, bảng accessibility vẫn dùng dữ liệu gốc.
- Chạy theo từng đoạn liền nhau để giữ khoảng trống `null`. Với stack, mọi series phải chọn **cùng** tập index. Khi animate, chọn index một lần rồi giữ nguyên tới hết animation.
- Thời gian chạy của chính LTTB và sai lệch hình ảnh chưa đo riêng.
- **Canvas: không làm ở v1.** Path gộp đã đủ cho 10k điểm (25 ms ở x4) mà vẫn giữ SSR, CSS, export SVG. Xem lại khi có nhu cầu thật từ khoảng 20.000 mark **khác màu hoặc khác kích thước** (Scatter, heatmap), trường hợp không gộp thành một path được. Ngưỡng 20.000 là **[ƯỚC LƯỢNG]**. Nếu làm: chỉ thay lớp mark, trục và tooltip vẫn là SVG/HTML.

---

## 5. Giữ budget trong CI

Runner dùng chung nhiễu hơn máy này nhiều, mà ngay máy này đã có lúc lệch 2,2 lần chỉ vì loại core. Vì vậy **không chặn PR bằng số ms**.

### 5.1 Mỗi PR, chặn merge: bộ đếm xác định

Chạy trong lane `browser` (04, mục 3.1), không phụ thuộc tốc độ máy:

| Kiểm tra | Ngưỡng |
|---|---|
| 100 lần hover: số lần tính lại domain, scale, points, path | **0** |
| 100 lần hover trong cùng một index: số lần chạy nội dung tooltip | ≤ 1 |
| Một lần hover: số node bị `MutationObserver` ghi nhận, chart 1k và 10k điểm | bằng nhau |
| 10 `pointermove` trong một frame: số lần đọc rect / số lần cập nhật | 1 / 1, và 0 lần đọc trong handler |
| Mount 10k category: số lần đo chữ bằng DOM | ≤ 200 |
| Đổi `stroke`: số lần tính lại hình học | 0 |
| 20 chart: số `ResizeObserver`, số vòng rAF khi đang animate | 1 / 1 |
| Sau unmount, kể cả giữa animation: rAF, observer, listener còn lại | 0 |
| Bundle theo từng fixture ở 3.2 | không vượt budget; tăng quá 5% phải giải trình (04, mục 3.3) |
| Có dữ liệu `$state` proxy: số lần đọc mỗi phần tử | 1 cho mỗi `dataKey` |

### 5.2 Nightly và trước release: thời gian

- Chạy svelcharts và **Recharts 3.11.3 trong cùng một job, xen kẽ, cùng harness**, ở x4. Lưu cả ms lẫn **tỉ lệ svelcharts / Recharts**. Tỉ lệ ít phụ thuộc máy hơn.
- Ba vòng, mỗi vòng một trình duyệt mới, lấy trung vị của ba trung vị.
- Báo lỗi khi tỉ lệ xấu đi **trên 25% với mount và animation 10k, trên 50% với hover** so với baseline, **và** khoảng min–max của ba vòng không chồng lên baseline. Báo hai đêm liên tiếp mới mở issue. Lý do hai mức: ở x4, khoảng min–max giữa ba vòng thường dưới 15% với giá trị trên khoảng 5 ms, nhưng **tới 49%** với hover dưới 5 ms **[ĐO]**. Hover vì vậy chủ yếu dựa vào bộ đếm ở 5.1.
- Số tuyệt đối ở 3.1 chỉ kiểm trên **một máy cố định**, trước release, có ghim core nếu CPU lai.
- Ghi kèm phiên bản trình duyệt, model CPU, tải máy. Đổi máy hoặc đổi major của Chrome thì lập baseline mới.

### 5.3 Harness

Chuyển prototype thành `bench/` trong repo ở phase 0. Code hiện nằm ở `research/exp-perf` (`run.mjs`, `src/`, `results/`, `agg.mjs`).

Ba lỗi đo cần tránh lặp lại: chỉ đo lúc tạo state (2.3); chỉ đo script, bỏ qua style/layout/paint (jsdom luôn mắc lỗi này); đo khi máy bận hoặc bị xếp vào E-core.

---

## 6. Giới hạn của số đo

- Chỉ **Chrome trên một máy desktop mạnh**. Firefox, Safari, điện thoại thật: chưa đo.
- x4 chỉ làm chậm CPU của main thread. Nó không mô phỏng GPU yếu, bộ nhớ ít hay màn hình DPR cao.
- Không đo raster và GPU riêng. Nếu chúng quá tải thì chỉ thấy gián tiếp qua khoảng cách frame, và chỉ ở bench animation. Canvas và path gộp có thể tốn raster hơn số ở 2.5.
- Event là event tổng hợp (`dispatchEvent`), không qua đường input thật. Đây không phải INP.
- Prototype thiếu nhiều tính năng nên tỉ lệ so với Recharts **sẽ giảm** ở bản thật.
- Chỉ đo `LineChart` một series, cùng các thử nghiệm dot, bar rời. Pie, Sankey, Treemap, nhiều series, nhiều chart trên một trang: chưa đo.
- Bench đo `$state` (2.3) chỉ chạy ở x1.
- So sánh animation với Recharts là gần đúng: Recharts chạy easing và thời lượng thật, prototype đặt tiến độ theo từng frame.

## 7. Việc cần làm sớm

1. Spike R16 (giảm số lần đo chữ), kèm test đối chiếu tick với Recharts. Đây là phần lợi lớn nhất và cũng rủi ro nhất cho parity.
2. Chốt R13: có cho dot tự gộp thành một path từ 1000 điểm không.
3. Đưa harness vào repo và bật bộ đếm ở 5.1 ngay từ `LineChart` đầu tiên.
4. Đo lại toàn bộ mục 2.1 ở alpha đầu tiên, trên Firefox, WebKit và một điện thoại Android tầm trung, rồi sửa budget theo số thật.
