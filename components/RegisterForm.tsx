"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ username: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (password.length < 8) {
      setError("密码至少需要 8 个字符。");
      return;
    }
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致。");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        username?: string;
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "注册失败，请稍后再试。");

      setDone({ username: data.username ?? username });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "注册失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="admin-card">
        <h2>注册成功</h2>
        <p className="admin-hint">
          账号已创建，现在可以使用「{done.username}」和刚才设置的密码登录。账号默认为「成员」，暂无后台权限，需要管理员开通。
        </p>
        <div className="admin-form-actions">
          <Link className="btn" href="/admin">
            前往登录
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="admin-card" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="register-name">显示名称</label>
        <input
          id="register-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="例如：阿岚"
          maxLength={20}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="register-username">账号</label>
        <input
          id="register-username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="3-20 位字母、数字或下划线"
          minLength={3}
          maxLength={20}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="register-password">密码</label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="至少 8 个字符"
          minLength={8}
          maxLength={72}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="register-confirm">确认密码</label>
        <input
          id="register-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="再输入一次密码"
          minLength={8}
          maxLength={72}
          required
        />
      </div>

      {error && (
        <p className="form-status is-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-form-actions">
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "注册中…" : "注册账号"}
        </button>
      </div>

      <p className="auth-links">
        <span>已有账号？</span>
        <Link href="/admin">去登录</Link>
      </p>
      <p className="admin-hint">
        注册不需要邮箱验证，提交后可直接登录；忘记密码需要联系管理员重置。
      </p>
    </form>
  );
}
