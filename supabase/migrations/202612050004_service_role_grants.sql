-- service_role 表权限
-- RLS 对 service_role 不生效，但表级 GRANT 仍需显式授予，
-- 否则后台登录、审核等使用服务端密钥的接口会报 permission denied。

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
