# 贪吃蛇小游戏

一个可直接部署的贪吃蛇项目，包含：

- 前端游戏界面
- `Express` 后端接口
- `SQLite` 本地成绩持久化
- 游戏页内排行榜入口

## 环境要求

- `Node.js >= 20.19.0`
- `npm >= 10`

## 本地开发

安装依赖：

```bash
npm install
```

启动前后端开发环境：

```bash
npm run dev
```

启动后可访问：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:3001`
- 健康检查：`http://localhost:3001/api/health`

## 生产运行

先构建前端：

```bash
npm run build
```

再启动生产服务：

```bash
npm start
```

生产模式下，`Express` 会：

- 提供 `/api/*` 接口
- 直接托管 `dist` 目录中的前端页面
- 通过同域名同时提供游戏页面和排行榜数据

## Railway 部署

这个项目已经带好 `railway.json`，适合直接部署到 `Railway`。

### 1. 推到 GitHub

在项目根目录执行：

```bash
git init
git add .
git commit -m "feat: prepare snake game for railway deploy"
```

然后把仓库推到 GitHub。

### 2. 在 Railway 创建项目

- 打开 [Railway](https://railway.app/)
- 选择 `New Project`
- 选择 `Deploy from GitHub repo`
- 选择这个仓库

Railway 会自动读取：

- `package.json`
- `railway.json`

并执行：

- 构建命令：`npm run build`
- 启动命令：`npm start`

### 3. 配置持久化数据卷

这一步很重要。因为排行榜使用 `SQLite`，如果不挂持久化卷，部署后重启或重新发布时数据可能丢失。

在 Railway 里：

- 打开你的服务
- 添加 `Volume`
- 挂载路径建议填写：`/data`

然后添加环境变量：

```text
DATABASE_PATH=/data/leaderboard.sqlite
```

这样排行榜数据会保存在挂载卷里，而不是临时文件系统里。

### 4. 获取分享链接

部署成功后，Railway 会生成一个公开域名，例如：

```text
https://your-app-name.up.railway.app
```

把这个网址发给别人，对方就能直接打开玩。

## SQLite 数据位置

本地默认数据库文件：

```text
server/data/leaderboard.sqlite
```

如果设置了环境变量 `DATABASE_PATH`，就会优先使用你指定的位置。

例如在 Railway 中：

```text
DATABASE_PATH=/data/leaderboard.sqlite
```

## 本地验证

建议按这个顺序检查：

1. 执行 `npm run dev`
2. 打开 `http://localhost:5173`
3. 点击“开始游戏”
4. 故意结束一局，确认页面出现成绩提交反馈
5. 切到“排行榜”，确认能看到最新记录
6. 检查数据库文件是否生成

如果你本地装了 `sqlite3`，还可以执行：

```bash
sqlite3 server/data/leaderboard.sqlite
```

进入后查询：

```sql
.tables
SELECT id, player, score, created_at FROM scores ORDER BY score DESC, id ASC;
```

## 关键接口

- `GET /api/health`：检查服务状态
- `GET /api/leaderboard`：查询排行榜
- `POST /api/scores`：提交成绩
