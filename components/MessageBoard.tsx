"use client";

import { useState, type FormEvent } from "react";
import type { Message } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

const NICKNAME_MAX = 20;
const CONTENT_MAX = 500;

export function MessageBoard({ initialMessages }: { initialMessages: Message[] }) {
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, content }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "提交失败，请稍后再试。");
      }

      setNickname("");
      setContent("");
      setFeedback({
        type: "success",
        text: "留言已提交，审核通过后会显示在这里。谢谢你的留言。",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: error instanceof Error ? error.message : "提交失败，请稍后再试。",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="message-grid">
      <div className="message-intro">
        <p className="eyebrow">Guestbook</p>
        <h2>留一句话，<br />让你的痕迹停在这里</h2>
        <p>
          不需要注册，也不用留下邮箱。写下想说的话就好，审核通过后它会出现在右侧。
        </p>
        <div className="message-rule">
          <strong>一点小小的约定</strong>
          <br />
          留言会先进入待审核状态，通常一天内处理。请保持友善，不要发布广告或无关内容。
        </div>
      </div>

      <div>
        <form className="message-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="message-nickname">昵称</label>
            <input
              id="message-nickname"
              name="nickname"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              maxLength={NICKNAME_MAX}
              placeholder="怎么称呼你？"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="message-content">留言内容</label>
            <textarea
              id="message-content"
              name="content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={CONTENT_MAX}
              placeholder="想说的话，写在这里……"
              required
            />
          </div>

          <div className="form-foot">
            <span className="char-count">
              {content.length} / {CONTENT_MAX}
            </span>
            <button
              type="submit"
              className="btn"
              disabled={submitting || !nickname.trim() || content.trim().length < 2}
            >
              {submitting ? "提交中…" : "提交留言"}
            </button>
          </div>

          {feedback && (
            <p
              className={`form-status ${feedback.type === "success" ? "is-success" : "is-error"}`}
              role="status"
            >
              {feedback.text}
            </p>
          )}
        </form>

        <div className="message-list-head" style={{ marginTop: 28 }}>
          <h3>大家的留言</h3>
          <span className="message-count">{initialMessages.length} 条已通过</span>
        </div>

        {initialMessages.length === 0 ? (
          <div className="empty-state">还没有通过审核的留言，来做第一个吧。</div>
        ) : (
          <div className="message-list">
            {initialMessages.map((message) => (
              <article key={message.id} className="message-card">
                <div className="message-head">
                  <span className="avatar" aria-hidden>
                    {message.nickname.slice(0, 1)}
                  </span>
                  <span className="message-name">{message.nickname}</span>
                  <span className="message-date">{formatDateTime(message.createdAt)}</span>
                </div>
                <p className="message-body">{message.content}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
