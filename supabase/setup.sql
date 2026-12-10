-- =============================================================
-- 拾光集 · 个人博客初始化迁移
-- 在 Supabase 控制台的 SQL Editor 中执行，或使用 supabase db push
-- =============================================================

create extension if not exists pgcrypto;

-- ---------- 文章 ----------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default '随笔',
  tags text[] not null default '{}',
  cover_url text,
  status text not null default 'published' check (status in ('draft', 'published')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_status_published_at_idx
  on public.posts (status, published_at desc);
create index if not exists posts_category_idx on public.posts (category);
create index if not exists posts_tags_idx on public.posts using gin (tags);

-- ---------- 相册分组 ----------
create table if not exists public.gallery_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- 相册图片 ----------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.gallery_groups (id) on delete cascade,
  url text not null,
  caption text not null default '',
  alt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists gallery_images_group_idx on public.gallery_images (group_id);

-- ---------- 留言 ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(btrim(nickname)) between 1 and 20),
  content text not null check (char_length(btrim(content)) between 2 and 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists messages_status_created_at_idx
  on public.messages (status, created_at desc);

-- ---------- updated_at 自动更新 ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row
  execute function public.set_updated_at();

-- ---------- 行级安全（RLS） ----------
alter table public.posts enable row level security;
alter table public.gallery_groups enable row level security;
alter table public.gallery_images enable row level security;
alter table public.messages enable row level security;

-- 文章：公开只读已发布内容，草稿仅后台可见
drop policy if exists "published posts are publicly readable" on public.posts;
create policy "published posts are publicly readable"
  on public.posts for select
  using (status = 'published');

-- 相册：公开可读
drop policy if exists "gallery groups are publicly readable" on public.gallery_groups;
create policy "gallery groups are publicly readable"
  on public.gallery_groups for select
  using (true);

drop policy if exists "gallery images are publicly readable" on public.gallery_images;
create policy "gallery images are publicly readable"
  on public.gallery_images for select
  using (true);

-- 留言：公开只能读到已通过的；匿名可以提交待审核留言
drop policy if exists "approved messages are publicly readable" on public.messages;
create policy "approved messages are publicly readable"
  on public.messages for select
  using (status = 'approved');

drop policy if exists "anyone can submit pending messages" on public.messages;
create policy "anyone can submit pending messages"
  on public.messages for insert
  with check (status = 'pending');

-- ---------- 权限 ----------
grant usage on schema public to anon, authenticated;
grant select on public.posts, public.gallery_groups, public.gallery_images to anon, authenticated;
grant select on public.messages to anon, authenticated;
grant insert on public.messages to anon, authenticated;

-- 审核 / 删除等写操作通过服务端 service_role key 完成（service_role 绕过 RLS）。


-- =============================================================
-- 拾光集 · 多用户账号
-- 在 Supabase SQL Editor 中执行，或使用 supabase db push
-- =============================================================

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text,
  email text unique,
  name text not null,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  password_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists users_role_idx on public.users (role);
create unique index if not exists users_username_lower_key on public.users (lower(username));

-- 账号仅供服务端校验与用户管理使用：开启 RLS 且不创建任何公开策略，
-- 只有 service_role key 可以读写。请确保服务端配置了 SUPABASE_SERVICE_ROLE_KEY。
alter table public.users enable row level security;

comment on table public.users is '后台登录账号，密码使用 scrypt 哈希；仅 service_role 可访问。';


-- =============================================================
-- 拾光集 · 邮箱验证与密码重置令牌
-- 在 202612050002_users.sql 之后执行
-- =============================================================

-- 账号状态新增 pending（等待邮箱验证）
alter table public.users drop constraint if exists users_status_check;
alter table public.users
  add constraint users_status_check
  check (status in ('active', 'disabled', 'pending'));

create table if not exists public.auth_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  type text not null check (type in ('verify_email', 'reset_password')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists auth_tokens_user_idx
  on public.auth_tokens (user_id, type);

-- 令牌只由服务端读写：开启 RLS 且不创建任何公开策略。
alter table public.auth_tokens enable row level security;

comment on table public.auth_tokens is '邮箱验证与密码重置令牌，仅保存 SHA-256 哈希；仅 service_role 可访问。';


-- =============================================================
-- 拾光集 · 成员角色（自助注册默认无后台权限）
-- 在 202612050003_auth_tokens.sql 之后执行
-- =============================================================

alter table public.users drop constraint if exists users_role_check;
alter table public.users
  add constraint users_role_check
  check (role in ('admin', 'editor', 'member'));

comment on column public.users.role is 'admin=管理员，editor=编辑，member=成员（无后台权限，需管理员开通）';


-- =============================================================
-- service_role 表权限
-- RLS 对 service_role 不生效，但表级 GRANT 仍需显式授予，
-- 否则后台登录等使用服务端密钥的接口会报 permission denied。
-- =============================================================

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;


-- =============================================================
-- 拾光集 · 本地种子数据（与 lib/seed 内容一致）
-- 在 Supabase SQL Editor 中执行，可重复运行
-- =============================================================

insert into public.posts (slug, title, excerpt, content, category, tags, status, published_at)
values
  (
    'nextjs-supabase-personal-site',
    '用 Next.js 和 Supabase 搭一个自己的小站',
    '从「想有个地方写字」到真正跑起来，记录这次把博客重新捡起来的选型、表结构和踩过的小坑。',
    $body$这个站是某个周末下午开始动的工。起因很简单：收藏夹里躺着几十篇「以后要写」的草稿，却始终没有一个安静的地方把它们放好。

## 为什么又做了一个博客

社交平台适合表达，但不适合归档。三年前写下的东西，很容易被新的信息流冲走。我想要的是一个足够慢的地方：打开就能读，读完了能留下来。

所以这次的目标很克制：

- 能写文章，能按分类和标签找回来
- 有一个相册，放一些不想配文字的照片
- 有一个留言板，但不需要即时，也不需要热闹

## 技术选型：少即是多

前端用 Next.js 的 App Router，数据层交给 Supabase。理由不是它们有多新，而是这两样东西加在一起，能把「写内容」之外的事情压到最少。

~~~ts
// 一次典型的查询，服务端直接取数
const { data } = await supabase
  .from("posts")
  .select("*")
  .eq("status", "published")
  .order("published_at", { ascending: false });
~~~

没有额外的状态管理，没有复杂的构建脚本。文章存在数据库里，页面在服务端渲染，样式手写——这大概是我能维护得动的极限。

## 数据表其实只有四张

`posts` 存文章，`gallery_groups` 和 `gallery_images` 存相册，`messages` 存留言。留言默认是 `pending`，审核之后才会出现在首页。

| 表 | 用途 | 关键字段 |
| --- | --- | --- |
| posts | 文章 | slug、category、tags |
| gallery_groups | 相册分组 | slug、title |
| gallery_images | 相册图片 | group_id、url |
| messages | 留言 | nickname、status |

## 部署前记得的三件事

1. 把 `SUPABASE_SERVICE_ROLE_KEY` 只放在服务端，永远不要加 `NEXT_PUBLIC_` 前缀。
2. 给 `messages` 开启 RLS，匿名用户只允许插入 `pending` 状态的记录。
3. 后台密码不要用默认值，换成一段足够长的随机字符串。

写到这里，窗外开始下雨。这个站还很简陋，但至少，它已经可以装下第一篇真正的文章了。$body$,
    '技术',
    array['Next.js', 'Supabase', '全栈'],
    'published',
    '2026-11-28T20:15:00+08:00'
  ),
  (
    'morning-in-the-mountains',
    '在山里过一个没有信号的早晨',
    '周六凌晨四点出发，走了三个小时，只为了看一次雾散。没有信号的那半天，反而记得特别清楚。',
    $body$闹钟响在凌晨四点。天黑得像还没睡醒，背包里塞了两瓶水、一件冲锋衣和半袋面包。

## 上山

前半段路是石阶，走起来无聊，只能听见自己的呼吸。走到半山腰，天边开始泛白，树林从黑色变成深蓝，再慢慢显出绿色。

同行的老周说，看雾要看运气。山下有雾，山上未必有；有雾，也未必肯停在那里等你。

- 四点二十，出发
- 五点五十，到达第一个垭口
- 六点四十，雾从谷底漫上来

## 雾散之前

我们在垭口坐了将近一个小时。风很大，把雾吹得一浪一浪的，远处的山脊一会儿出现，一会儿又消失。

有一阵子，整座山安静得只剩下风声。手机没有信号，反而让人松了一口气——不用回消息，不用想下一件事，只要看着雾。

> 有些风景不是用来看清楚的，是用来待在里面。

后来太阳出来，雾很快散了。我拍了几张照片，但真正留下来的，是那种被雾包裹着的、什么都不用做的感觉。

## 下山

下山的路走得很慢。路过一片杉树林，光从树缝里漏下来，老周在前面停下来，回头说了一句：「下次还来。」

我说好。虽然知道「下次」可能又要等很久。$body$,
    '生活',
    array['山野', '徒步', '随笔'],
    'published',
    '2026-11-12T09:30:00+08:00'
  ),
  (
    'reading-notes-slow',
    '读完一本慢书：把注意力还给自己',
    '一本读了整整两个月的书。它没有教我任何方法，却让我重新找回了慢慢读的能力。',
    $body$这本书是九月开始读的，薄薄三百页，读到了十一月。

## 被算法喂养的阅读

过去几年，我的阅读几乎都发生在手机上：三分钟一篇，看完就划走。信息量很大，但很少有什么真正留下来。

问题不在于碎片，而在于我逐渐失去了读完长文的耐心。看到第三段没有结论，手指就忍不住往上滑。

## 慢下来的方法

这本书没有给答案，它只是把一件事讲得很细：一个木匠如何挑木头，如何等一块木料自然干燥，如何在裂纹出现时改变原来的计划。

读它的过程有点像散步，路线不重要，重要的是沿途的注意力。

- 每天只读十页，不贪多
- 遇到喜欢的句子，抄在本子上
- 读完一章，合上书想一想，再去查资料

## 注意力是有限的

现在我会刻意留出一段时间，不看手机，不戴耳机，只做一件事。哪怕只有二十分钟，也比一边听播客一边刷消息要踏实。

书里有一句话我抄了下来：

> 耐心不是等待的能力，而是不急着离开的能力。

十一月的一个晚上，我读完了最后一段，合上书，坐了很久。窗外的树已经掉光了叶子。那本书没有让我变得更厉害，但让我安静了一点。$body$,
    '阅读',
    array['阅读', '专注'],
    'published',
    '2026-10-26T22:10:00+08:00'
  ),
  (
    'photography-light',
    '照片里的光，是等来的',
    '拍得越多越觉得，好照片很少是「拍到」的，多半是在原地等到的那几分钟。',
    $body$刚开始拍照的时候，我总在找「机位」。后来发现，比机位更重要的是时间。

## 同一扇窗，不同的四十分钟

公司楼下有一扇朝西的窗。下午四点，光会斜斜地切进来，在墙上留一块方形的高光。

我连续拍了大概两个星期。每天那四十分钟，光的颜色都不一样：晴天是暖黄的，阴天是灰蓝的，下过雨的空气里会有一点淡淡的紫。

~~~text
16:00  光很硬，边缘清晰
16:20  光变软，墙上的影子开始发暖
16:40  太阳落到楼后，只剩一条亮线
~~~

## 关于等待

摄影里最不浪漫的部分，是等待。但也是最诚实的部分：光不会因为你想拍就出现，你只能一次次回到同一个地方。

> 一张照片里，藏着你站在那里的时间。

所以我现在出门只带一支定焦镜头，走得不远，在一个地方待得久一点。拍到的照片少了，但每一张都记得是怎么来的。

## 一点私心

相册里的照片大多没有人物。不是因为不喜欢拍人，而是我更喜欢那种「人刚刚离开」的现场感——桌上没喝完的咖啡，椅子上搭着的外套，傍晚还没亮起来的路灯。

那些空着的地方，刚好留给看照片的人。$body$,
    '摄影',
    array['摄影', '光影'],
    'published',
    '2026-10-08T17:40:00+08:00'
  ),
  (
    'css-details-that-matter',
    '那些让页面变好看一点点的小细节',
    '逐句打磨一个页面时，那些几乎察觉不到的小细节，最后会变成「这个网站很舒服」的整体感受。',
    $body$页面好不好看，很多时候不取决于布局，而取决于一些几乎没有存在感的细节。

## 行高比字号更重要

正文 16px 配 1.8 的行高，比 18px 配 1.5 要舒服得多。中文尤其如此——汉字是方块字，字与字之间没有天然的间隙。

~~~css
.prose p {
  font-size: 1.0625rem;
  line-height: 1.9;
  letter-spacing: 0.01em;
}
~~~

## 不要用纯黑和纯白

纯黑的字压在纯白的背景上，对比太强，读久了会累。把背景调成带一点暖色的米白，文字用深褐，画面立刻就柔和下来。

~~~css
:root {
  --paper: #f6f1e8;
  --ink: #211d18;
  --muted: #6f675c;
}
~~~

## 留白要有节奏

标题上方留得多，下方留得少，视觉上标题就会和它下面的内容「粘」在一起。反过来，标题和上一节拉开距离，层次自然就出来了。

## 动效只做 0.2 秒

悬停、展开、淡入，都控制在 0.2 到 0.3 秒之间。再慢就显得拖沓，再快又像闪了一下。曲线用 `ease-out`，东西会显得更轻。

这些小地方单独看都很无聊，但叠在一起，就构成了「舒服」。

## 最后

还有一条：少即是多。页面上每多一个元素，都要问一句它是不是真的必要。大部分时候，答案都是不需要。$body$,
    '技术',
    array['CSS', '设计'],
    'published',
    '2026-09-19T14:05:00+08:00'
  ),
  (
    'winter-night-walk',
    '冬夜散步：城市也有温柔的一面',
    '降温的晚上绕着街区走了四十分钟，发现这座住了五年的城市，还有我没注意过的角落。',
    $body$降温那天晚上，不想回家，就绕着街区走了一圈。

## 十点钟的街道

主干道上的店都关了，只有便利店和一家亮着灯的水果店。老板坐在门口剥柚子，看见我经过，抬头笑了一下。

再往里走，是一条很窄的巷子。两侧的楼房把天空挤成一条，路灯是旧的钠灯，光落在湿漉漉的地面上，是橘黄色的。

## 一些被忽略的角落

- 巷口修鞋的铁皮棚子，晚上收摊后会留一盏小灯
- 二楼有人养了很多绿植，叶子垂下来，像一帘子
- 拐角处的面馆还开着，玻璃上全是雾气

面馆里坐了三个人，都在低头吃面。那种热气腾腾的安静，让人很想推门进去。

## 走慢一点

以前走这条路，都是戴着耳机赶时间。今天没有戴耳机，才发现路灯下有细小的飞虫，才发现梧桐树的影子落在墙上像一张网。

住在这里五年，第一次觉得这座城市有温柔的部分。

回到家，手还是凉的。煮了一杯热水，站在窗边看了一会儿对面的灯。冬夜很长，但偶尔走一走，好像也没那么难熬。$body$,
    '生活',
    array['城市', '散步'],
    'published',
    '2026-09-02T23:20:00+08:00'
  )
on conflict (slug) do nothing;

-- ---------- 相册 ----------
insert into public.gallery_groups (slug, title, description, sort_order)
values
  ('mountains', '山野之间', '雾、树影和雪的边界，都是山给的答案。', 1),
  ('city', '城市切片', '在熟悉的街道里，重新练习观察。', 2),
  ('sea-and-night', '海与星夜', '把快门放慢，夜色就会开始流动。', 3)
on conflict (slug) do nothing;

insert into public.gallery_images (group_id, url, caption, alt, sort_order)
select g.id, item.url, item.caption, item.alt, item.sort_order
from (
  values
    ('mountains', '/gallery/mountain-mist.svg', '雾从山谷里升起来', '青灰色山谷中被晨雾笼罩的层叠山峰', 1),
    ('mountains', '/gallery/forest-light.svg', '光穿过杉树林', '杉树林间斜射下来的暖色晨光', 2),
    ('mountains', '/gallery/snowline.svg', '雪线之上', '雪线之上冷色调的山脊与天空', 3),
    ('city', '/gallery/city-night.svg', '夜里十点的十字路口', '深蓝色夜空下亮着暖灯的城市街口', 1),
    ('city', '/gallery/window-shadow.svg', '下午四点的窗影', '午后阳光透过窗户在墙面留下方形光斑', 2),
    ('city', '/gallery/desk-still.svg', '桌面上的半杯咖啡', '木质桌面上放着半杯咖啡和一本书', 3),
    ('sea-and-night', '/gallery/sea-sunset.svg', '海面收走了最后一小块太阳', '橘红色夕阳沉入海面，水面泛起光带', 1),
    ('sea-and-night', '/gallery/star-trails.svg', '四十分钟的星轨', '深蓝夜空中旋转的星轨与远处山影', 2),
    ('sea-and-night', '/gallery/film-grain.svg', '胶片里的夏天', '带有胶片颗粒感的暖色夏日海边', 3)
) as item(group_slug, url, caption, alt, sort_order)
join public.gallery_groups g on g.slug = item.group_slug
where not exists (
  select 1
  from public.gallery_images existing
  where existing.group_id = g.id and existing.url = item.url
);

-- ---------- 留言 ----------
insert into public.messages (nickname, content, status, created_at)
select item.nickname, item.content, item.status, item.created_at
from (
  values
    ('阿岚', '在搜 CSS 细节的时候点进来，字体和留白都很舒服，已经加入书签了。', 'approved', timestamptz '2026-11-30T21:12:00+08:00'),
    ('老周', '山里那篇看完了，想起去年在武功山的清晨。下次出发记得叫我。', 'approved', timestamptz '2026-11-26T08:40:00+08:00'),
    ('一位路过的读者', '「耐心不是不急着离开的能力」这句话抄走了，谢谢你的分享。', 'approved', timestamptz '2026-11-18T13:26:00+08:00'),
    ('小满', '想问一下相册里的照片是用什么相机拍的？颜色很好看。', 'pending', timestamptz '2026-12-03T22:05:00+08:00')
) as item(nickname, content, status, created_at)
where not exists (
  select 1
  from public.messages existing
  where existing.nickname = item.nickname
    and existing.content = item.content
    and existing.created_at = item.created_at
);

-- ---------- 后台账号 ----------
-- 默认管理员：admin@example.com / admin123
-- 登录后请立即在「我的账号」修改密码，或在「用户管理」中创建其他账号。
insert into public.users (email, name, role, status, password_hash)
values (
  'admin@example.com',
  '站长',
  'admin',
  'active',
  'scrypt$5f1d6c7a9e2b4c8d0a3f6e1b7c9d2e4f$25de4904c875d04aa37a048602b33808ccec16898c728fc4c5a3784c2ef82e6121342a65308ed3a91d4ce6a9b9fe1ca4238c9f168ccb250705c6cd8c46bd1573'
)
on conflict (email) do nothing;
