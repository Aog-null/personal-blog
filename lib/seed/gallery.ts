import type { GalleryGroup } from "../types";

export const seedGallery: GalleryGroup[] = [
  {
    id: "group-mountains",
    slug: "mountains",
    title: "山野之间",
    description: "雾、树影和雪的边界，都是山给的答案。",
    images: [
      {
        id: "img-mountain-mist",
        url: "/gallery/mountain-mist.svg",
        caption: "雾从山谷里升起来",
        alt: "青灰色山谷中被晨雾笼罩的层叠山峰",
      },
      {
        id: "img-forest-light",
        url: "/gallery/forest-light.svg",
        caption: "光穿过杉树林",
        alt: "杉树林间斜射下来的暖色晨光",
      },
      {
        id: "img-snowline",
        url: "/gallery/snowline.svg",
        caption: "雪线之上",
        alt: "雪线之上冷色调的山脊与天空",
      },
    ],
  },
  {
    id: "group-city",
    slug: "city",
    title: "城市切片",
    description: "在熟悉的街道里，重新练习观察。",
    images: [
      {
        id: "img-city-night",
        url: "/gallery/city-night.svg",
        caption: "夜里十点的十字路口",
        alt: "深蓝色夜空下亮着暖灯的城市街口",
      },
      {
        id: "img-window-shadow",
        url: "/gallery/window-shadow.svg",
        caption: "下午四点的窗影",
        alt: "午后阳光透过窗户在墙面留下方形光斑",
      },
      {
        id: "img-desk-still",
        url: "/gallery/desk-still.svg",
        caption: "桌面上的半杯咖啡",
        alt: "木质桌面上放着半杯咖啡和一本书",
      },
    ],
  },
  {
    id: "group-sea-night",
    slug: "sea-and-night",
    title: "海与星夜",
    description: "把快门放慢，夜色就会开始流动。",
    images: [
      {
        id: "img-sea-sunset",
        url: "/gallery/sea-sunset.svg",
        caption: "海面收走了最后一小块太阳",
        alt: "橘红色夕阳沉入海面，水面泛起光带",
      },
      {
        id: "img-star-trails",
        url: "/gallery/star-trails.svg",
        caption: "四十分钟的星轨",
        alt: "深蓝夜空中旋转的星轨与远处山影",
      },
      {
        id: "img-film-grain",
        url: "/gallery/film-grain.svg",
        caption: "胶片里的夏天",
        alt: "带有胶片颗粒感的暖色夏日抽象画面",
      },
    ],
  },
];
