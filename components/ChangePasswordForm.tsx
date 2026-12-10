"use client";

import { useState, type FormEvent } from "react";

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (newPassword.length < 8) {
      setError("新密码至少需要 8 个字符。");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("两次输入的新密码不一致。");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "修改密码失败。");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice("密码已更新，下次登录请使用新密码。");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "修改密码失败。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-card account-card" onSubmit={handleSubmit}>
      <h2>修改密码</h2>
      <p className="admin-hint">修改后当前登录不会失效，下次登录请使用新密码。</p>

      <div className="form-field">
        <label htmlFor="current-password">当前密码</label>
        <input
          id="current-password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="new-password">新密码</label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          placeholder="至少 8 个字符"
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="confirm-password">确认新密码</label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />
      </div>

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

      <div className="admin-form-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "保存中…" : "保存新密码"}
        </button>
      </div>
    </form>
  );
}
