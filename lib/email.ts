const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("EMAIL_NOT_CONFIGURED");

  const from = process.env.EMAIL_FROM?.trim() || "醉月集 <onboarding@resend.dev>";
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`发送邮件失败：${response.status} ${detail.slice(0, 200)}`);
  }
}

function emailLayout(title: string, body: string, link: string, label: string): string {
  return `<div style="margin:0;padding:32px 16px;background:#f6f1e8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#211d18;">
  <div style="max-width:520px;margin:0 auto;padding:32px;background:#fffdf8;border:1px solid #e3dccd;">
    <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#8a8175;">醉月集</p>
    <h1 style="margin:0 0 16px;font-size:22px;font-weight:600;">${escapeHtml(title)}</h1>
    <div style="font-size:15px;line-height:1.8;color:#4d463c;">${body}</div>
    <p style="margin:26px 0;">
      <a href="${link}" style="display:inline-block;padding:12px 22px;background:#211d18;color:#f6f1e8;text-decoration:none;font-size:14px;">${escapeHtml(label)}</a>
    </p>
    <p style="margin:0;font-size:12px;line-height:1.7;color:#8a8175;word-break:break-all;">如果按钮无法点击，请复制下面的链接到浏览器打开：<br />${link}</p>
  </div>
</div>`;
}

export async function sendVerificationEmail(
  user: { email: string; name: string },
  token: string,
): Promise<void> {
  const link = `${getSiteUrl()}/verify-email?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: "验证你的邮箱 · 醉月集",
    text: `你好 ${user.name}，\n\n感谢注册醉月集。请打开下面的链接完成邮箱验证（24 小时内有效）：\n${link}\n\n如果这不是你本人的操作，请忽略这封邮件。`,
    html: emailLayout(
      "验证你的邮箱",
      `<p style="margin:0 0 12px;">你好，${escapeHtml(user.name)}：</p><p style="margin:0;">感谢注册醉月集。点击下面的按钮完成邮箱验证，链接 24 小时内有效。</p>`,
      link,
      "验证邮箱",
    ),
  });
}

export async function sendPasswordResetEmail(
  user: { email: string; name: string },
  token: string,
): Promise<void> {
  const link = `${getSiteUrl()}/reset-password?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: "重置你的登录密码 · 醉月集",
    text: `你好 ${user.name}，\n\n我们收到了重置密码的请求。请打开下面的链接设置新密码（1 小时内有效）：\n${link}\n\n如果这不是你本人的操作，请忽略这封邮件，你的密码不会被修改。`,
    html: emailLayout(
      "重置登录密码",
      `<p style="margin:0 0 12px;">你好，${escapeHtml(user.name)}：</p><p style="margin:0;">我们收到了重置密码的请求。点击下面的按钮设置新密码，链接 1 小时内有效。如果这不是你本人的操作，请忽略这封邮件。</p>`,
      link,
      "设置新密码",
    ),
  });
}
