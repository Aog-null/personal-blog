"use client";

import { useState } from "react";
import type { Message, MessageStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

type FilterKey = "all" | MessageStatus;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "pending", label: "待审核" },
  { key: "approved", label: "已通过" },
  { key: "rejected", label: "已拒绝" },
];

const STATUS_LABEL: Record<MessageStatus, string> = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
};

type Action = "approve" | "reject" | "revoke" | "delete";

export function AdminPanel({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const countOf = (key: FilterKey) =>
    key === "all" ? messages.length : messages.filter((message) => message.status === key).length;

  const visible =
    filter === "all" ? messages : messages.filter((message) => message.status === filter);

  async function runAction(id: string, action: Action) {
    setError("");

    if (action === "delete") {
      const confirmed = window.confirm("确定要删除这条留言吗？删除后无法恢复。");
      if (!confirmed) return;
    }

    setBusyId(id);

    try {
      if (action === "delete") {
        const response = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        if (!response.ok) throw new Error(data.error ?? "删除失败。");
        setMessages((previous) => previous.filter((message) => message.id !== id));
      } else {
        const status: MessageStatus =
          action === "approve" ? "approved" : action === "reject" ? "rejected" : "pending";
        const response = await fetch(`/api/admin/messages/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        if (!response.ok) throw new Error(data.error ?? "操作失败。");
        setMessages((previous) =>
          previous.map((message) => (message.id === id ? { ...message, status } : message)),
        );
      }
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "操作失败，请稍后再试。");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-tabs" role="tablist" aria-label="按状态筛选留言">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`admin-tab${filter === item.key ? " is-active" : ""}`}
              onClick={() => setFilter(item.key)}
              role="tab"
              aria-selected={filter === item.key}
            >
              {item.label} {countOf(item.key)}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="form-status is-error" role="alert">
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <div className="admin-empty">这个分类下暂时没有留言。</div>
      ) : (
        <div className="admin-list">
          {visible.map((message) => (
            <article key={message.id} className="admin-item">
              <div className="admin-item-head">
                <span className="admin-item-name">{message.nickname}</span>
                <span className={`badge is-${message.status}`}>
                  {STATUS_LABEL[message.status]}
                </span>
                <span className="admin-item-date">{formatDateTime(message.createdAt)}</span>
              </div>
              <p className="admin-item-body">{message.content}</p>

              <div className="admin-actions">
                {message.status !== "approved" && (
                  <button
                    type="button"
                    className="mini-btn"
                    disabled={busyId === message.id}
                    onClick={() => runAction(message.id, "approve")}
                  >
                    通过
                  </button>
                )}

                {message.status === "pending" && (
                  <button
                    type="button"
                    className="mini-btn"
                    disabled={busyId === message.id}
                    onClick={() => runAction(message.id, "reject")}
                  >
                    拒绝
                  </button>
                )}

                {message.status === "approved" && (
                  <button
                    type="button"
                    className="mini-btn"
                    disabled={busyId === message.id}
                    onClick={() => runAction(message.id, "revoke")}
                  >
                    撤下
                  </button>
                )}

                <button
                  type="button"
                  className="mini-btn is-danger"
                  disabled={busyId === message.id}
                  onClick={() => runAction(message.id, "delete")}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
