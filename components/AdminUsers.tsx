"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { User, UserRole } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function AdminUsers({
  initialUsers,
  currentUserId,
}: {
  initialUsers: User[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("editor");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;

    if (password.length < 8) {
      setError("密码至少需要 8 个字符。");
      return;
    }

    setCreating(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        user?: User;
        error?: string;
      };
      if (!response.ok || !data.user) {
        throw new Error(data.error ?? "创建账号失败。");
      }

      setUsers((previous) => [...previous, data.user as User]);
      setName("");
      setEmail("");
      setPassword("");
      setRole("editor");
      setNotice("账号已创建，可以把邮箱和密码发给对方登录。");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "创建账号失败。");
    } finally {
      setCreating(false);
    }
  }

  async function patchUser(id: string, patch: Record<string, unknown>, successText: string) {
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await response.json().catch(() => ({}))) as {
        user?: User;
        error?: string;
      };
      if (!response.ok || !data.user) {
        throw new Error(data.error ?? "操作失败。");
      }

      setUsers((previous) =>
        previous.map((user) => (user.id === id ? (data.user as User) : user)),
      );
      setNotice(successText);
    } catch (patchError) {
      setError(patchError instanceof Error ? patchError.message : "操作失败。");
    } finally {
      setBusyId(null);
    }
  }

  async function handleResetPassword(user: User) {
    const next = window.prompt(`为「${user.name}」设置新密码（至少 8 位）：`);
    if (next === null) return;
    if (next.length < 8) {
      setError("密码至少需要 8 个字符。");
      return;
    }
    await patchUser(user.id, { password: next }, `已重置「${user.name}」的密码。`);
  }

  async function handleDelete(user: User) {
    const confirmed = window.confirm(`确定删除账号「${user.name}」吗？删除后无法恢复。`);
    if (!confirmed) return;

    setBusyId(user.id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "删除失败。");

      setUsers((previous) => previous.filter((item) => item.id !== user.id));
      setNotice(`已删除账号「${user.name}」。`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "删除失败。");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-users-grid">
      <form className="admin-card user-create" onSubmit={handleCreate}>
        <p className="eyebrow">New account</p>
        <h2>创建账号</h2>
        <p className="admin-hint">
          为其他人创建邮箱账号。管理员可以管理账号，编辑可以管理文章与留言，成员暂无后台权限。
        </p>

        <div className="form-field">
          <label htmlFor="new-user-name">显示名称</label>
          <input
            id="new-user-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="例如：阿岚"
            maxLength={20}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="new-user-email">邮箱</label>
          <input
            id="new-user-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="new-user-password">初始密码</label>
          <input
            id="new-user-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="至少 8 个字符"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="new-user-role">角色</label>
          <select
            id="new-user-role"
            className="editor-control"
            value={role}
            onChange={(event) => setRole(event.target.value as UserRole)}
          >
            <option value="member">成员（暂无后台权限）</option>
            <option value="editor">编辑（文章 / 留言）</option>
            <option value="admin">管理员（含用户管理）</option>
          </select>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="btn" disabled={creating}>
            {creating ? "创建中…" : "创建账号"}
          </button>
        </div>
      </form>

      <div>
        {error && (
          <p className="form-status is-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="form-status is-success" role="status">
            {notice}
          </p>
        )}

        <div className="admin-list">
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            return (
              <article key={user.id} className="user-row">
                <div className="user-row-main">
                  <div className="user-row-title">
                    <span className="admin-item-name">{user.name}</span>
                    <span
                      className={`badge ${
                        user.role === "admin"
                          ? "is-role-admin"
                          : user.role === "editor"
                            ? "is-role-editor"
                            : "is-role-member"
                      }`}
                    >
                      {user.role === "admin"
                        ? "管理员"
                        : user.role === "editor"
                          ? "编辑"
                          : "成员"}
                    </span>
                    {user.status === "disabled" && (
                      <span className="badge is-disabled">已停用</span>
                    )}
                    {user.status === "pending" && (
                      <span className="badge is-pending">待验证</span>
                    )}
                    {isSelf && <span className="user-self">当前登录</span>}
                  </div>
                  <p className="user-email">
                    {user.username ? `@${user.username}` : user.email}
                    {user.username && user.email ? ` · ${user.email}` : ""}
                  </p>
                  <p className="user-meta">加入于 {formatDate(user.createdAt)}</p>
                </div>

                <div className="user-actions">
                  {isSelf ? (
                    <Link href="/admin/account" className="mini-btn">
                      修改密码
                    </Link>
                  ) : (
                    <>
                      {user.role !== "editor" && (
                        <button
                          type="button"
                          className="mini-btn"
                          disabled={busyId === user.id}
                          onClick={() =>
                            patchUser(
                              user.id,
                              { role: "editor" },
                              `已把「${user.name}」设为编辑。`,
                            )
                          }
                        >
                          设为编辑
                        </button>
                      )}
                      {user.role !== "admin" && (
                        <button
                          type="button"
                          className="mini-btn"
                          disabled={busyId === user.id}
                          onClick={() =>
                            patchUser(
                              user.id,
                              { role: "admin" },
                              `已把「${user.name}」设为管理员。`,
                            )
                          }
                        >
                          设为管理员
                        </button>
                      )}
                      {user.role !== "member" && (
                        <button
                          type="button"
                          className="mini-btn"
                          disabled={busyId === user.id}
                          onClick={() =>
                            patchUser(
                              user.id,
                              { role: "member" },
                              `已把「${user.name}」设为成员。`,
                            )
                          }
                        >
                          设为成员
                        </button>
                      )}
                      <button
                        type="button"
                        className="mini-btn"
                        disabled={busyId === user.id}
                        onClick={() =>
                          patchUser(
                            user.id,
                            { status: user.status === "active" ? "disabled" : "active" },
                            `已更新「${user.name}」的账号状态。`,
                          )
                        }
                      >
                        {user.status === "active" ? "停用" : "启用"}
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        disabled={busyId === user.id}
                        onClick={() => handleResetPassword(user)}
                      >
                        重置密码
                      </button>
                      <button
                        type="button"
                        className="mini-btn is-danger"
                        disabled={busyId === user.id}
                        onClick={() => handleDelete(user)}
                      >
                        删除
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
