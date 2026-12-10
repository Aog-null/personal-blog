# 拾光集 · 个人博客

一个基于 **Next.js 15（App Router）+ Supabase** 的个人博客初版，支持本地零配置预览。

## 快速开始

```bash
cd personal-blog
npm install
npm run dev
```

- 站点地址：<http://localhost:3000>
- 后台入口：<http://localhost:3000/admin>
- 留言管理：<http://localhost:3000/admin> ｜ 文章管理：<http://localhost:3000/admin/posts>
- 用户管理：<http://localhost:3000/admin/users>（仅管理员）
- 我的账号：<http://localhost:3000/admin/account>
- 注册账号：<http://localhost:3000/register> ｜ 找回密码：<http://localhost:3000/forgot-password>
- 本地默认管理员：`admin@example.com` / `admin123`（首次登录后请尽快修改）

> 默认没有配置 Supabase，页面会使用内置种子数据，文章、留言与账号写入本地 `.data/` 目录，因此无需数据库即可完整体验。

## 已实现功能

| 模块 | 说明 |
| --- | --- |
| 首页 | 个人简介、最新 3 篇随笔、留言板（发布 + 展示已审核留言） |
| 随笔 | 按分类 / 标签筛选归档，支持标题、摘要、正文与标签的关键词搜索；文章详情页支持 Markdown、表格、代码块、目录与阅读进度 |
| 相册 | 3 个主题分组、9 张本地插画，点击查看大图，支持左右方向键 / Esc |
| 关于我 | 个人简介、联系方式、站点技术说明 |
| 留言板 | 昵称 + 内容校验、提交后进入待审核状态、只展示已通过留言 |
| 留言管理 | 登录后按状态筛选、通过 / 拒绝 / 撤下 / 删除留言 |
| 文章管理 | 新建 / 编辑 / 删除文章，Markdown 实时预览、草稿与发布状态 |
| 多用户 | 管理员为其他人创建邮箱账号；支持管理员 / 编辑两种角色、停用启用、重置密码 |
| 注册 / 找回密码 | 开放自助注册，默认「成员」无后台权限，需管理员开通；配置邮件服务后注册需邮箱验证，支持邮件自助重置密码 |
| 个人账号 | 所有后台用户都可以修改自己的登录密码 |
| SEO | 文章结构化数据、canonical、sitemap.xml、robots.txt、RSS 订阅（/feed.xml） |

示例文章、照片、人物资料和联系方式均为占位内容，可直接替换。

## 目录结构

```
personal-blog/
├─ app/                    # 页面与 API 路由
│  ├─ page.tsx             # 首页（含留言板）
│  ├─ posts/               # 随笔归档（搜索 / 筛选）+ 详情（目录 / 阅读进度）
│  ├─ gallery/             # 相册
│  ├─ about/               # 关于我
│  ├─ admin/               # 留言 / 文章 / 用户管理 + 我的账号
│  ├─ register/            # 自助注册
│  ├─ forgot-password/     # 找回密码
│  ├─ reset-password/      # 重置密码
│  ├─ verify-email/        # 邮箱验证
│  ├─ sitemap.ts           # 站点地图
│  ├─ robots.ts            # 爬虫规则
│  ├─ feed.xml/            # RSS 订阅
│  └─ api/                 # 留言、登录、账号、文章与用户管理接口
├─ components/             # 页面组件
├─ lib/
│  ├─ seed/                # 本地种子数据（文章 / 相册 / 留言 / 账号）
│  ├─ data/repository.ts   # 统一数据访问层（Supabase ↔ 本地）
│  ├─ data/local.ts        # 本地留言文件存储
│  ├─ data/local-posts.ts  # 本地文章文件存储
│  ├─ data/local-users.ts  # 本地账号文件存储
│  ├─ data/local-auth-tokens.ts # 本地验证 / 重置令牌
│  ├─ auth-tokens.ts       # 令牌生成、校验与消费
│  ├─ email.ts             # Resend 邮件发送与邮件模板
│  ├─ password.ts          # scrypt 密码哈希与校验
│  ├─ user-input.ts        # 邮箱 / 密码 / 角色校验
│  ├─ post-input.ts        # 文章表单校验与摘要生成
│  ├─ toc.ts               # 从 Markdown 提取文章目录
│  ├─ supabase.ts          # Supabase 客户端（仅服务端）
│  └─ auth.ts              # 登录会话签名与当前用户解析
├─ public/gallery/         # 相册图片（SVG）
├─ .data/                  # 本地模式运行时生成的 JSON 数据（已 gitignore）
└─ supabase/
   ├─ migrations/202612050001_init.sql  # 文章 / 相册 / 留言
   ├─ migrations/202612050002_users.sql # 后台账号
   └─ seed.sql                          # 示例数据（含默认管理员）
```

