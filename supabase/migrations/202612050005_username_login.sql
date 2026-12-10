-- 支持用户名注册与登录
-- 邮箱改为可选（用户名注册不收集邮箱），新增大小写不敏感的唯一用户名。

alter table public.users alter column email drop not null;
alter table public.users add column if not exists username text;

create unique index if not exists users_username_lower_key
  on public.users (lower(username));
