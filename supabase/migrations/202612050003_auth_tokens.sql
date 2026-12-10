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
