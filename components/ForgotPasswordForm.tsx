"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "发送失败，请稍后再试。");

      setSent(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "发送失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="admin-card">
        <h2>邮件已发送</h2>
        <p className="admin-hint">
          如果这个邮箱已经注册，你会收到一封包含重置链接的邮件，链接 1 小时内有效。没收到可以检查垃圾邮件后重试。
        </p>
        <div className="admin-form-actions">
          <Link className="btn" href="/admin">
            返回登录
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="admin-card" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="forgot-email">注册邮箱</label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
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
          {submitting ? "发送中…" : "发送重置邮件"}
        </button>
      </div>

      <p className="auth-links">
        <Link href="/admin">返回登录</Link>
        <span aria-hidden="true">·</span>
        <Link href="/register">注册账号</Link>
      </p>
    </form>
  );
}
