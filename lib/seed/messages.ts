import type { Message } from "../types";

export const seedMessages: Message[] = [
  {
    id: "msg-lan",
    nickname: "阿岚",
    content: "在搜 CSS 细节的时候点进来，字体和留白都很舒服，已经加入书签了。",
    status: "approved",
    createdAt: "2026-11-30T21:12:00+08:00",
  },
  {
    id: "msg-zhou",
    nickname: "老周",
    content: "山里那篇看完了，想起去年在武功山的清晨。下次出发记得叫我。",
    status: "approved",
    createdAt: "2026-11-26T08:40:00+08:00",
  },
  {
    id: "msg-reader",
    nickname: "一位路过的读者",
    content: "「耐心不是不急着离开的能力」这句话抄走了，谢谢你的分享。",
    status: "approved",
    createdAt: "2026-11-18T13:26:00+08:00",
  },
  {
    id: "msg-xiaoman",
    nickname: "小满",
    content: "想问一下相册里的照片是用什么相机拍的？颜色很好看。",
    status: "pending",
    createdAt: "2026-12-03T22:05:00+08:00",
  },
];
