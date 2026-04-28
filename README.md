# 🍽️ What A Menu — เว็บสุ่มเมนูอาหารเย็นกวนประสาท

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/what-a-menu)

> เว็บสุ่มเมนูอาหารเย็นที่จะทำให้คุณหงุดหงิดและขำไปพร้อม ๆ กัน 😤😂

เว็บไซต์เล็ก ๆ ที่สร้างขึ้นเพื่อ "ปั่น" คนที่ตอบไม่ได้ว่าวันนี้จะกินอะไร — ยิ่งกดเยอะ ผลลัพธ์ยิ่งกวนประสาท ปุ่มยิ่งสั่น ยิ่งหนี และสุดท้ายก็จะระเบิดหายไปต่อหน้าต่อตา

---

## ✨ ฟีเจอร์ "ปั่น" ตามจำนวนคลิก

| ครั้งที่กด | สิ่งที่จะได้เจอ |
|---|---|
| **1-3** | ข้อความระดับ 1: "อะไรก็ได้", "แล้วแต่เลย", "ตามใจ", "มาม่าละกันง่ายดี" |
| **4-6** | ข้อความระดับ 2 (เริ่มหงุดหงิด): "ก็บอกว่าอะไรก็ได้ไง!", "ยัง ยังจะกดอีก" |
| **5+** | ปุ่มเริ่ม **สั่นกลัว** เมื่อเอาเมาส์ไป hover |
| **7+** | ข้อความระดับ 3 (ระเบิดอารมณ์): "ไม่ต้องกินแล้ว!!", "ไปนอน!!", "error 404: Brain not found" |
| **8+** | ปุ่ม **หนีเมาส์** — กดแทบไม่ได้ |
| **15** | ปุ่ม **ระเบิดหายไป** ขึ้นข้อความ "พังแล้ว พอใจยัง?" |

นอกจากนี้ยังมี:
- 🍚 **Fake Loading Spinner** — จานข้าวหมุนกระตุก ๆ สุ่มเวลา 1-4 วินาที
- 🌈 **Text Reveal Animation** — ตัวหนังสือเด้งเข้ามา ขยายเบิ้ม ๆ พร้อมสั่นริก ๆ
- 🎨 **Rainbow Glitch** — ตัวหนังสือเปลี่ยนสีรุ้ง + glitch สำหรับข้อความ error
- 🍕 **Floating Background Emoji** — อาหารลอยไปมาในพื้นหลัง

---

## 🛠 Tech Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)

---

## 🚀 วิธีใช้งาน (Local Development)

### 1. ติดตั้ง dependencies

```bash
npm install
```

### 2. รัน dev server

```bash
npm run dev
```

เปิดเบราว์เซอร์ที่ [http://localhost:3000](http://localhost:3000) แล้วลองกดปุ่มไปเรื่อย ๆ จนกว่าจะระเบิด 💥

### 3. Build สำหรับ production

```bash
npm run build
npm run start
```

---

## ☁️ Deploy บน Vercel

วิธีที่ง่ายที่สุดในการ deploy คือใช้ [Vercel Platform](https://vercel.com/new) จากผู้สร้าง Next.js เอง

1. Push โปรเจคขึ้น GitHub
2. ไปที่ [vercel.com/new](https://vercel.com/new)
3. กด **Import Git Repository** แล้วเลือก repo นี้
4. Vercel จะตรวจ Next.js อัตโนมัติ — กด **Deploy** ได้เลย ไม่ต้องตั้งค่าอะไร
5. รอประมาณ 1-2 นาที จะได้ URL `<project-name>.vercel.app`

ทุกครั้งที่ `git push` ขึ้น `main` Vercel จะ auto-deploy ให้เอง 🎉

---

## 📁 โครงสร้างโปรเจค

```
WhatAMenu/
├── app/
│   ├── globals.css       # Keyframes กวนประสาท (spin-jerk, shake, glitch ฯลฯ)
│   ├── layout.tsx        # Root layout + metadata
│   └── page.tsx          # หน้าหลัก พร้อม troll logic ทั้งหมด
├── next.config.js        # Next.js config
├── tailwind.config.ts    # Tailwind config
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

---

## 📜 License

MIT — เอาไปใช้ได้ตามสบาย แค่อย่าใช้ปั่นแฟนตัวเองนะ 😅

---

> สร้างมาเพื่อความบันเทิง (และความหงุดหงิด) 🍽️
