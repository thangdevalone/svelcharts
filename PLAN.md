# svelcharts: kế hoạch port Recharts sang Svelte 5

Ngày lập: 2026-12-22. Bản gốc để đối chiếu: **Recharts 3.11.3** (MIT, commit `c4491f1`), cố định cho tới 1.0.

## 1. Mục tiêu

- Đủ chart và tính năng công khai của Recharts 3.11.3, cùng tên component, cùng props, cùng giao diện mặc định.
- Viết hoàn toàn bằng Svelte 5 runes. Không React, không Redux.
- Mượt hơn Recharts khi di chuột và khi data lớn. Render được SVG đầy đủ trên server.

```svelte
<LineChart {data} width={600} height={300}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="name" />
  <YAxis />
  <Tooltip />
  <Legend />
  <Line type="monotone" dataKey="uv" stroke="#8884d8" />
</LineChart>
```

**Không làm:** zoom (có trong source Recharts nhưng chưa export và chưa có gì gọi tới), `Customized`, các API đã deprecated khác ở [01, mục 4](docs/plan/01-api-parity.md).

**Vì sao không dùng LayerChart:** nó đã tốt và phổ biến trong cộng đồng Svelte. svelcharts chỉ có lý do tồn tại nếu giữ được cả ba điểm: chuyển code từ Recharts gần như không phải học lại, bàn phím và screen reader có sẵn, độ khớp với Recharts được chứng minh bằng test.

## 2. Phạm vi

110 export giá trị và 197 export kiểu. Bảng đầy đủ kèm giá trị mặc định: [01-api-parity.md](docs/plan/01-api-parity.md).

| Nhóm | Gồm |
|---|---|
| Chart (12) | Line, Area, Bar, Composed, Scatter, Pie, Radar, RadialBar, Funnel, Treemap, Sankey, Sunburst |
| Cartesian | XAxis, YAxis, ZAxis, CartesianGrid, Line, Area, Bar, BarStack, Scatter, Funnel, ErrorBar, Brush, ReferenceLine/Area/Dot |
| Polar | Pie, Radar, RadialBar, PolarGrid, PolarAngleAxis, PolarRadiusAxis |
| Dùng chung | ResponsiveContainer, Tooltip, Legend, Label, LabelList, Text, 8 shape, 24 hook, theme sáng/tối/auto, gradient và pattern |

## 3. Quyết định kỹ thuật

| # | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| 1 | Mỗi chart một `ChartState`: input là `$state.raw`, còn lại là `$derived` | Thay Redux + reselect; chỉ tính lại đúng phần đổi | Prototype |
| 2 | Render hai pha: con **đăng ký** trước, gốc chart **vẽ** theo lớp z-index sau | Giải quyết cùng lúc SSR, thứ tự và z-index | Prototype, đã chạy lại |
| 3 | Trên server chạy thêm một lượt thu thập trước khi vẽ | Lưới nằm trước trục trong DOM nhưng cần thông tin của trục | HTML trước và sau hydrate giống hệt |
| 4 | Thứ tự series theo vị trí trong tài liệu, kể cả khi `{#if}` bật/tắt | Stack, cột và legend không bị xáo trộn | Prototype, đã chạy lại |
| 5 | Hàm toán giữ nguyên tên, chữ ký, đường dẫn của Recharts, đặt trong `core/` không có rune | Dùng lại được test gốc | Đếm trên 388 file test |
| 6 | Animation: một vòng `requestAnimationFrame` chung, mỗi frame cập nhật một state; hết animation thì state rỗng và template vẽ thẳng hình cuối | Ngắt giữa chừng liền mạch; SSR không cần JS. Không phải vì tốc độ: với line hai cách bằng nhau, chỉ lợi khoảng 20% khi có hơn 1.000 cột trên máy yếu | Prototype trên Chrome |
| 7 | Phần tử active (dot, cột, cursor) là lớp phủ riêng | Phần JS của hover không tăng theo số điểm (hàng nghìn dot vẫn tốn thời gian trình duyệt vẽ) | 1000 lần di chuột: 0 lần tính lại scale/điểm |
| 8 | Prop nhận hàm vẽ (`shape`, `dot`, `label`, `content`...) chỉ nhận **snippet** | Svelte không phân biệt được snippet với hàm thường lúc chạy | Đọc mã biên dịch |
| 9 | Giao diện mặc định là bộ màu Recharts hiện khi chưa cấu hình theme; theme sáng/tối bật qua provider | Đúng yêu cầu "giao diện tương tự" và so ảnh trực tiếp được | Đọc source |
| 10 | Workspace pnpm, publish **một** package, chỉ ESM | Đơn giản, tree-shaking tốt | |

