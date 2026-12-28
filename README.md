# 出海补给站（eSIM / 接码平台 / VPS / 港卡）

一个 Nuxt 4 静态站点，把几个汇总页面合并在一起，统一维护、每天定时更新：

| 页面 | 路由 | 数据 |
| --- | --- | --- |
| 门户首页 | `/` | 汇总各页面的数量、链接健康度与最近更新时间 |
| eSIM 全网汇总 | `/esim` | 88 家服务商，每日核查官网链接 |
| 接码雷达 | `/sms` | 172 家接码平台，每日核查链接 + 抓取 5SIM / OnlineSim 公开价格 |
| 便宜 VPS 全网汇总 | `/vps` | 99 家 VPS 商家，每日核查官网链接（价格人工维护） |
| 港卡 / 国际卡汇总 | `/cards` | 19 张卡（港卡 / 虚拟银行 / 新加坡卡 / 国内 0 年费国际卡 / U 卡），含 5 个邀请码（人工整理） |

## 目录结构

```text
.
├─ app/
│  ├─ pages/
│  │  ├─ index.vue          # 门户首页
│  │  ├─ esim.vue           # eSIM 全网汇总
│  │  ├─ sms.vue            # 接码雷达
│  │  ├─ vps.vue            # 便宜 VPS 全网汇总
│  │  └─ cards.vue          # 港卡 / 国际卡汇总
│  ├─ components/
│  │  ├─ esim/              # eSIM 页面组件
│  │  ├─ sms/               # 接码页面组件
│  │  ├─ vps/               # VPS 页面组件
│  │  └─ cards/             # 港卡页面组件
│  ├─ composables/          # useEsimTheme / useEsimFavorites / useSmsCatalog / useSmsTheme / useSmsToast / useSmsReferrals / useVpsDeals / useCardsData ...
│  ├─ lib/
│  │  ├─ esim/              # eSIM 工具函数
│  │  ├─ sms/               # 接码工具函数与站点文案
│  │  ├─ vps/               # VPS 工具函数
│  │  ├─ cards/             # 港卡分类常量
│  │  └─ types/             # 各页面的类型定义
│  ├─ plugins/              # preserve-url.client.ts
│  └─ assets/css/           # base / esim / sms / vps / cards 样式（各自作用域隔离）
├─ data/
│  ├─ esim/                 # esims.json / guides.json / referrals.json / refresh-report.json
│  ├─ sms/                  # platforms.json / link-status.json / live-prices.json / referrals.json
│  ├─ vps/                  # deals.json / link-status.json / referrals.json
│  ├─ cards/                # cards.json（港卡 / 国际卡 / 邀请码，人工维护）
│  └─ portal/               # summary.json（门户统计摘要，sync-data 生成）
├─ public/                  # favicon、manifest、robots、_headers、.nojekyll、data/（构建前同步）
├─ scripts/
│  ├─ refresh-esim.mjs      # eSIM 链接核查
│  ├─ refresh-sms.mjs       # 接码链接核查 + 实时价格
│  ├─ refresh-vps.mjs       # VPS 链接核查
│  ├─ refresh-all.mjs       # 统一刷新 eSIM / 接码 / VPS 数据
│  ├─ validate-data.mjs     # 统一校验各页面的数据
│  ├─ validate-cards.mjs    # 校验港卡 / 国际卡数据
│  ├─ sync-data.mjs         # 同步 data/sms 到 public/data，并生成门户 summary.json
│  ├─ build-vps-data.mjs    # 从 legacy/vps-summary.html 重新提取 VPS 数据
│  └─ preview.mjs           # 本地预览 .output/public
├─ legacy/                  # 三个旧版单文件 HTML（仅作对照）
├─ .github/workflows/daily.yml
├─ nuxt.config.ts
└─ package.json
```

## 本地开发

要求 Node.js ≥ 24.15（见 `.node-version`）和 pnpm 12。

```bash
pnpm install          # 安装依赖
pnpm dev              # 本地开发 http://localhost:3000
pnpm build            # 静态生成到 .output/public（会先同步 sms 数据到 public/data）
pnpm preview          # 本地预览 .output/public（http://127.0.0.1:4173）
pnpm refresh          # 手动刷新 eSIM / 接码 / VPS 的数据
pnpm validate         # 校验各页面的数据
pnpm typecheck        # 类型检查
```

