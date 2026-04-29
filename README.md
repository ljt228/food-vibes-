# Food Vibes

Food Vibes 是一个面向城市美食与旅行地点分享的静态站点 MVP。

## 功能

- 首页卡片流展示地点推荐
- 城市、类型、关键词筛选
- 地点详情页（支持分享链接）
- 投稿入口与基础后台原型
- 本地数据导入/导出（JSON）
- 静态部署配置（Vercel / Netlify / Cloudflare Pages）

## 本地运行

直接打开 `index.html`，或在项目目录运行：

```bash
npx serve .
```

## 部署

详细步骤见 `DEPLOY.md`。

当前项目为纯静态站：

- Build Command: 留空
- Output Directory: `.`

可直接部署到：

- Vercel
- Netlify
- Cloudflare Pages

## 推荐上线流程（Vercel）

1. 将仓库推送到 GitHub。
2. 在 Vercel 导入该 GitHub 仓库。
3. 保持默认静态配置（无需构建命令）。
4. 部署成功后绑定自定义域名。
5. 将 `sitemap.xml` 中的 `https://example.com/` 替换为真实域名。

## 数据维护

- 在页面中通过后台入口编辑地点内容
- 使用“导出 JSON”备份数据
- 使用“导入 JSON”恢复或批量导入数据
- 当前为 `localStorage` 本地存储，不是多人共享数据库

## 后续建议

1. 接入 Supabase（PostgreSQL + Auth + Storage）
2. 增加审核流、上下架和权限控制
3. 增加来源链路管理，完善内容合规
4. 升级到 Next.js 以优化 SEO 与工程化部署

## 项目结构

- `index.html`：首页与后台原型入口
- `place.html`：地点详情页
- `data.js`：种子数据与本地存储逻辑
- `app.js`：首页交互逻辑
- `place.js`：详情页逻辑
- `styles.css`：样式
- `DEPLOY.md`：部署说明
- `vercel.json`：Vercel 配置
- `netlify.toml`：Netlify 配置
