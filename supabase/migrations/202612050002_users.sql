-- =============================================================
-- 拾光集 · 多用户账号
-- 在 Supabase SQL Editor 中执行，或使用 supabase db push
-- =============================================================

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  password_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists users_role_idx on public.users (role);

-- 账号仅供服务端校验与用户管理使用：开启 RLS 且不创建任何公开策略，
-- 只有 service_role key 可以读写。请确保服务端配置了 SUPABASE_SERVICE_ROLE_KEY。
alter table public.users enable row level security;

comment on table public.users is '后台登录账号，密码使用 scrypt 哈希；仅 service_role 可访问。';