## 每日统一更新

`.github/workflows/daily.yml` 每天 **北京时间 06:00**（`0 22 * * *` UTC）自动执行，也可以在 Actions 页面手动触发：

1. `pnpm refresh` 依次刷新 eSIM / 接码 / VPS 数据：
   - eSIM：核查 88 家官网链接（状态码、跳转、标题变化）→ 更新 `data/esim/esims.json` 的 `lastChecked` 与 `data/esim/refresh-report.json`
   - 接码：核查 172 家平台链接 + 抓取 5SIM / OnlineSim 公开实时价格 → 更新 `data/sms/link-status.json`、`data/sms/live-prices.json`
   - VPS：核查 99 家商家官网链接 → 更新 `data/vps/link-status.json`
   - 单个页面刷新失败不会中断其他页面；全部失败时任务失败
2. `pnpm validate` 校验各页面的数据（含港卡 / 国际卡）
3. 把刷新后的数据提交回仓库（`chore(data): daily refresh YYYY-MM-DD`）
4. `pnpm build` 构建整个站点到 `.output/public`
5. 部署 `.output/public` 到 GitHub Pages

推送代码到 `main` / `master` 时也会自动构建部署（不刷新数据）。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，把本目录推送到 `main` 分支。
2. 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。
3. 之后每次 push 或每日定时任务都会自动部署：
   - 门户：`https://<用户名>.github.io/<仓库名>/`
   - eSIM：`https://<用户名>.github.io/<仓库名>/esim/`
   - 接码：`https://<用户名>.github.io/<仓库名>/sms/`
   - VPS：`https://<用户名>.github.io/<仓库名>/vps/`
   - 港卡 / 国际卡：`https://<用户名>.github.io/<仓库名>/cards/`
4. workflow 通过 `actions/configure-pages` 自动获取部署子路径并传给 `NUXT_APP_BASE_URL`，无需手改配置。

> 如果部署到用户 / 组织主页仓库（`<用户名>.github.io`），子路径为空，站点会直接部署在 `/esim/`、`/sms/`、`/vps/`、`/cards/`。

## 推广码 / 推广链接

各页面都支持在各自 `data/*/referrals.json` 里配置推广码 / 推广链接（key 分别是服务商 `id`、平台 `id`、商家 `name`）：

- `data/esim/referrals.json`
- `data/sms/referrals.json`
- `data/vps/referrals.json`

填 `url`（你的推广链接）或 `code` + `codeParam`（自动拼到链接后，如 `?ref=你的推广码`）即可；启用后卡片显示「专属优惠」徽标、推广码复制和「使用推广链接」按钮，套餐 / 价格条目也会变成可点击链接并携带推广码跳转。

点击条目时的跳转规则（各页面一致）：

1. 条目自带 `url` → 跳该条目的商品页；
2. 否则用所属服务商 / 商家 / 平台的 `productUrl`（商品页）；
3. 都没有时回退到 `url`（官网 / 来源页）；
4. 若推广配置了 `code` + `codeParam`，会在上述商品页链接后自动拼上 `?codeParam=code`；`url` 推广链接用于卡片上的「使用推广链接」按钮（以及没有商品页时的回退）。

### 推广码写法（各页面通用）

- `url` 填你的推广/联盟链接，非空即视为「已启用」；也可以写带 `{code}` 占位符的模板，如 `https://example.com/?ref={code}`，构建时用 `code` 替换。
- 只有推广码、没有现成链接：填 `code` + `codeParam`（参数名，如 `ref`、`aff`、`referral_code`），站点会自动在商品页链接后拼上 `?codeParam=code`。
- 结账时填码的平台（如 Saily、Nomad）：只填 `code` 即可，卡片会显示推广码和复制按钮，不显示「使用推广链接」按钮。
- `code` 可选；`codeParam` 可选（只允许字母、数字、`_`、`.`、`-`）；`label` 可选（默认「专属优惠」）；`note` 可选。
- 未填 `url` / `code` 的条目不展示推广信息，套餐 / 价格点击仍跳商品页原链接。
- `pnpm validate` 会校验 `referrals.json` 的 id / 商家名、URL 和 `codeParam` 格式。

