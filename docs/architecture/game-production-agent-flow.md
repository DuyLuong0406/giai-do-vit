# Quy trình sản xuất game bằng hệ agent

## Trạng thái tài liệu

- Trạng thái: tiêu chuẩn chung đã được nối vào skill, template, schema và tooling của framework.
- Phạm vi: mọi game Cocos được tạo từ framework này.
- Điểm bắt đầu: nhận Game Reference Package hoặc brief của game mới.
- Điểm kết thúc: bàn giao đúng hai artifact chạy được.

```text
deliverables/
|-- cocos-project/              Cocos Creator project độc lập
`-- web-standalone.zip          standalone web build đã đóng gói
```

Baseline kết thúc sau Stage 5. Không có Stage 6 mặc định.

Platform SDK, ads, store submission, device certification hoặc polish bổ sung phải được mở thành scope mới sau bàn giao. Chúng không được tự động nối vào baseline này.

## Mục tiêu

Biến một game reference thành sản phẩm Cocos có thể kiểm chứng, tiếp quản và build lại được mà không phụ thuộc vào trí nhớ ẩn của agent đã thực hiện.

Quy trình phải bảo đảm:

- hiểu đúng reference trước khi thiết kế;
- khóa contract trước khi code;
- Base Layer chạy độc lập với retention;
- Gearbox chỉ có Preparation và Post;
- mỗi retention feature chạy và test độc lập;
- resource được audit trước khi triển khai phần player-facing;
- preview chạy trên browser và evidence được chụp từ Chrome;
- visual, game feel và balancing được QC ở từng slice;
- agent tạo output không được tự duyệt output của mình;
- stage sau không mở khi gate hiện tại chưa pass;
- mỗi slice và stage có evidence, Review Guide và commit riêng.

## Các agent chính

| Agent | Trách nhiệm |
| --- | --- |
| Stage Director | Audit trạng thái, xác định gate đang mở, giao owner và điều phối thứ tự công việc. |
| Reference Analyst | Validate, đọc và phân tích reference; không chỉnh sửa raw package. |
| Quality Controller | Chuẩn bị target, kiểm resource, kiểm output, trả lỗi và quyết định gate. |
| Art Pipeline Director | Audit, chuẩn bị, tạo hoặc điều chỉnh resource theo target đã duyệt. |
| Base Layer Engineer | Xây gameplay độc lập và BaseLayerLab. |
| Gearbox Integrator | Xây Preparation, Post, GearboxLab và composition wiring. |
| Retention Engineer | Xây từng retention feature với private state, contract và Lab riêng. |

Quality Controller phải độc lập với producer agent của output đang được kiểm tra.

## Luồng tổng thể

```text
Phase A   Project bootstrap
    |
Phase B   Game Reference intake
    |
Stage 0   Phân tích reference và duyệt thiết kế
    |
Gate 0    DESIGN_APPROVED
    |
Stage 1   Khóa contract và kế hoạch triển khai
    |
Gate 1    CONTRACTS_FROZEN
    |
Stage 2   Xây và duyệt Base Layer
    |
Gate 2    BASE_LAYER_VERIFIED
    |
Stage 3   Xây Gearbox hai phase
    |
Gate 3    GEARBOX_VERIFIED
    |
Stage 4   Xây từng retention feature
    |
Gate 4    RETENTION_VERIFIED cho từng feature
    |
Stage 5   Tích hợp toàn game
    |
Gate 5    GAME_INTEGRATED
    |
Handoff   cocos-project/ + web-standalone.zip
```

Nếu QC fail, flow quay lại slice và producer đang sở hữu lỗi. Không được đi tiếp rồi để lỗi cho stage sau xử lý.

## Vòng lặp chất lượng bắt buộc

Mọi slice có output player-facing đều chạy cùng một vòng lặp:

```text
Stage Director mở slice
    |
QC chuẩn bị Target Output Pack
    |
Resource preflight + RESOURCE-REPORT
    |
Producer triển khai runnable output + tests
    |
Cocos khởi động Browser Preview và trả URL hiện tại
    |
Chrome mở đúng URL, viewport và scenario
    |
Capture screenshot, console, trace, replay và test output
    |
QC so sánh target với actual
    |
    |-- FIX_REQUIRED ----------> trả đúng producer và chạy lại
    |-- OWNER_DECISION_REQUIRED -> giải quyết conflict rồi chạy lại
    `-- PASS -------------------> commit slice và mở slice tiếp theo
```

Không được hard-code preview URL hoặc port. Cocos Editor phải khởi động preview runtime và cung cấp URL hiện tại.

