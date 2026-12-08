# 个人主页 + Todo V4.0 RC（React Router 多页面）

Web 编程第 13 周作业：在 W12 的 React + TypeScript 项目上做**工程升级**，不是重写 Todo。
单页应用拆成三个路由页面，站内导航换成 `Link` / `NavLink`，再用 `tsc --noEmit`、`vite build`、
`vite preview` 三道检查验证交付物。

| 版本 | 关键变化 |
| --- | --- |
| V1.0 | 语义化 HTML 简历 + 手工 DOM 的 Todo |
| V2.0 | 数据驱动：`todos` 数组 + `render()` |
| V3.0 | Vite 工程化 + TypeScript strict + ESLint + Vitest |
| V4.0 | React 组件拆分（W11）+ Context 主题与 localStorage 持久化（W12） |
| **V4.0 RC** | **React Router 6 三个路由、NavLink 导航、生产构建与预览验证（W13）** |

## 一、这一版做了什么

1. **页面拆分**：新增 `src/pages/`，`HomePage`（简历首页 + 路由说明）、`TodoPage`（接管原
   `components/TodoApp.tsx` 的状态逻辑）、`NotFoundPage`（兜底页，回显被访问的路径）。
2. **路由表**：`src/App.tsx` 只做三件事 —— `BrowserRouter`、`Routes` 三条规则、导航与页脚的公共布局。
3. **导航**：`components/SiteNav.tsx` 用 `NavLink`，靠 `isActive` 出 `is-active` 类名 +
   `aria-current="page"` 表达当前页，不额外存"现在在哪一页"的 State。
4. **入口收口**：`index.html` 只剩 `<div id="root"></div>`；`body` 从 `grid-template-areas` 改成
   flex 纵排 + `#root { display: contents }`，让路由内容参与原布局。
5. **主题与数据**：`ThemeProvider` 留在 `main.tsx`（`BrowserRouter` 之外），切页不重挂，主题跨页保持；
   `todos` 仍是页面内 State，切页靠 `localStorage` 惰性初始化恢复。

```tsx
// src/App.tsx
<BrowserRouter>
  <SiteNav />
  {/* v6 按匹配程度选择页面，与书写顺序无关；* 只兜底没被任何规则匹配到的路径 */}
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/todos" element={<TodoPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
  <footer>…</footer>
</BrowserRouter>
```

## 二、目录结构

```
src/
├── App.tsx                 # 路由表 + 布局（BrowserRouter / SiteNav / Routes / footer）
├── App.test.tsx            # 4 条路由用例：首页、/todos、未知路径兜底、切页后数据恢复
├── components/             # W11/W12 业务组件原样保留（TodoForm/TodoList/TodoItem/ThemeToggle）
│   └── SiteNav.tsx         # 本周新增：NavLink 站内导航
├── pages/                  # 本周新增：HomePage / TodoPage / NotFoundPage
├── theme/ThemeContext.tsx  # W12：Context 主题（默认值 undefined，脱离 Provider 直接抛错）
├── todo.ts / actions.ts    # W10 数据层纯函数，一行未改
└── main.tsx                # ThemeProvider 包住 App，全项目唯一一次 DOM 查询
```

## 三、脚本

```bash
npm run dev      # 开发服务器（默认 5173，代理只在 dev 生效）
npx tsc --noEmit # 项目模式类型检查（不要传单个文件）
npm run build    # tsc --noEmit && vite build，产物进 dist/
npm run preview  # 预览 dist/，默认 4173（端口被占时会换号，可用 -- --port 4173 固定）
npm run test     # vitest run，当前 56 条全绿
npm run lint     # eslint src/，无输出、退出码 0
```

三道检查各管一段：`tsc` 查类型、`build` 出产物、`preview` 验产物；构建成功不等于类型正确，
预览正常也不等于交付完成。

## 四、验证记录

- **单测**：56 条（W12 的 52 条 + 本周 4 条路由用例），`npx vitest run --no-cache` 全绿。
- **构建**：`vite v5.4.21`，45 modules，`dist/index.html 0.62 kB`、CSS `11.43 kB`、JS `178.59 kB`。
- **预览内逐项验证**（`scripts/shoot13.mjs` 用 CDP 真点，脚本会把每一条断言打印到终端）：
  首页 `/` → 高亮"首页"；点 `NavLink` 进 `/todos` → 3 条任务渲染、高亮切到"任务管理"；
  在任务页切深色 → 回首页仍是 dark（Provider 没重挂）；`history.back()/forward()` 视图随 URL；
  直接刷新 `/todos` 仍是 TodoPage（预览自带 SPA 回退）；`/nope` 进兜底页并回显路径。
- **截图**：`docs/images/shot1-home.png` … `shot5-todos-refresh.png`，由同一个脚本在同一跑里产出。
- **AI 协作日志**：`docs/[王梓健][2024150200]AI协作日志W13.docx`。

## 五、踩过的坑

1. `NavLink to="/"` 不加 `end` 时在 `/todos` 上也高亮 —— v6 的 `NavLink` 默认前缀匹配。
2. 首页第一版用 `<a href="/">`，"返回首页"会整页重载：React 树重建、Provider 重挂、主题闪回 light。
3. `localStorage` 的 key 一旦写成 `todo-list`（而不是 W12 的 `todos`），列表永远是空的且不报错。
4. `vite preview` 默认只监听 `::1`，用 `127.0.0.1:4173` 连不上，换 `localhost` 才行。
5. 改了代码没重新 `build` 就 `preview`，看到的是旧产物；`dist` 里的文件名 hash 不变就是证据。
6. `react-router` 6.28 会打两条 v7 future flag 警告（`v7_startTransition`、`v7_relativeSplatPath`），
   属于 v7 迁移准备，本周不开。
7. 首次 `npm run test` 通过后，Vitest 写缓存报过一次权限错误；加 `--no-cache` 重跑正常。

## 六、本地跑起来

```bash
npm install
npm run dev      # 或 npm run build && npm run preview
```

> `node_modules/`、`dist/`、`.env` 均已在 `.gitignore` 中排除；`.env.example` 只放占位值。