## 商品链接（点击条目跳转到该商品）

各页面的套餐 / 价格条目都支持跳转到「该商品」的页面，而不是只跳服务商首页：

- 服务商 / 商家 / 平台级：可选字段 `productUrl`，填该商家商品页 / 定价页 / 下单页；不填时回退到 `url`（官网 / 来源页）。
- 条目级：`plans` / `highlights` 的每一项可以是纯字符串，也可以是 `{ "text": "套餐文案", "url": "该套餐的商品页" }`；条目 `url` 优先于 `productUrl`。
- `url` 仍然是「官网 / 来源」链接，每日链接核查也检查它；`productUrl` 和条目 `url` 只用于点击跳转。
- `pnpm validate` 会校验 `productUrl` 和条目 `url` 必须是 http(s) 链接。

示例：

```json
{
  "id": "airalo",
  "url": "https://www.airalo.com/discover-esim",
  "productUrl": "https://www.airalo.com/",
  "plans": [
    "Discover Global 1GB/7天 $8.50",
    { "text": "Japan 5GB/30天 $11", "url": "https://www.airalo.com/japan-esim" }
  ]
}
```

## 数据维护

### eSIM（`data/esim/`）

- `esims.json`：服务商与套餐数据（人工维护）。`category`：`data` 纯流量 / `real` 真号码 / `virtual` 虚拟号码；`capabilities`：`data` / `sms` / `voice`；`productUrl` 可选（商品页）；`plans` 每项为字符串或 `{ text, url }`。
- `guides.json`：推荐语与阅读说明。
- `referrals.json`：推广码 / 推广链接配置（key 是服务商 `id`，已预置 74 家）。字段：`url`、`code`、`codeParam`、`label`、`note`、`program`、`programUrl`。
- `refresh-report.json`：每日链接核查报告（脚本生成）。

### 接码（`data/sms/`）

- `platforms.json`：172 家平台（人工维护）。字段：`id`、`name`、`category`（`foreign` / `domestic` / `free`）、`caps`（`alipay` / `rent` / `api`）、`kind`、`status`（`active` / `warning` / `discontinued`）、`statusLabel`、`summary`、`highlights`（每项为字符串或 `{ text, url }`）、`note`、`url`、`productUrl`（可选，商品页）。
- `referrals.json`：推广码 / 推广链接配置（key 是平台 `id`，已预置 172 家）。
- `link-status.json`、`live-prices.json`：脚本生成。

### VPS（`data/vps/`）

- `deals.json`：99 家商家（人工维护）。字段：`name`、`category`（`cheap` / `asia` / `cloud`）、`caps`（`a` 支付宝 / `f` 有免费 / `h` 香港机房）、`tagline`、`plans`（每项为字符串或 `{ text, url }`）、`notes`、`url`、`productUrl`（可选，商品页）、`status`（`warn` / `dead` / `null`）、`statusLabel`。
- `referrals.json`：推广码 / 推广链接配置（key 是商家 `name`，已预置 99 家）。
- `link-status.json`：脚本生成。

### 港卡 / 国际卡（`data/cards/`）

- `cards.json`：19 张卡（人工维护）。`category`：`hk` 港卡（有实体卡）/ `virtual` 虚拟银行 / `sg` 新加坡卡 / `cn` 国内国际卡（0 年费）/ `u` U 卡；字段：`id`、`name`、`category`、`tagline`、`inviteCode`（邀请码，可为 `null`）、`highlights`（每项为字符串或 `{ text, url }`）、`note`、`url`、`productUrl`（可选）。
- 邀请码直接写在对应卡片的 `inviteCode` 字段，页面会展示并支持一键复制；`pnpm validate` 会校验分类、字段与链接格式。
- 港卡数据为人工整理，不参与每日自动刷新；修改后提交推送即可重新构建部署。

日常改数据只需编辑 `data/` 下对应 JSON，提交推送即可；每日定时任务会自动刷新链接状态并重新部署。
