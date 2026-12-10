import { NextResponse } from "next/server";
import { createMessage, getApprovedMessages } from "@/lib/data/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NICKNAME_MAX = 20;
const CONTENT_MAX = 500;
const CONTENT_MIN = 2;

export async function GET() {
  try {
    const messages = await getApprovedMessages();
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("[api/messages] GET failed", error);
    return NextResponse.json({ error: "读取留言失败，请稍后再试。" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { nickname?: unknown; content?: unknown }
      | null;

    if (!body) {
      return NextResponse.json({ error: "请求内容格式不正确。" }, { status: 400 });
    }

    const nickname = typeof body.nickname === "string" ? body.nickname.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!nickname) {
      return NextResponse.json({ error: "请填写昵称。" }, { status: 400 });
    }
    if (nickname.length > NICKNAME_MAX) {
      return NextResponse.json(
        { error: `昵称不能超过 ${NICKNAME_MAX} 个字符。` },
        { status: 400 },
      );
    }
    if (content.length < CONTENT_MIN) {
      return NextResponse.json({ error: "留言内容太短了，再写一点吧。" }, { status: 400 });
    }
    if (content.length > CONTENT_MAX) {
      return NextResponse.json(
        { error: `留言不能超过 ${CONTENT_MAX} 个字符。` },
        { status: 400 },
      );
    }

    const message = await createMessage(nickname, content);
    return NextResponse.json(
      { message, notice: "留言已提交，审核通过后会显示在留言板。" },
      { status: 201 },
    );
  } catch (error) {
    console.error("[api/messages] POST failed", error);
    return NextResponse.json(
      { error: "服务器开小差了，请稍后再试。" },
      { status: 500 },
    );
  }
}
