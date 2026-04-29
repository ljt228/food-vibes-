# FoodVibe 部署说明

当前项目是纯静态站点，不需要构建命令。

## 部署前检查

```bash
cd C:\Users\admin\food-vibes
node --check data.js
node --check app.js
node --check place.js
```

## 方案一：Netlify 手动部署

1. 打开 Netlify。
2. 选择 `Add new site`。
3. 选择 `Deploy manually`。
4. 把 `food-vibes` 文件夹拖进去。
5. 等待部署完成，Netlify 会生成一个公网链接。

这是最快的预览上线方式。

## 方案二：Vercel 部署

1. 把 `food-vibes` 提交到 GitHub 仓库。
2. 打开 Vercel。
3. 选择 `Add New Project`。
4. 导入 GitHub 仓库。
5. Framework Preset 选择 `Other`。
6. Build Command 留空。
7. Output Directory 填 `.`。
8. 点击 Deploy。

项目里的 `vercel.json` 已包含基础安全响应头。

## 方案三：Cloudflare Pages 部署

1. 把 `food-vibes` 提交到 GitHub 仓库。
2. 打开 Cloudflare Pages。
3. 连接对应仓库。
4. Framework preset 选择 `None`。
5. Build command 留空。
6. Build output directory 填 `/` 或 `.`。
7. 点击 Deploy。

项目里的 `_headers` 可被 Cloudflare Pages 读取。

## 重要限制

- 当前数据保存在访问者自己的浏览器 `localStorage` 中。
- 上线后，用户提交内容不会自动进入你的后台。
- 真正运营前需要接入数据库，例如 Supabase。
- `sitemap.xml` 里的 `https://example.com/` 需要替换成你的真实域名。

## 上线后的下一步

1. 替换 `sitemap.xml` 域名。
2. 配置自定义域名。
3. 接入 Supabase 保存地点、投稿和审核状态。
4. 增加管理员登录权限。
