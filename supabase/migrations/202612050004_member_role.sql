-- =============================================================
-- 拾光集 · 成员角色（自助注册默认无后台权限）
-- 在 202612050003_auth_tokens.sql 之后执行
-- =============================================================

alter table public.users drop constraint if exists users_role_check;
alter table public.users
  add constraint users_role_check
  check (role in ('admin', 'editor', 'member'));

comment on column public.users.role is 'admin=管理员，editor=编辑，member=成员（无后台权限，需管理员开通）';
