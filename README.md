# lucas-blog-web

`卢卡斯少` 个人博客与产品作品集的 React 前端。公开站点覆盖首页、文章、作品、关于与 404；创作者后台覆盖登录、文章、作品、分类标签和站点资料。

公开站默认头像为 `public/avatar.jpg`。当后台 `avatarUrl` 为空时展示该像素风原图；管理员仍可在 `/admin/settings` 覆盖头像。公开页的社交与联系模块由 `src/config/features.ts` 中的 `PUBLIC_SHOW_SOCIAL_LINKS` 控制，当前默认关闭，后台编辑能力保持不变。

后端仓库：[lucas-shao/lucas-blog-server](https://github.com/lucas-shao/lucas-blog-server)  
接口契约：[`docs/api-contract-v1.0.md`](docs/api-contract-v1.0.md)

## 技术栈

- Vite + React 19 + TypeScript（strict）
- React Router
- Vitest + Testing Library
- 设计变量来自 [`src/styles/tokens.css`](src/styles/tokens.css)

后台路由与 Markdown 编辑器按需加载，公开页不打包管理端代码。

## 本地开发

```bash
cp .env.example .env
npm install
npm run dev
```

默认开发地址：`http://localhost:5173`

`VITE_API_BASE_URL` 留空时，Vite 会把 `/api` 和 `/uploads` 代理到 `http://localhost:8080`。请先启动后端，并保证 CORS 允许 `http://localhost:5173`。

如前后端不同源，把 `VITE_API_BASE_URL` 设为 API 源，例如 `http://localhost:8080`。浏览器请求会带上 `credentials: 'include'`。

## 脚本

| 命令 | 说明 |
|---|---|
| `npm run dev` | 启动开发服务器 |
| `npm run typecheck` | TypeScript 检查 |
| `npm run lint` | ESLint |
| `npm test` | 单元 / 组件测试 |
| `npm run build` | 类型检查并产出生产包 |
| `npm run preview` | 预览生产包 |

## 后端联调

1. 按后端 README 启动 API（默认 `8080`）。
2. 使用后端初始化的管理员账号登录 `/admin/login`。
3. 管理端写操作会先请求 `GET /api/v1/admin/auth/csrf`，并在 `POST` / `PUT` / `DELETE` 上附带 `X-XSRF-TOKEN`。
4. 业务时间一律按 `Asia/Shanghai` 展示：前台 `YYYY-MM-DD`，后台 `YYYY-MM-DD HH:mm:ss`。

## 生产构建与部署

```bash
npm ci
npm run build
```

将 `dist/` 交给静态托管，并把前端路由回退到 `index.html`。生产环境建议同源反向代理 `/api` 与 `/uploads` 到 Spring Boot。

`public/robots.txt` 禁止收录 `/admin`。默认分享图为 `public/og-default.png`（1200×630），文案固定为 `卢卡斯少`。公开界面品牌名统一为「卢卡斯少」；`lucas-shao` 仅保留在 GitHub 账号与仓库等技术标识中。

## 设计与需求文档

- [`docs/prd-v1.0.md`](docs/prd-v1.0.md)
- [`docs/design-spec-v1.0.md`](docs/design-spec-v1.0.md)
- [`docs/api-contract-v1.0.md`](docs/api-contract-v1.0.md)