Chi tiết: [02-architecture.md](docs/plan/02-architecture.md), [03-rendering-animation.md](docs/plan/03-rendering-animation.md).

### Chỗ các phụ lục khác nhau, chốt như sau

| Vấn đề | Chốt |
|---|---|
| Nhận biết đang hydrate | Kiểm tra `id` của svg chart đã có trong DOM (02). Không đọc tiền tố `s`/`c` của `$props.id()` (03), vì đó là chi tiết nội bộ của Svelte |
| Bản Svelte tối thiểu | Bắt đầu `^5.63.0`. Hạ xuống khi CI xanh ở bản thấp hơn, không bao giờ dưới 5.55.7 (bản vá XSS khi SSR) |
| `es-toolkit` | Giữ trong lúc port `core/`, thay bằng hàm tự viết trước beta khi test đã xanh |
| Zoom | Bỏ, cả phần code trong bản đồ module của 02. Test liên quan ghi `dropped` |
| Hook | Trả object có `.current` (01), không trả hàm getter (02) |
| `Cell` | Có bản tương thích mỏng ở giai đoạn 5, vì rất nhiều code Recharts đang dùng; tài liệu hướng sang `fill` trong data |
| Portal | Tooltip và Legend mặc định không dùng portal; prop `portal` vẫn có, chỉ chạy phía client |
| Bar, Scatter, Radar, RadialBar không có `fill` | Giữ màu đen như Recharts để khớp; cảnh báo ở chế độ dev |

### Bộ công cụ

svelte 5.63, vite 8.4, vitest 5.1, vite-plugin-svelte 7.4, kit 3.6 (docs), `@sveltejs/package` 3.0.3, TypeScript 6.0.3 (typescript-eslint chưa nhận bản 7). Các bản này khớp yêu cầu phiên bản của nhau, nhưng chưa cài thử cùng nhau.

Dependency khi phát hành: `d3-shape`, `es-toolkit`, `esm-env`.

## 4. Lộ trình

