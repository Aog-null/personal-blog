"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function RegisterForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ requiresVerification: boolean; email: string } | null>(
    null,
  );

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
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        requiresVerification?: boolean;
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "注册失败，请稍后再试。");

      setDone({
        requiresVerification: Boolean(data.requiresVerification),
        email,
      });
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
        {done.requiresVerification ? (
          <p className="admin-hint">
            验证邮件已发送到 {done.email}，请点击邮件中的链接完成验证后再登录。验证后账号默认为「成员」，需要管理员开通后台权限。没收到可以检查垃圾邮件，或联系管理员。
          </p>
        ) : (
          <p className="admin-hint">
            账号已创建，现在可以使用 {done.email} 和刚才设置的密码登录。账号默认为「成员」，暂无后台权限，需要管理员开通。
          </p>
        )}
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
        <label htmlFor="register-email">邮箱</label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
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
        <span aria-hidden="true">·</span>
        <Link href="/forgot-password">忘记密码？</Link>
      </p>
      {!emailEnabled && (
        <p className="admin-hint">
          当前没有配置邮件服务，注册后可直接登录；账号默认为成员，暂无后台权限，忘记密码需要联系管理员重置。
        </p>
      )}
    </form>
  );
}