## Target Output Pack

Trước khi producer bắt đầu triển khai, QC phải chuẩn bị target có thể kiểm chứng gồm:

- stage ID và slice ID;
- acceptance IDs;
- producer agent;
- owned paths;
- entry state;
- player/system action;
- expected observable result;
- target screenshot, wireframe hoặc visual reference đã duyệt;
- scenario ID, fixture và seed;
- input sequence;
- Chrome viewport và orientation;
- action checkpoints cần capture;
- danh sách resource cần dùng;
- visual comparison dimensions;
- game-feel metrics;
- balancing values và tolerance;
- evidence bắt buộc;
- mức sáng tạo hiệu lực.

## Mức sáng tạo

Giá trị mặc định:

```yaml
creative_freedom:
  percent: 20
  override_requires: project_owner_approval
```

Mức sáng tạo chỉ áp dụng cho phần presentation không làm thay đổi chức năng, ví dụ:

- decorative detail;
- secondary visual effect;
- non-functional motion;
- cách thể hiện phụ không ảnh hưởng readability.

Mức sáng tạo không được tự ý thay đổi:

- gameplay behavior;
- input và safe zones;
- information hierarchy;
- contract semantics;
- acceptance rules;
- balancing values;
- progression pacing.

Mọi thay đổi ở các vùng bị khóa phải được ghi là `deliberate-change` và có project owner phê duyệt.

## Resource preflight

Trước khi triển khai một slice player-facing, QC hoặc Art Pipeline Director phải audit toàn bộ resource được sử dụng.

Mỗi resource được phân loại:

- `ready`;
- `placeholder-approved`;
- `needs-generation`;
- `incompatible`;
- `missing`;
- `blocked`.

Không được bắt đầu implementation nếu một required resource đang là:

- `incompatible`;
- `missing`;
- `blocked`.

Resource Report phải ghi:

- resource ID;
- mục đích sử dụng;
- layer, screen, state và slice sử dụng;
- source và permitted usage;
- target reference;
- dimensions;
- alpha requirement;
- import settings;
- animation states;
- Cocos path hoặc UUID;
- trạng thái hiện tại;
- acceptance IDs;
- owner của việc bổ sung hoặc sửa resource.

## Browser evidence

Mọi output player-facing phải được chạy bằng production presentation adapter thông qua Cocos Browser Preview và chụp evidence từ Google Chrome.

Editor screenshot có thể dùng bổ sung nhưng không thay thế Chrome evidence.

Evidence chuẩn của một slice:

```text
docs/evidence/<layer-id>/<slice-id>/
|-- REVIEW.md
|-- input.json hoặc input-digest.txt
|-- output.json, state-snapshot.json hoặc trace.json
|-- test-output.txt
|-- resources/
|   |-- RESOURCE-REPORT.md
|   `-- resource-report.json
|-- browser/
|   |-- capture-context.json
|   |-- console.txt
|   |-- 01-entry.png
|   |-- 02-action.png
|   |-- 03-result.png
|   `-- 04-error.png
`-- quality/
    |-- target.png
    |-- actual.png
    |-- overlay.png
    |-- diff.png
    |-- quality-result.json
    `-- QUALITY-REPORT.md
```

`capture-context.json` phải ghi tối thiểu:

- browser;
- preview mode;
- viewport;
- device pixel ratio;
- scenario ID;
- seed;
- checkpoint;
- producer agent;
- creative freedom percent;
- target/config version.

## Các mặt chất lượng phải kiểm

### Visual fidelity

- viewport và orientation;
- safe area;
- layout và anchors;
- proportions và spacing;
- information hierarchy;
- colors và contrast;
- typography;
- asset style consistency;
- animation timing;
- loading, empty, normal, success và error states;
- readability ở target resolution.

### Game feel

- input-to-response latency;
- acceleration và deceleration;
- movement hoặc jump curve;
- camera follow và camera shake;
- hit-stop và feedback timing;
- animation, audio và VFX synchronization;
- transition timing;
- frame pacing;
- perceived responsiveness.

Game feel phải sử dụng fixed seed, scripted input hoặc replay khi có thể. Final feel review vẫn cần project owner ở Gate 2.

### Balancing

- giá trị thực tế so với `BALANCING.md`;
- formulas và lookup tables;
- probability và randomness;
- difficulty curve;
- progression pacing;
- seeded scenarios;
- repeated-run distributions;
- boundary và exploit cases;
- tolerance của từng acceptance ID.

Điểm tổng hợp chỉ dùng để hỗ trợ triage. Không được dùng tổng điểm để che một critical acceptance failure.