## 本地数据模式

- 首次启动时会用 `lib/seed` 初始化 `.data/posts.json`、`.data/messages.json` 和 `.data/users.json`。
- 后台对文章、留言、账号的修改会直接写入这些文件，刷新页面即可看到效果。
- 想恢复初始示例数据，停止服务后删除 `.data/` 目录再重新启动即可（管理员会恢复为 `admin@example.com / admin123`）。
- 该模式适合本地预览；多实例 / Serverless 部署请接入 Supabase。

## 接入 Supabase

1. 在 [Supabase](https://supabase.com) 创建项目。
2. 打开 **SQL Editor**，依次执行：
   - `supabase/migrations/202612050001_init.sql`
   - `supabase/migrations/202612050002_users.sql`
   - `supabase/migrations/202612050003_auth_tokens.sql`
   - `supabase/migrations/202612050004_member_role.sql`
   - `supabase/seed.sql`

   > 已经初始化过旧版的数据库，只需补执行 `202612050002_users.sql`、`202612050003_auth_tokens.sql`、`202612050004_member_role.sql` 和 `seed.sql` 末尾的账号插入部分。

3. 复制 `.env.example` 为 `.env.local`（仓库中已附带本地预览用的 `.env.local`），填写：

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_SESSION_SECRET=换成一个足够长的随机字符串
RESEND_API_KEY=re_xxxxxxxx
EMAIL_FROM="拾光集 <no-reply@your-domain.com>"
```

4. 重启 `npm run dev`。配置检测到 URL 与 Key 后，会自动切换到 Supabase，无需改代码。登录和用户管理依赖 `users` 表，因此必须配置 `SUPABASE_SERVICE_ROLE_KEY`。

### 环境变量说明

| 变量 | 是否必需 | 用途 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 部署时建议设置 | 站点公开地址，用于 canonical、sitemap 与 RSS；本地默认 `http://localhost:3000` |
| `NEXT_PUBLIC_SUPABASE_URL` | 接入 Supabase 时必需 | 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 接入 Supabase 时必需 | 公开读取密钥；受 RLS 约束 |
| `SUPABASE_SERVICE_ROLE_KEY` | 后台登录 / 审核 / 用户管理必需 | 服务端密钥，绕过 RLS；**绝不能加 `NEXT_PUBLIC_` 前缀** |
| `ADMIN_SESSION_SECRET` | 生产必需 | 登录会话 Cookie 的签名密钥 |
| `RESEND_API_KEY` | 需要邮件功能时必需 | Resend 发信密钥；配置后注册需邮箱验证，并支持邮件找回密码 |
| `EMAIL_FROM` | 可选 | 发件人，例如 `拾光集 <no-reply@your-domain.com>`；未设置时使用 Resend 测试地址 |

> 使用 `onboarding@resend.dev` 测试发件地址时，邮件只能发送到 Resend 账号本人的邮箱；正式使用请在 Resend 验证自己的域名，并把 `EMAIL_FROM` 改成该域名下的地址。

### 数据表

- `posts`：文章（`slug`、`category`、`tags[]`、`status`、`published_at`）
- `gallery_groups` / `gallery_images`：相册分组与图片
- `messages`：留言（`status` 为 `pending / approved / rejected`）
- `users`：后台账号（`email`、`name`、`role`、`status`、`password_hash`）
- `auth_tokens`：邮箱验证 / 密码重置令牌（只存 SHA-256 哈希，含有效期与使用时间）

RLS 已开启：匿名用户只能读取已发布文章、相册和已通过留言，并且只能插入 `pending` 留言；审核、文章管理与账号管理通过服务端 `service_role` 完成。`users` 与 `auth_tokens` 表不开放任何匿名策略。

## 多用户与权限

- **默认管理员**：`admin@example.com` / `admin123`，首次登录后请立即在「我的账号」修改密码。
- **创建账号**：管理员进入「用户管理」，填写显示名称、邮箱、初始密码和角色，创建后把邮箱与密码发给对方，对方在 `/admin` 登录即可。
- **角色权限**：
  - 管理员：留言、文章、用户管理全部权限。
  - 编辑：可管理留言与文章，不能进入用户管理，也不能调用用户管理接口。
  - 成员：可以登录和修改自己的密码，但没有后台权限，访问文章 / 留言管理会提示联系管理员开通。
- **账号操作**：管理员可以调整角色、重置密码、停用 / 启用、删除其他账号；不能停用或删除当前登录的自己，避免把自己锁在门外。
- **修改密码**：所有登录用户都可以在「我的账号」修改自己的密码；管理员停用账号后，对方现有登录会立即失效。
- **安全实现**：密码使用 `scrypt` 加盐哈希；登录会话为 HttpOnly 签名 Cookie；每次请求都会重新校验账号是否存在且处于启用状态。
- **账号来源**：既可由管理员在「用户管理」创建，也支持 `/register` 自助注册；自助注册的账号默认为「成员」，需要管理员在用户管理中调整为编辑或管理员后才能管理内容。

## 注册与找回密码（双模式）

是否配置 `RESEND_API_KEY` 决定运行模式，代码无需改动：

| 模式 | 注册 | 找回密码 |
| --- | --- | --- |
| 未配置邮件服务（默认，可离线） | 提交后立即创建并启用账号（成员角色），可直接登录 | 页面提示联系管理员，由管理员在「用户管理」重置 |
| 配置了 Resend | 账号先进入 `pending`，发送验证邮件；点击 `/verify-email` 链接后启用为成员 | 在 `/forgot-password` 输入邮箱，收到 1 小时内有效的重置链接 |

> 两种模式下，自助注册的账号都只有「成员」角色，不能管理文章与留言；管理员在「用户管理」里把它设为编辑或管理员后才会获得对应权限。

- 注册入口：<http://localhost:3000/register>；忘记密码：<http://localhost:3000/forgot-password>
- 验证邮件 24 小时内有效，重置邮件 1 小时内有效；令牌只保存哈希，且只能使用一次。
- 邮件里的链接使用 `NEXT_PUBLIC_SITE_URL` 拼接。本地测试如果邮件里是 `localhost`，需要在本机浏览器打开；正式部署请把它改成公网地址。
- 没收到验证邮件时，可以联系管理员在「用户管理」中直接启用账号。

## 构建与生产启动

```bash
npm run build
npm run start
```

默认地址仍为 <http://localhost:3000>。

## 已知限制 / 后续可做

- 本地模式下文章、留言、账号与验证令牌分别存于 `.data/posts.json`、`.data/messages.json`、`.data/users.json`、`.data/auth-tokens.json`，仅适合单机预览；部署到 Serverless 环境请接入 Supabase。
- 相册图片目前是 `public/gallery` 下的静态 SVG，尚无图片上传功能；文章编辑器也暂不支持直接上传配图。
- 文章编辑器为纯 Markdown 文本编辑 + 实时预览，不支持富文本块编辑。
- 账号系统为项目内置实现（未使用 Supabase Auth）；不配置邮件服务时可以完全离线使用，但无法发送验证邮件和找回密码邮件。
- 登录、注册与找回密码接口暂未加入频率限制与验证码，公开部署前建议补充。
- 示例人物「林深」及其联系方式均为占位内容，请替换为真实信息。
