"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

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
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "重置密码失败，请稍后再试。");

      setDone(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "重置密码失败，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="admin-card">
        <h2>密码已重置</h2>
        <p className="admin-hint">现在可以使用新密码登录了。</p>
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
        <label htmlFor="reset-password">新密码</label>
        <input
          id="reset-password"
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
        <label htmlFor="reset-confirm">确认新密码</label>
        <input
          id="reset-confirm"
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
          {submitting ? "保存中…" : "保存新密码"}
        </button>
      </div>

      <p className="auth-links">
        <Link href="/admin">返回登录</Link>
      </p>
    </form>
  );
}