## Phase A — Project bootstrap

### Việc thực hiện

- Tạo repository game độc lập từ template đã duyệt.
- Copy snapshot `packages/game-kit`.
- Ghi `GAME_KIT_VERSION` và `.game-kit-version.json`.
- Kiểm tra đúng phiên bản Cocos Creator.
- Cài pinned extension `extensions/skills-for-cocos`.
- Kiểm tra `/health` trả đúng project trước mọi REST mutation.
- Cài project docs, local skills, agent roles, quality policy và evidence folders.
- Ghi Git state và active gate.

### Output

- Template Cocos project mở được.
- Game-kit version được pin.
- Local agent/skill/docs structure đầy đủ.
- Bootstrap evidence.

### Điều kiện kết thúc

Project đúng, Cocos health pass và chưa bắt đầu gameplay implementation.

## Phase B — Game Reference intake

### Việc thực hiện

- Đặt package trong `inputs/game-reference`.
- Không chỉnh sửa raw package.
- Validate manifest, schema, rights, paths, secrets và cache folders.
- Inventory source code, playable build, design docs, user flow, visual, assets và product links.
- Đọc `manifest` trước và chỉ coi declared artifacts là authoritative input.
- Ghi undeclared files là unclassified evidence.
- Tách current behavior, intended design, inference và project change.
- Dừng nếu package `invalid`.
- Nếu `valid-with-gaps`, tiếp tục phân tích nhưng block đúng layer bị thiếu dữ liệu.

### Output

- `docs/reference/INTAKE.md`.
- `docs/reference/SOURCES.md`.
- `docs/reference/CONFLICTS.md`.
- Validator output.
- Artifact inventory và traceability.

### Điều kiện kết thúc

Reference an toàn để phân tích; mọi gap, conflict, authority và permitted usage đều rõ ràng.

## Stage 0 — Phân tích reference và duyệt thiết kế

### Việc thực hiện

- Capture complete screen/state flow.
- Bao phủ loading, retry, failure và unavailable states.
- Mô tả Base Layer core loop, controls, camera, start/end và factual outcomes.
- Extract mechanics, state transitions, timing, collision và randomness.
- Extract balancing values, formulas, tables và distributions.
- Gắn provenance và confidence cho mọi mechanic/balance evidence.
- Mô tả observed Preparation và Post.
- Catalog retention features.
- Phân loại feature là `simple`, `complex` hoặc `activity`.
- Audit visual và resource hiện có trước khi đề xuất tạo mới.
- Xác định presentation mode cho từng player-facing layer.
- Chuyển phần đã được duyệt sang project-owned layer docs.
- Xác lập quality policy và mức sáng tạo mặc định 20%.

### Output

- `docs/reference/REFERENCE-ANALYSIS.md`.
- Reference mechanics và balancing records.
- Visual audit và asset audit.
- Complete `docs/base-layer`.
- Complete `docs/gearbox`.
- Docs cho từng retention feature trong scope.
- Stable acceptance IDs.
- Requirement traceability.
- Initial resource inventory.

### Gate 0

- Layered docs validator pass.
- Reference evidence và project decisions được tách rõ.
- Mechanics và balancing có thể tái kiểm chứng.
- Mọi visible layer có presentation mode đã duyệt.
- Gap và conflict không bị lựa chọn âm thầm.
- Project owner duyệt gameplay intent, visual direction và scope.

## Stage 1 — Khóa contract và kế hoạch

### Việc thực hiện

- Freeze immutable `RunInput`.
- Freeze factual `RunOutput`.
- Định nghĩa start, completion, cancellation, timeout và failure.
- Định nghĩa neutral typed capabilities.
- Định nghĩa queries, commands và post-commit events.
- Map acceptance requirements sang automated, browser và manual scenarios.
- Chia complete flow thành ordered observable slices.
- Giao producer và owned paths cho từng slice.
- Chuẩn bị Target Output Pack, resource requirement và capture context cho slice đầu tiên.

### Output

- Frozen TypeScript contracts.
- Ordered implementation plan.
- Acceptance-to-test mapping.
- Slice ownership.
- Quality/evidence requirement cho từng slice.

### Gate 1

- Mọi input field có owner và gameplay meaning.
- Output chỉ chứa fact, không chứa retention decision.
- Core loop và edge cases có acceptance coverage.
- Base Layer không cần concrete retention implementation.

## Stage 2 — Xây và duyệt Base Layer

### Việc thực hiện

