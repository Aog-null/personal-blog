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