Mỗi giai đoạn chỉ xong khi đạt cột "Điều kiện qua". **Hiện tại: xong giai đoạn 0 đến 6, có trang giới thiệu và tài liệu (`apps/docs`, chạy ở https://svelcharts.modern-ui.org, tự cập nhật khi đẩy lên `main`). Tiếp theo: giai đoạn 7.** Đã phát hành 0.8.0.

| GĐ | Nội dung | Điều kiện qua |
|---|---|---|
| **0. Nền** | Workspace, build, lint, CI; bộ so sánh dựng cùng một chart bằng Recharts thật và svelcharts; chuyển thí nghiệm trong `research/` thành test và benchmark | Component mẫu: build, đóng gói, cài vào app SvelteKit, SSR và hydrate không cảnh báo |
| **1. Toán** | `core/`: scale, nice ticks, domain, stack, polar, `getTicks`, easing, `matchBy`, các hàm `compute*` | Test logic thuần của Recharts xanh, trừ phần zoom |
| **2. LineChart trọn vẹn** | `ChartState`, lớp vẽ, engine animation, đo chữ, trục, lưới, Line, Tooltip, Legend, ResponsiveContainer, chuột và bàn phím cơ bản | **Cổng quyết định.** Khớp Recharts ≤ 0,01px, SSR đúng, đạt ngân sách hiệu năng. Không đạt thì sửa kiến trúc trước khi đi tiếp |
| **3. Cartesian** | Bar, BarStack, Area, Composed, Scatter, ZAxis, Label, LabelList, Reference*, ErrorBar | Mọi component có fixture so sánh. Bản `0.1.0-alpha` |
| **4. Tương tác** | Brush và panorama, đồng bộ `syncId`, touch, bàn phím đầy đủ, các hook | Test tương tác trên Chromium; không rò listener/observer |
| **5. Polar, theme** | Pie, Radar, RadialBar, trục polar; theme, gradient, pattern; `Cell` tương thích | Như GĐ 3, thêm so ảnh theme sáng/tối |
| **6. Chart đặc biệt** | Funnel, Treemap, Sankey, Sunburst | Đủ 110 export, trừ các mục bỏ có lý do. Bản beta |
| **7. Lên 1.0** | Docs, trang "Chuyển từ Recharts", Firefox/Safari, test screen reader bằng tay, test rò bộ nhớ dài | Danh sách ở [04, mục 6.4](docs/plan/04-quality-release.md) |

**Ghi nhận từ giai đoạn 7, phần dung lượng, bộ nhớ, nhãn và màu (2026-12-23)**

- **Dung lượng gzip:** 46,0 KB (tối thiểu, mục tiêu 45) và 59,7 KB (thường gặp, mục tiêu 60), giảm từ 59,9 và 73,4 KB. Bỏ `d3-scale` và `decimal.js-light`, thay bằng `d3Scales.ts` và `Decimal.ts`. Hai file này được so với bản gốc trên hàng chục nghìn số ngẫu nhiên. Xem dung lượng theo từng module: `node packages/parity/bench/modules.mjs LineChart Line`.
- **Khác bản gốc của d3:** `decimal.js-light` cắt bớt chữ số thừa chứ không làm tròn, dù tài liệu nói làm tròn. `Decimal.ts` làm theo như vậy.
- **Bộ nhớ:** `memory.spec.ts` gọi bộ dọn rác thật của Chrome. Gỡ chart thì không còn gì ở lại; data mới liên tục thì không tích tụ. Svelte tự giữ một giá trị cuối cùng tính lúc dọn dẹp, cho tới lần dọn sau; test phải tính tới điều này.
- **Nền nhãn, gradient, pattern:** khớp Recharts ở 758 hình. Phép so nay đọc cả nội dung của gradient và pattern.
- **Chưa có:** gradient và pattern cho `Treemap`, `Sankey`, `SunburstChart`, lưới và vùng tham chiếu; `textPath` của `Text`.

**Ghi nhận từ giai đoạn 7, phần trình duyệt (2026-12-23)**

- **Firefox và WebKit:** 147 test thư viện, 710 phép so với Recharts và 84 trang web đều qua trên cả hai, không phải sửa gì trong cách vẽ. CI chạy cả hai cho mỗi PR.
- **Lỗi tìm được khi vuốt như trên điện thoại:** vuốt ngang qua chart làm Chrome trên Android quay lại trang trước. Chart có tooltip giờ đặt `touch-action: pan-y pinch-zoom`, trừ khi nằm trong khung phải cuộn ngang. Tay nắm của `Brush` bắt được khi ngón tay chạm gần đó.
- **Còn lại của giai đoạn 7:** điện thoại thật và trình đọc màn hình, cần người thử.

**Ghi nhận từ giai đoạn 5 và 6 (2026-12-22)**

- **Xong:** `PieChart`, `RadarChart`, `RadialBarChart` cùng trục và lưới tròn; `FunnelChart`, `Treemap`, `Sankey`, `SunburstChart`; `Cell`; `shape` cho `Line` và `Area`; theme sáng, tối, tự động và `rounded` (bo góc, không có trong Recharts).
- **Khớp Recharts:** 709 hình, gần như mỗi kiểu chart được so cả khi không có theme lẫn trong `lightTheme`.
- **Dung lượng gzip:** 59,9 KB (tối thiểu) và 73,4 KB (thường gặp). **Xa mục tiêu 45 và 60 KB hơn trước.** `LineChart` không kéo theo code của chart tròn; phần tăng thêm chủ yếu là theme. Phải xử lý trước beta.
- **Lỗi đã sửa:** series, trục hoặc phần khác thay chỗ nhau trong cùng một lần cập nhật thì cái mới bị mất. Teardown của effect đọc state cũ, nên `Registry` giữ thêm bản sao thường của các danh sách. Lỗi có trong 0.0.2.
- **Chưa có:** nền của nhãn, gradient và pattern trong theme, `inactiveShape` (Recharts đã bỏ), sự kiện trên `Cell`.
- **Chưa kiểm kỹ:** `autoTheme`, và `darkTheme` chưa so với Recharts.

**Ghi nhận từ giai đoạn 4 (2026-12-22)**

- **Xong:** `Brush` kèm bản thu nhỏ bên trong, `syncId` và `syncMethod`, tooltip theo ngón tay, 21 hook, `ZIndexLayer`, `DefaultZIndexes`, `getNiceTickValues`, `getRelativeCoordinate`.
- **Chart thu nhỏ có state riêng** và mượn thiết lập trục của chart chính. Đơn giản hơn cờ `isPanorama` xuyên suốt của Recharts, và không trộn series của hai chart.
- **Bẫy SSR:** component đọc chart ngay trong markup (hook, `Brush`) chạy cả ở lượt thu thập. Derived trên server chỉ tính một lần, nên ở lượt đó chúng phải đọc chart nháp (`getChartInPlace`). Component cần hình của series thì phải vẽ qua view.
- **Khác Recharts có chủ ý:** kéo bằng Pointer Events thay cho cặp chuột và chạm, nên không có `leaveTimeOut`; thả tay thì tay nắm về đúng điểm dữ liệu; data dài thêm vẫn giữ phần cuối trong khung; `useCartesianScale` trả về giữa cột, không phải mép; không có `throttleDelay`.
- **Chưa thử** trên điện thoại thật. Chạm mới được test bằng sự kiện giả lập trong Chrome.

**Ghi nhận từ giai đoạn 3 (2026-12-22)**

- **Xong:** `BarChart`, `AreaChart`, `ScatterChart`, `ComposedChart`; `Bar`, `BarStack`, `Area`, `Scatter`, `ZAxis`; `Label`, `LabelList`, `ReferenceLine`, `ReferenceArea`, `ReferenceDot`, `ErrorBar`, `Rectangle`; tiêu đề trục (prop `label`), tooltip theo từng cột (`shared={false}`).
- **Khớp Recharts:** 166 cấu hình, gồm 160 chart, khớp hình học trong 0,01px. Vùng cắt (`clipPath`) không nằm trong phép so này, được test riêng.
- **Chưa có:** nền và `textPath` của `Text`, prop `shape` của `Line` và `Area`, animation riêng của `Rectangle`, vị trí nhãn cho chart tròn. Làm ở giai đoạn 5. `Cell` ở giai đoạn 5; tạm thay bằng `fill` trong data.
- **Khác Recharts có chủ ý:** dot của `Line` theo thứ tự trong mã, không luôn nằm trên `Scatter`; `activeShape` chỉ đổi điểm đang trỏ, không đổi điểm cùng số thứ tự của nhóm khác; `<Label>` nhận chữ qua `value`.
- **Dung lượng gzip:** 56,7 KB (tối thiểu) và 69,8 KB (thường gặp), tăng khoảng 4 KB vì mọi series đều kéo theo `LabelList`. Xử lý cùng mục dung lượng trước beta.

**Ghi nhận từ giai đoạn 2 (2026-12-22): qua cổng**

- **Khớp Recharts:** 52 cấu hình, gồm 46 của `LineChart`, khớp hình học trong 0,01px.
- **SSR:** chart đầy đủ trên server, hydrate không cảnh báo, không chạy lại hiệu ứng vào.
- **Tốc độ** (production, Chrome, thời gian main thread, so với Recharts chạy cùng lúc): mount 10.000 điểm 46 so với 491 ms, mount 1.000 điểm 17 so với 45 ms, hover 2,4 so với 4,2 ms. Chạy lại bằng `pnpm --filter @svelcharts/parity bench`.
- **Dung lượng gzip:** 51,9 KB so với 95,2 KB (tối thiểu), 66,5 KB so với 117,7 KB (thường gặp). **Chưa đạt** mục tiêu 45 và 60 KB; phần còn lại chủ yếu nằm ở `es-toolkit` và `decimal.js-light`, xử lý trước beta.
- **Đo chữ:** tối đa 200 lần cho 10.000 nhãn thay vì khoảng 17.000, kết quả chọn nhãn giống hệt. Cận dưới bằng canvas chỉ dùng cho chữ Latin.
- **Animation đổi cách làm:** cập nhật qua state thay vì ghi thẳng attribute, vì với đường hai cách nhanh như nhau mà cách này không thể để lại hình sai khi bị ngắt.
- **Khác Recharts có chủ ý:** đổi kích thước khung thì đường bám theo ngay, không chạy animation; `scale="time"` cần `registerScale`; `horizontal`/`vertical` của lưới nhận object thuộc tính (Recharts bỏ qua object này).
- **Chưa có:** nhãn trục (prop `label`), nền và `textPath` của `Text`, các hook, touch. Làm ở giai đoạn 3 và 4.

**Ghi nhận từ giai đoạn 1 (2026-12-22)**

- `core/` có khoảng 13.000 dòng, trích theo từng khai báo từ mã Recharts nên giữ nguyên tên, chữ ký và đường dẫn. React chỉ xuất hiện ở kiểu dữ liệu, đã thay bằng kiểu trung tính trong `core/platform.ts`.
- 59 file test gốc chạy ở đây. Hai case dựa vào việc jsdom không có layout được thay bằng test trên phần tử thật.
- Các hàm `compute*` không có test riêng trong Recharts, nên được so với mã Recharts đã phát hành trên 400 bộ dữ liệu ngẫu nhiên mỗi hàm.
- `packages/parity/port-map.json` ghi trạng thái của đủ 388 file test. CI báo lỗi nếu bảng lệch với thực tế.
- Khác bản gốc: `Math.min(...mảng)` thay bằng vòng lặp để không tràn bộ nhớ với data lớn; không dùng `process.env`.
- Chưa có: `computeNode` của Treemap và layout Sunburst chưa được so ngẫu nhiên, làm ở giai đoạn 6. Các thân selector vô danh (offset, vị trí trục...) tách ra ở giai đoạn 2.

**Ghi nhận từ giai đoạn 0 (2026-12-22)**

- Kiến trúc đăng ký và vẽ theo lớp chạy đúng trên Chrome thật, Vite, Vitest và SvelteKit 3 (dev lẫn production), không chỉ trên jsdom.
- `svelte-package` thay import ánh xạ `#collect` bằng bản server cho mọi phía. Phải lồng điều kiện `default` thêm một cấp trong `package.json` và khai kiểu tường minh; `test:consumer` canh lỗi này.
- HTML server và mã client phải cùng bật hoặc cùng tắt HMR, nếu không hydrate sẽ lệch. Chỉ ảnh hưởng cách dựng test.
- Bộ so sánh chạy Recharts thật trong mỗi lần test (khoảng 3 giây). Chỉ lưu sẵn kết quả khi nó chậm đi đáng kể.
- Dời sang giai đoạn 2, khi có `LineChart` thật để đo: benchmark, giới hạn dung lượng gói, so ảnh.

- Giai đoạn 0 đến 2 phải làm tuần tự. Sau cổng ở giai đoạn 2, giai đoạn 3, 5 và 6 chạm file khác nhau nên chia cho nhiều agent làm song song được.
- Engine animation nằm ở giai đoạn 2, không để sau, vì nó quyết định cấu trúc template của mọi series.
- Quy mô ước tính: khoảng 30.000 dòng thư viện (±25%), trong đó khoảng 10.000 dòng là hàm toán port gần nguyên văn.

## 5. Hiệu năng

Đo bằng Chrome 159 trên i7-14700K, bản production, cùng một `LineChart`. "x4" là CPU bị làm chậm 4 lần để giả lập máy yếu. Đơn vị ms trên main thread, trung vị của 3 vòng. Chi tiết: [05-performance.md](docs/plan/05-performance.md).

| Đo được | Recharts x1 / x4 | Prototype Svelte x1 / x4 | Ngân sách svelcharts x1 / x4 |
|---|---|---|---|
| Mount 1.000 điểm | 14,3 / 59 | 1,6 / 5,1 | ≤ 6 / ≤ 25 |
| Mount 10.000 điểm | 205 / 962 | 3,4 / 12,5 | ≤ 15 / ≤ 50 |
| Hover 1.000 điểm | 1,3 / 4,1 | 0,6 / 1,8 | ≤ 1,3 / ≤ 4 |
| Một frame animation, 10.000 điểm | 7,6 / 32 (khoảng 30 fps) | 3,5 / 6,7 | ≤ 5 / ≤ 8 |
| Gzip `LineChart` + `Line`, không kể framework | 106,7 KB | 16,3 KB | ≤ 45 KB |
| Gzip thêm trục, lưới, tooltip, legend | 130,9 KB | chưa đo | ≤ 60 KB |

Prototype thiếu nhiều tính năng (legend, đo chữ, đăng ký component, accessibility) nên số của nó là **cận dưới**; bản thật sẽ chậm và nặng hơn. Ngân sách là mục tiêu tự đặt, xem lại sau alpha.

**Điều rút ra**

- Chỗ lợi lớn nhất là **lúc mount với data lớn**. Recharts đo chữ khoảng 17.000 lần khi mount 10.000 điểm. Mục tiêu của svelcharts là ≤ 200 lần mà vẫn chọn đúng các tick như Recharts. Thuật toán này chưa thử, nên làm thử ngay đầu giai đoạn 2.
- Hover của Recharts 3 vốn đã nhanh. svelcharts nhanh hơn nhưng chênh lệch nhỏ, không nên quảng cáo quá mức.
- Data dùng `$state.raw`: với 100.000 điểm, lần tính đầu mất 26 ms thay vì 113 ms và đỡ khoảng 87 MB bộ nhớ.

**Quy tắc bắt buộc**

1. Di chuột: handler chỉ lưu tọa độ, tính toán một lần mỗi frame. Đọc vị trí container một lần ở đầu frame, trước khi ghi DOM, không cache lâu dài (thay cho đề xuất cache ở 02, mục 4.3).
2. Dot, cột, cursor đang active là lớp phủ riêng. Cấm so `active === i` trong vòng lặp vẽ.
3. Một series là một `<path>`. Đo chữ theo lô, và giảm số nhãn cần đo trước.
4. Ở chế độ `auto`, animation tự tắt khi có hơn 1.000 phần tử rời hoặc line hơn 10.000 điểm. Đặt `true` thì vẫn chạy.
5. Giảm mẫu (LTTB) là tùy chọn, mặc định tắt vì làm thay đổi hình. Chưa làm Canvas ở v1.
6. Dot luôn vẽ rời như Recharts. Gộp hàng nghìn dot vào một path nhanh hơn khoảng 7 lần khi mount 10.000 dot, nhưng làm DOM khác Recharts, nên là **tùy chọn phải bật**.

**Giữ trong CI:** PR bị chặn bởi bộ đếm cố định (100 lần hover phải có 0 lần tính lại scale/điểm, số lần đo chữ, observer còn sót sau unmount) và kích thước gói. Thời gian chạy hằng đêm, so theo tỉ lệ với Recharts, vì máy CI quá nhiễu để chặn bằng ms.

## 6. Tránh lỗi khi lên production

Danh sách 20 lớp lỗi kèm test chặn: [04, mục 5](docs/plan/04-quality-release.md). Quan trọng nhất:

| Lỗi | Cách chặn |
|---|---|
| Vòng lặp cập nhật vô hạn | Mọi giá trị suy ra là `$derived`; `$effect` chỉ để đo DOM; đo ngược có ngưỡng 1px và giới hạn số lần |
| Data đứng im sau khi gỡ một series | `$derived` của trục thuộc về chart, không thuộc component con |
| Animation bị ngắt để lại hình sai | Ngắt, hủy hay tắt animation đều phải tự ghi frame cuối. Svelte không tự sửa attribute nó nghĩ là chưa đổi |
| `NaN` trong path | Một cửa duy nhất tạo chuỗi `d`; test với null, chuỗi số, số âm, log ≤ 0, một điểm |
| Data rỗng hoặc co lại khi tooltip đang mở | Kẹp chỉ số active theo độ dài data (prototype đã lỗi đúng chỗ này) |
| Hydrate lệch | Lần vẽ đầu ở client dùng đúng ước lượng độ rộng chữ của server, đo thật sau khi mount |
| Trùng key làm sập chart | `{#each}` dùng index làm key; Svelte báo lỗi khi trùng, React chỉ cảnh báo |
| Hai chart ảnh hưởng nhau | Không có state thay đổi được ở cấp module, trừ cache có giới hạn |
| Snippet của người dùng ném lỗi | Bọc bằng `<svelte:boundary>`, có `onerror` |

Lỗi có sẵn của Recharts mà svelcharts **không** chép: Pie chạy lại animation mỗi khi component cha render, easing sai chính tả làm mất đường, Scatter không gọi callback animation, Treemap treo trang khi `aspectRatio` là `NaN`, ErrorBar bỏ qua reduced motion.

## 7. Test

| Lớp | Mục đích |
|---|---|
| Unit (Node) | Test toán port từ Recharts |
| So sánh với Recharts thật (Chromium) | Bằng chứng "giống Recharts": so hình học SVG, sai số khởi điểm 0,01px; khác biệt có chủ ý phải khai báo |
| Browser (Chromium) | Tương tác, bàn phím, resize, accessibility |
| SSR + hydrate | Mọi chart, cộng app SvelteKit cài từ gói đã đóng |
| So ảnh | Số lượng nhỏ: clip, gradient, theme |
| Rò bộ nhớ, hiệu năng | Bản nhanh trong PR, bản dài chạy hằng đêm |

Các lớp độc lập và chia shard để chạy song song. Mỗi spec của Recharts có một dòng trạng thái (`ported`, `covered`, `rewritten`, `dropped` + lý do), nên "đủ tính năng" đo được bằng số.

## 8. Rủi ro lớn nhất

| Rủi ro | Mức | Xử lý |
|---|---|---|
| Khối lượng lớn: khoảng 5.430 test case gốc, 282 file test React không port thẳng được | Cao | Bộ so sánh tự động; alpha chỉ gồm cartesian |
| Trùng vai trò với LayerChart | Cao | Giữ ba điểm khác biệt ở mục 1; có trang chuyển đổi từ beta |
| Recharts thay đổi nhanh | Cao | Cố định 3.11.3, chỉ nâng theo đợt |
| Kiến trúc đăng ký mới thử trên jsdom; hiệu năng mới đo trên Chrome desktop. Chưa thử stack, polar, touch, Firefox, Safari, điện thoại | Trung bình | Cổng quyết định ở giai đoạn 2 |
| Script của component con chạy hai lần trên server | Trung bình | Ghi tài liệu, cảnh báo ở dev |
| Ước lượng độ rộng chữ trên server lệch, layout dịch nhẹ sau hydrate | Trung bình | Cho phép đặt cứng kích thước trục và legend |

## 9. Pháp lý và phát hành

- Port từ mã MIT nên gói npm phải kèm `THIRD_PARTY_NOTICES.md` chứa nguyên văn giấy phép và dòng bản quyền của Recharts; file port ghi nguồn gốc ở đầu.
- Tên `svelcharts` chưa ai đăng ký trên npm (kiểm tra 2026-12-22), chưa được giữ chỗ. Không dùng logo Recharts, README ghi rõ không liên kết với Recharts. Tình trạng nhãn hiệu chưa tra cứu.
- Phiên bản riêng từ `0.1.0`. CI phát hành qua `.github/workflows/release.yml`, dùng npm trusted publishing nên không cần lưu token. Tài khoản npm và lần publish đầu là việc của chủ dự án; các bước ở README.

## 10. Phụ lục

Mã thí nghiệm: `research/exp-arch` (kiến trúc, SSR, hover) và `research/exp-perf` (đo hiệu năng, kèm kết quả gốc).

1. [API parity và giá trị mặc định](docs/plan/01-api-parity.md)
2. [Kiến trúc và state](docs/plan/02-architecture.md)
3. [Rendering, thuật toán, animation](docs/plan/03-rendering-animation.md)
4. [Chất lượng, test, phát hành](docs/plan/04-quality-release.md)
5. [Hiệu năng](docs/plan/05-performance.md)

Khi phụ lục và file này khác nhau, theo file này.