- Triển khai gameplay theo documented flow order.
- Mỗi lần chỉ mở một observable slice.
- Resource preflight trước mọi player-facing slice.
- Xây domain behavior, production presentation và BaseLayerLab cùng slice.
- BaseLayerLab hỗ trợ input editing, fixed/random seed, start, pause, restart, replay và output inspection.
- Test invalid input, normal completion, cancellation và failure.
- Chạy Cocos Browser Preview và capture Chrome evidence.
- So sánh visual target với output thực tế.
- Đo và tuning game feel theo approved target.
- Kiểm balancing theo mechanics và balancing docs.
- Trả lỗi về Base Layer, Art hoặc UI owner tương ứng.
- Lặp đến khi QC pass rồi commit slice.

### Output

- Independently runnable Base Layer.
- BaseLayerLab dùng production API.
- Automated tests.
- Replayable scenarios.
- Resource, browser và quality evidence.
- Review Guide.
- Verified Base Layer commit.

### Gate 2

- Base Layer chạy không cần Gearbox hoặc retention.
- Automated acceptance pass.
- Browser evidence hiện hành và được QC duyệt.
- Visual, game feel và balancing đạt target.
- Project owner hoàn thành gameplay-feel review.

## Stage 3 — Xây Gearbox hai phase

### Việc thực hiện

- Chỉ có Preparation và Post.
- Preparation query/check data, nhận optional UI choices, tạo immutable input và start Base Layer.
- Post nhận factual output, gọi typed commands, save và hiển thị optional result UI.
- Dùng mock capabilities cho đến khi retention feature pass độc lập.
- Xây GearboxLab.
- GearboxLab hiển thị query inputs, UI choices, RunInput, RunOutput, command results, save results và event trace.
- Test busy, rejected input, duplicate run, Base Layer failure, command failure và save failure.
- Player-facing Preparation/Post UI phải đi qua resource và Chrome QC loop.

### Output

- Independently testable Gearbox.
- GearboxLab và scenario fixtures.
- Automated, structured và browser evidence.
- Review Guide.
- Verified Gearbox commit.

### Gate 3

- Controlled input variation tạo đúng gameplay effect.
- Factual output đến Post không bị thay đổi.
- Critical commands trả typed result rõ ràng.
- Events chỉ là post-commit notifications.
- Các failure path bắt buộc đều quan sát được.

## Stage 4 — Xây từng retention feature

Chỉ bắt đầu feature tiếp theo sau khi feature hiện tại pass Gate 4 và đã commit.

### Việc thực hiện cho mỗi feature

- Freeze feature contract và config.
- Resource preflight cho mọi player-facing slice.
- Implement private state.
- Implement typed queries và commands.
- Validate atomic update.
- Implement idempotency khi cần.
- Bind persistence và versioned migration.
- Tạo empty, normal, rich, boundary và invalid fixtures.
- Xây independent feature Lab.
- Dùng production APIs và dependency mocks.
- Implement optional feature UI.
- Capture Chrome evidence.
- Kiểm feature balancing và pacing.
- Chỉ integration sau khi independent gate pass.

### Output cho mỗi feature

- Independently runnable feature.
- Feature Lab.
- Tests cho success, rejection, duplicate, persistence và migration.
- Resource, structured và browser evidence.
- Review Guide.
- Dedicated feature commit.

### Gate 4 cho mỗi feature

- Feature chạy không cần concrete Base Layer.
- Feature chỉ mutate private state của mình.
- Commands, queries, events và persistence đúng contract.
- Visual, game feel và balancing pass QC.
- Integrated tests pass trước khi mở feature khác.

## Stage 5 — Tích hợp toàn game

### Việc thực hiện

- Thay mock bằng real capability từng feature một.
- Verify Preparation tạo đúng immutable RunInput.
- Verify Base Layer vẫn retention-free.
- Verify Post chỉ cập nhật đúng feature owner.
- Verify save/reload.
- Verify retry và duplicate processing.
- Giữ isolated Labs hoạt động.
- Bổ sung paired integration và full-game scenarios.
- Chạy complete player journey qua Cocos Browser Preview.
- Capture Chrome evidence ở mọi critical checkpoint.
- Chạy visual regression.
- Chạy game-feel regression.
- Chạy balancing simulation.
- Trả regression về đúng producer và lặp đến khi pass.

### Output

- Fully integrated Cocos game project.
- Isolated, paired và full-game Lab scenarios.
- End-to-end tests.
- End-to-end Chrome evidence.
- Gate 5 Review Guide.
- Verified Stage 5 commit.

### Gate 5

