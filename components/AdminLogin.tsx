"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "登录失败，请稍后再试。");
      }

      setPassword("");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "登录失败，请稍后再试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="admin-email">邮箱</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@example.com"
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="admin-password">密码</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="请输入密码"
          required
        />
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "验证中…" : "登录"}
        </button>
        {error && (
          <span className="form-status is-error" style={{ margin: 0 }} role="alert">
            {error}
          </span>
        )}
      </div>

      <p className="auth-links">
        <Link href="/register">注册账号</Link>
        <span aria-hidden="true">·</span>
        <Link href="/forgot-password">忘记密码？</Link>
      </p>
    </form>
  );
}