- Contract, integration, runtime và save/reload tests pass.
- Complete documented player flow pass end-to-end.
- Browser evidence match approved visual target.
- Game feel và balancing nằm trong approved target.
- Không còn unresolved critical hoặc high-severity QC finding.

## Bàn giao cuối

Không có development stage mới sau Gate 5 trong baseline.

### Việc thực hiện

- Build standalone web từ verified Stage 5 commit.
- Smoke-test build trong Chrome mà không dùng Cocos Editor Preview runtime.
- Kiểm startup, core flow, asset loading, persistence và browser console.
- Ghi Cocos version, game-kit version, build command và build timestamp trong project evidence.
- Loại Lab Profiles, test data, access tokens và development-only entry points khỏi production build.
- Đóng gói standalone web build thành `web-standalone.zip`.

### Hai artifact cuối

```text
deliverables/
|-- cocos-project/
`-- web-standalone.zip
```

### Điều kiện hoàn tất

- `cocos-project/` mở được bằng đúng Cocos Creator version.
- Project build lại được standalone web output.
- `web-standalone.zip` giải nén sạch.
- Standalone build chạy complete approved flow trong Chrome.
- Không có secret, access token, Lab Profile hoặc unintended debug entry point.
- Project evidence ghi verified Stage 5 commit và known limitations.

## Những nội dung nằm ngoài baseline

Các nội dung sau chỉ được thực hiện khi có scope riêng sau bàn giao:

- platform SDK integration;
- TikTok/Douyin adapter;
- ads integration;
- store submission;
- device certification;
- analytics mở rộng;
- additional polish ngoài approved Stage 0 target.
- thay đổi `cocos-framework` phát sinh từ một game. Game chỉ được tạo proposal; sau developer approval, thay đổi phải chạy ở repo framework độc lập trên branch `codex/*`, được push và mở MR vào `main`.

Scope mới phải có owner, contract, acceptance, evidence và gate riêng. Không được âm thầm mở lại Stage 5 hoặc thêm Stage 6 mặc định.

## Hướng dẫn review tài liệu

### Mục tiêu review

Xác nhận đây là flow baseline mà framework sẽ cưỡng chế cho mọi game mới: reference vào, qua các gate 0–5, rồi bàn giao đúng Cocos project và standalone web build.

### Thứ tự review

1. Đọc phần **Trạng thái tài liệu**, **Mục tiêu** và **Luồng tổng thể** để xác nhận phạm vi.
2. Đọc **Vòng lặp chất lượng**, **Resource preflight** và **Browser evidence** để xác nhận quyền hạn của QC.
3. Đọc từng Phase/Stage để xác nhận nhiệm vụ, output và gate.
4. Đọc **Bàn giao cuối** và **Những nội dung nằm ngoài baseline** để xác nhận không còn Stage 6.

### Các quyết định cần xác nhận

- Baseline kết thúc sau Gate 5.
- Deliverable chỉ gồm `cocos-project/` và `web-standalone.zip`.
- Resource Report bắt buộc trước mọi player-facing implementation.
- Browser evidence bắt buộc từ Chrome.
- Creative freedom mặc định 20%.
- QC độc lập và producer không tự duyệt output.
- Platform/ads/device work là scope sau bàn giao.

### Kiểm tra thủ công

```powershell
rg -n "Stage 6|Gate 6" docs/architecture/game-production-agent-flow.md
rg -n "cocos-project|web-standalone.zip" docs/architecture/game-production-agent-flow.md
rg -n "Resource preflight|Chrome|creative_freedom" docs/architecture/game-production-agent-flow.md
```

Kết quả mong đợi:

- Mọi chỗ nhắc `Stage 6` đều khẳng định nó không tồn tại trong baseline.
- Cả hai deliverable xuất hiện rõ trong phần đầu và phần bàn giao.
- Resource preflight, Chrome evidence và creative freedom đều được định nghĩa.

### Phạm vi automation hiện tại

Framework hiện đã khóa bằng máy các điều kiện cốt lõi:

- một `quality-control-agent` ổn định sở hữu `docs/quality`;
- task player-visible phải liên kết quality-check manifest;
- activation bị chặn nếu Target Output Pack hoặc Resource Report chưa đạt preflight;
- completion bị chặn nếu chưa có Chrome review `PASS`;
- `FIX_REQUIRED` lưu finding và trả task về producer layer đang active;
- template game mới nhận toàn bộ schema, skill, policy và tooling này.

Việc khởi động Cocos Browser Preview, thao tác Chrome và đánh giá cảm quan vẫn là hành vi của QC agent; validator kiểm tra artifact và lifecycle được lưu lại, không giả lập đánh giá hình ảnh.
