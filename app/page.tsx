'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  playClickSound,
  playExplosionSound,
  playCooldownBeep,
  playLoadingTick,
  playResultRevealSound,
  startAmbient,
  stopAmbient,
  toggleMute,
  getMuteState,
} from './lib/audio';
import WanderingButton from './components/WanderingButton';
import ScreenCrack from './components/ScreenCrack';
import BlackholeCanvas from './components/BlackholeCanvas';

/* ============================================
   What A Menu - Next.js 16 Troll Edition
   เมนูอาหารเยอะ + Animation หมุนเวียนไม่ซ้ำ
   ============================================ */

/* ========== ฐานข้อมูลเมนูอาหารจริง ========== */
const FOOD_MENUS = {
  thai: [
    { name: 'ผัดไทย', emoji: '🍜' },
    { name: 'ต้มยำกุ้ง', emoji: '🦐' },
    { name: 'แกงเขียวหวาน', emoji: '🥘' },
    { name: 'ข้าวผัดไข่', emoji: '🍳' },
    { name: 'ส้มตำ', emoji: '🥗' },
    { name: 'ลาบหมู', emoji: '🐷' },
    { name: 'น้ำตกหมู', emoji: '🥩' },
    { name: 'ตำป่า', emoji: '🌶️' },
    { name: 'ข้าวซอย', emoji: '🍜' },
    { name: 'ขนมจีนน้ำยา', emoji: '🍝' },
    { name: 'ข้าวมันไก่', emoji: '🐔' },
    { name: 'ข้าวหมูแดง', emoji: '🥓' },
    { name: 'ข้าวหมูกรอบ', emoji: '🍖' },
    { name: 'ผัดกะเพราไข่ดาว', emoji: '🍳' },
    { name: 'ผัดซีอิ๊ว', emoji: '🍜' },
    { name: 'ราดหน้า', emoji: '🍲' },
    { name: 'ข้าวขาหมู', emoji: '🐖' },
    { name: 'โจ๊กหมู', emoji: '🥣' },
    { name: 'ข้าวต้มปลา', emoji: '🐟' },
    { name: 'ก๋วยเตี๋ยวเรือ', emoji: '🚢' },
    { name: 'ก๋วยจั๊บ', emoji: '🍜' },
    { name: 'เย็นตาโฟ', emoji: '🍥' },
    { name: 'บะหมี่เกี๊ยว', emoji: '🥟' },
    { name: 'ข้าวหน้าเป็ด', emoji: '🦆' },
    { name: 'แกงมัสมั่น', emoji: '🥥' },
    { name: 'แกงส้ม', emoji: '🍋' },
    { name: 'ผัดพริกขิงหมู', emoji: '🐷' },
    { name: 'ไข่เจียวหมูสับ', emoji: '🥚' },
    { name: 'ห่อหมก', emoji: '🍃' },
    { name: 'ปลาทอด', emoji: '🐟' },
    { name: 'ไก่ทอด', emoji: '🍗' },
    { name: 'กุ้งเผา', emoji: '🦐' },
    { name: 'สุกี้น้ำ', emoji: '🍲' },
    { name: 'หมูกระทะ', emoji: '🔥' },
    { name: 'ชาบู', emoji: '🍲' },
    { name: 'ปิ้งย่าง', emoji: '🔥' },
    { name: 'ข้าวเหนียวมะม่วง', emoji: '🥭' },
    { name: 'ทับทิมกรอบ', emoji: '🍧' },
    { name: 'ลอดช่อง', emoji: '🍨' },
    { name: 'บัวลอย', emoji: '🍡' },
    { name: 'ขนมถ้วย', emoji: '🧁' },
    { name: 'ขนมครก', emoji: '🥥' },
    { name: 'โรตีกล้วยหอม', emoji: '🍌' },
    { name: 'ไอศกรีมทอด', emoji: '🍦' },
  ],
  chinese: [
    { name: 'บะหมี่หมูแดง', emoji: '🍜' },
    { name: 'ข้าวมันไก่ฮ่องกง', emoji: '🐔' },
    { name: 'ติ่มซำ', emoji: '🥟' },
    { name: 'หมูกรอบ', emoji: '🥓' },
    { name: 'เป็ดย่าง', emoji: '🦆' },
    { name: 'กุ้งซอสมะขาม', emoji: '🦐' },
    { name: 'ผัดผักบุ้ง', emoji: '🥬' },
    { name: 'แกงจืดเต้าหู้หมูสับ', emoji: '🍲' },
    { name: 'หมี่กรอบ', emoji: '🍜' },
    { name: 'ข้าวผัดอเมริกัน', emoji: '🍛' },
    { name: 'เกี๊ยวน้ำ', emoji: '🥟' },
    { name: 'ซาลาเปา', emoji: '🥯' },
  ],
  japanese: [
    { name: 'ซูชิ', emoji: '🍣' },
    { name: 'ซาชิมิ', emoji: '🐟' },
    { name: 'ราเมน', emoji: '🍜' },
    { name: 'อุด้ง', emoji: '🍜' },
    { name: 'โซบะ', emoji: '🍜' },
    { name: 'เทมปุระ', emoji: '🍤' },
    { name: 'ข้าวหน้าปลาแซลมอน', emoji: '🍣' },
    { name: 'ข้าวหน้าเนื้อ', emoji: '🥩' },
    { name: 'ยากิโทริ', emoji: '🍢' },
    { name: 'โอโคโนมิยากิ', emoji: '🥞' },
    { name: 'ทาโกะยากิ', emoji: '🐙' },
    { name: 'ดังโงะ', emoji: '🍡' },
    { name: 'มัทฉะลาเต้', emoji: '🍵' },
    { name: 'ข้าวปั้น', emoji: '🍙' },
  ],
  italian: [
    { name: 'พิซซ่าฮาวายเอี่ยน', emoji: '🍕' },
    { name: 'พิซซ่าซีฟู้ด', emoji: '🍕' },
    { name: 'สปาเก็ตตี้คาโบนาร่า', emoji: '🍝' },
    { name: 'สปาเก็ตตี้ซอสเนื้อ', emoji: '🍝' },
    { name: 'ลาซานญ่า', emoji: '🧀' },
    { name: 'พาสต้าซีฟู้ด', emoji: '🍤' },
    { name: 'ริซอตโต้', emoji: '🍚' },
    { name: 'ทีรามิสุ', emoji: '🍰' },
    { name: 'เจลาโต้', emoji: '🍨' },
    { name: 'ขนมปังกระเทียม', emoji: '🥖' },
  ],
  fastfood: [
    { name: 'เบอร์เกอร์ชีส', emoji: '🍔' },
    { name: 'แซนวิชไก่', emoji: '🥪' },
    { name: 'ฮอทดอก', emoji: '🌭' },
    { name: 'ไก่ทอด KFC', emoji: '🍗' },
    { name: 'พิซซ่า ฮัท', emoji: '🍕' },
    { name: 'แมคโดนัลด์', emoji: '🍟' },
    { name: 'ซับเวย์', emoji: '🥪' },
    { name: 'ไก่ทอด Popeyes', emoji: '🍗' },
    { name: 'เฟรนช์ฟรายส์', emoji: '🍟' },
    { name: 'นักเก็ตไก่', emoji: '🍗' },
  ],
  convenience: [
    { name: 'ข้าวแกง 7-11', emoji: '🍱' },
    { name: 'แซนวิชเซเว่น', emoji: '🥪' },
    { name: 'บะหมี่ถ้วย', emoji: '🍜' },
    { name: 'ขนมปังเนยสด', emoji: '🍞' },
    { name: 'โดนัท', emoji: '🍩' },
    { name: 'ขนมขบเคี้ยว', emoji: '🍿' },
    { name: 'ไก่ย่างเซเว่น', emoji: '🍗' },
  ],
  streetfood: [
    { name: 'โรตีกล้วยหอม', emoji: '🍌' },
    { name: 'ขนมปังปิ้ง', emoji: '🍞' },
    { name: 'ลูกชิ้นทอด', emoji: '🍢' },
    { name: 'ไส้กรอกทอด', emoji: '🌭' },
    { name: 'มันเกลือ', emoji: '🥔' },
    { name: 'ทาโก้', emoji: '🌮' },
    { name: 'เคบับ', emoji: '🥙' },
    { name: 'ข้าวเหนียวหมูปิ้ง', emoji: '🍢' },
  ],
};

/* ========== เมนูกวนๆ (ไม่ใช่อาหารจริง) ========== */
const TROLL_MENUS = [
  { name: 'น้ำเปล่า + อากาศบริสุทธิ์', emoji: '💨' },
  { name: 'ความฝัน', emoji: '💭' },
  { name: 'ความหิว', emoji: '😩' },
  { name: 'ลมปาก', emoji: '💨' },
  { name: 'อาหารใน Instagram', emoji: '📱' },
  { name: 'น้ำลาย', emoji: '💦' },
  { name: 'ความเศร้า', emoji: '😢' },
  { name: 'ความเซ็ง', emoji: '😑' },
  { name: 'ความสิ้นหวัง', emoji: '😵' },
  { name: 'ข้าวที่เพื่อนกิน', emoji: '👬' },
  { name: 'อาหารที่แฟนไม่ให้กิน', emoji: '🚫' },
  { name: 'กับข้าวแม่ (ที่ไม่มี)', emoji: '👩‍🍳' },
  { name: 'อาหารในเกม', emoji: '🎮' },
  { name: 'อาหารจากอนาคต', emoji: '🔮' },
  { name: 'อาหารที่ลืมไปแล้ว', emoji: '😵‍💫' },
  { name: 'อาหารที่ร้านปิด', emoji: '🔒' },
  { name: 'อาหารที่หมด', emoji: '❌' },
  { name: 'อาหารที่แพงเกินไป', emoji: '💸' },
  { name: 'อาหารที่ต้องรอ 2 ชั่วโมง', emoji: '⏰' },
  { name: 'อาหารที่คนข้างบ้านกิน', emoji: '🏠' },
  { name: 'อาหารที่ต้องออกไปซื้อ', emoji: '🚶' },
  { name: 'อาหารที่แม่ทำแล้วไม่ชอบ', emoji: '😅' },
  { name: 'อาหารที่เคยกินแล้วเบื่อ', emoji: '😪' },
  { name: 'อาหารที่ดูในรีวิวแล้วไม่เหมือน', emoji: '📸' },
  { name: 'อาหารที่สั่งมาแล้วผิด', emoji: '📦' },
];

/* ========== ข้อความกวนประกอบ ========== */
const TROLL_COMMENTS = {
  level1: [
    'วันนี้กินอันนี้สิ',
    'เหมาะกับคุณมาก',
    'ลองดู อร่อยแน่',
    'เมนูนี้เด็ดนะ',
    'ไม่ผิดหวัง',
    'สั่งเลย!',
    'ฟินแน่',
    'ของโปรดเลย',
    'ตำนานบอกมา',
    'เชื่อเว็บนี้สิ',
    'วันนี้ต้องอันนี้',
    'ไม่มีทางผิด',
  ],
  level2: [
    'ถามบ่อยจังนะคุณ',
    'เอาอีกแล้วหรอวันนี้',
    'ไม่มีอะไรเปลี่ยนเลยนะ',
    'จำได้ว่าเมื่อกี้ถามไปแล้ว',
    'หิวมากหรือหิวน้อย?',
    'ถามจริงนะคิดเองไม่ได้จริงๆหรอ',
    'อร่อยทุกอย่างแหละ',
    'กินอะไรก็อ้วนอยู่ดี',
    'ไม่ตอบแล้วนะ',
    'เบื่อจัง กดอีกแล้ว',
    'เริ่มหมดความอดทนแล้ว',
    'จะกดกี่ครั้งเนี่ย',
  ],
  level3: [
    'ไม่ต้องกินแล้ว!!',
    'ไปนอน!!',
    'ถามแฟนสิมาถามอะไรเว็บ!',
    'สมองไม่พบ กรุณาติดตั้งใหม่',
    'ระบบล่มแล้ว เนื่องจากถามบ่อยเกิน',
    'ไปหาหมอสมองดีกว่า',
    'เว็บนี้ไม่ได้ช่วยคิดให้',
    'ตอบไป 100 รอบแล้ว',
    'พอได้แล้วมั้ยยย',
    'กินข้าวกับน้ำลายสิ',
    'ไปทำงานดีกว่าไม่ใช่หรอ',
    'ชีวิตนี้มีแต่ถามกินอะไร',
    'เปิดตู้เย็นดูสิมีอะไร',
    'ไม่มีเงินก็นอนซะ',
    'อดทนไม่ได้แล้ววว',
    'ถามจนเว็บรำคาญ',
    'อยากรู้นักหรอ ไปคิดเอง',
    'จบแล้ว ไม่ตอบแล้ว',
    'พอเถอะ ขอร้อง',
    'สมองคุณหยุดทำงานแล้ว',
  ],
};

/* ========== ข้อความพิเศษตามจำนวนครั้ง ========== */
const SPECIAL_MESSAGES: Record<number, string> = {
  3: 'ครั้งที่ 3 แล้วนะ ยังไม่ตัดสินใจอีก',
  5: 'ครึ่งทางสู่ความบ้าคลั่ง!',
  7: 'ระดับ 7 — แตกแล้ววว!',
  10: 'ครบ 10 ครั้ง! เก่งมาก แต่ยังไม่ได้กิน',
  13: 'เลข 13 ไม่น่ารักเลยสำหรับคุณ',
  15: 'หยุดกดได้แล้ว จะระเบิดแล้ว!',
  20: 'ครบ 20 ครั้ง คุณคือแชมป์ความลังเล',
  25: 'ติดเว็บนี้รึเปล่าเนี่ย',
  30: '30 ครั้ง!! ไปหาอาหารกินจริงๆ ดีกว่า',
};

/* รวมเมนูทั้งหมด */
const ALL_REAL_MENUS = [
  ...FOOD_MENUS.thai,
  ...FOOD_MENUS.chinese,
  ...FOOD_MENUS.japanese,
  ...FOOD_MENUS.italian,
  ...FOOD_MENUS.fastfood,
  ...FOOD_MENUS.convenience,
  ...FOOD_MENUS.streetfood,
];

/* ========== ฟังก์ชันสุ่ม ========== */
function getRandomMenu(clickCount: number): { name: string; emoji: string; isTroll: boolean } {
  /* ถ้ามีข้อความพิเศษ ให้ใช้เป็นข้อความกวน */
  if (SPECIAL_MESSAGES[clickCount]) {
    return { name: SPECIAL_MESSAGES[clickCount], emoji: '🎯', isTroll: true };
  }

  if (clickCount <= 3) {
    /* ระดับ 1: เมนูจริง 100% */
    const menu = ALL_REAL_MENUS[Math.floor(Math.random() * ALL_REAL_MENUS.length)];
    return { ...menu, isTroll: false };
  } else if (clickCount <= 6) {
    /* ระดับ 2: เมนูจริง 80% + กวน 20% */
    if (Math.random() < 0.2) {
      const troll = TROLL_MENUS[Math.floor(Math.random() * TROLL_MENUS.length)];
      return { ...troll, isTroll: true };
    }
    const menu = ALL_REAL_MENUS[Math.floor(Math.random() * ALL_REAL_MENUS.length)];
    return { ...menu, isTroll: false };
  } else {
    /* ระดับ 3: เมนูจริง 50% + กวน 50% */
    if (Math.random() < 0.5) {
      const troll = TROLL_MENUS[Math.floor(Math.random() * TROLL_MENUS.length)];
      return { ...troll, isTroll: true };
    }
    const menu = ALL_REAL_MENUS[Math.floor(Math.random() * ALL_REAL_MENUS.length)];
    return { ...menu, isTroll: false };
  }
}

function getRandomComment(clickCount: number): string {
  if (clickCount <= 3) {
    return TROLL_COMMENTS.level1[Math.floor(Math.random() * TROLL_COMMENTS.level1.length)];
  } else if (clickCount <= 6) {
    return TROLL_COMMENTS.level2[Math.floor(Math.random() * TROLL_COMMENTS.level2.length)];
  } else {
    return TROLL_COMMENTS.level3[Math.floor(Math.random() * TROLL_COMMENTS.level3.length)];
  }
}

function getRandomLoadingTime(): number {
  return Math.floor(Math.random() * 3000) + 1000;
}

/* ========== Animation หมุนเวียน 30+ แบบ ========== */
const RESULT_ANIMATIONS = [
  'animate-pop-in',
  'animate-pop-in animate-shake',
  'animate-bounce-crazy',
  'animate-flip-x',
  'animate-flip-y',
  'animate-squeeze',
  'animate-heartbeat',
  'animate-rotate-scale',
  'animate-blur-in',
  'animate-stretch',
  'animate-squish',
  'animate-elastic',
  'animate-swing',
  'animate-tada',
  'animate-roll-in',
  'animate-hinge',
  'animate-zoom-out-up',
  'animate-slide-in-crazy',
  'animate-rubber-band',
  'animate-jello',
  'animate-shrink-grow',
  'animate-spin-reverse',
  'animate-skew-pop',
  'animate-earthquake',
  'animate-ghost-float',
  'animate-wobble',
  'animate-crazy-spin',
  'animate-pulse-mad',
  'animate-skew-jerk',
  'animate-bounce-crazy animate-shake',
  'animate-pop-in animate-vibration',
];

function getResultAnimation(clickCount: number): string {
  const base = RESULT_ANIMATIONS[clickCount % RESULT_ANIMATIONS.length];
  if (clickCount >= 12) return `${base} animate-shake-hard animate-text-rainbow`;
  if (clickCount >= 7) return `${base} animate-shake-hard`;
  if (clickCount >= 4) return `${base} animate-shake`;
  return base;
}

/* ========== Button Text หมุนเวียน ========== */
const BUTTON_TEXTS: Record<string, string[]> = {
  normal: ['🎲 สุ่มเมนูอาหารเย็น!', '🍽️ กดเลย!', '🍜 วันนี้กินอะไรดี?', '🥢 ลองดู!'],
  scared: ['อย่ากดเลย 🥺', 'พอเถอะ 😰', 'กลัวแล้ว 😱', 'อย่านะ 🙏'],
  escape: ['จับฉันให้ได้สิ 😜', 'โดด โดด 🐸', 'ตามมาสิ 🏃', 'ไม่ทัน! 😝'],
  panic: ['หยุดดดด!!! 😱', 'ช่วยด้วย! 🆘', 'ไม่ไหวแล้ว 😵', 'ระเบิดแล้ว! 💣'],
};

function getButtonText(clickCount: number, isLoading: boolean, isCoolingDown: boolean): string {
  if (isCoolingDown) return 'กำลังซ่อม... 🔧';
  if (isLoading) return '⏳ กำลังสุ่ม...';
  if (clickCount >= 15) return ['อีกนะ?! 💀', 'ยังไม่เลิก?! 😵', 'ทนไม่ไหวแล้ว! 🤯', 'กดตาย! ☠️'][clickCount % 4];
  if (clickCount >= 12) return BUTTON_TEXTS.panic[clickCount % BUTTON_TEXTS.panic.length];
  if (clickCount >= 8) return BUTTON_TEXTS.escape[clickCount % BUTTON_TEXTS.escape.length];
  if (clickCount >= 5) return BUTTON_TEXTS.scared[clickCount % BUTTON_TEXTS.scared.length];
  return BUTTON_TEXTS.normal[clickCount % BUTTON_TEXTS.normal.length];
}

/* ========== Background emoji chaos ========== */
const FOOD_EMOJIS = ['🍜', '🍕', '🍔', '🍣', '🥗', '🍗', '🍤', '🥟', '🍙', '🍰', '🍩', '🍪', '🍦', '🍫', '🍿', '🍱', '🍛', '🥘', '🌮', '🥙'];
function getRandomFoodEmoji(): string {
  return FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)];
}

/* ============================================
   MAIN COMPONENT
   ============================================ */
export default function Home() {
  const [clickCount, setClickCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [resultMenu, setResultMenu] = useState<{ name: string; emoji: string; isTroll: boolean } | null>(null);
  const [resultComment, setResultComment] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [buttonExploded, setButtonExploded] = useState(false);
  const [breakCount, setBreakCount] = useState(0);
  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const [flashTrigger, setFlashTrigger] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleRandomize = useCallback(() => {
    if (isLoading || buttonExploded || isCoolingDown) return;
    const newCount = clickCount + 1;
    setClickCount(newCount);
    setShowResult(false);
    setIsLoading(true);

    playClickSound(newCount);
    if (newCount === 1) startAmbient();

    if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current);
    loadingIntervalRef.current = setInterval(() => {
      playLoadingTick(newCount);
    }, 220);

    const loadingTime = getRandomLoadingTime();
    setTimeout(() => {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
        loadingIntervalRef.current = null;
      }
      setIsLoading(false);
      const menu = getRandomMenu(newCount);
      setResultMenu(menu);
      setResultComment(getRandomComment(newCount));
      setShowResult(true);
      playResultRevealSound(newCount);

      if (newCount >= 7) setFlashTrigger((p) => p + 1);

      if (newCount >= 30) {
        const breakChance = Math.min(98, 50 + (newCount - 30) * 8);
        if (Math.random() * 100 < breakChance) {
          setTimeout(() => {
            setButtonExploded(true);
            setBreakCount((c) => c + 1);
            setIsCoolingDown(true);
            playExplosionSound();
            playCooldownBeep();
            setTimeout(() => {
              setButtonExploded(false);
              setIsCoolingDown(false);
            }, 2500);
          }, 800);
        }
      } else if (newCount >= 15) {
        const breakChance = Math.min(85, 20 + (newCount - 15) * 10);
        if (Math.random() * 100 < breakChance) {
          setTimeout(() => {
            setButtonExploded(true);
            setBreakCount((c) => c + 1);
            setIsCoolingDown(true);
            playExplosionSound();
            playCooldownBeep();
            setTimeout(() => {
              setButtonExploded(false);
              setIsCoolingDown(false);
            }, 2500);
          }, 800);
        }
      }
    }, loadingTime);
  }, [clickCount, isLoading, buttonExploded, isCoolingDown]);

  useEffect(() => {
    return () => {
      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current);
      stopAmbient();
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = toggleMute();
    setIsMuted(next);
  }, []);

  const moveButtonAway = useCallback(() => {
    if (clickCount >= 8 && clickCount < 15 && buttonRef.current) {
      const btn = buttonRef.current;
      const rect = btn.getBoundingClientRect();
      /* หนีแค่ 80-180px จากตำแหน่งเดิม ไม่หนีไกลเกินไป */
      const jumpX = (Math.random() > 0.5 ? 1 : -1) * (80 + Math.floor(Math.random() * 100));
      const jumpY = (Math.random() > 0.5 ? 1 : -1) * (40 + Math.floor(Math.random() * 80));
      let newX = rect.left + jumpX;
      let newY = rect.top + jumpY;
      /* บังคับให้อยู่ในจอ */
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = 16;
      newX = Math.max(pad, Math.min(newX, vw - rect.width - pad));
      newY = Math.max(pad, Math.min(newY, vh - rect.height - pad));
      btn.style.position = 'fixed';
      btn.style.left = `${newX}px`;
      btn.style.top = `${newY}px`;
      btn.style.transform = 'none';
      btn.style.zIndex = '100';
      btn.style.transition = 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
    }
  }, [clickCount]);

  const handleMouseEnter = useCallback(() => moveButtonAway(), [moveButtonAway]);
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (clickCount >= 8 && clickCount < 15) {
      /* บนมือถือ หนีแค่บางครั้ง (50%) ให้กดได้บ้าง */
      if (Math.random() < 0.5) {
        e.preventDefault();
        moveButtonAway();
      }
    }
  }, [clickCount, moveButtonAway]);

  useEffect(() => {
    if (buttonRef.current && clickCount < 8) {
      const btn = buttonRef.current;
      btn.style.position = 'relative';
      btn.style.left = 'auto';
      btn.style.top = 'auto';
      btn.style.transform = 'none';
      btn.style.zIndex = 'auto';
    }
  }, [clickCount]);

  /* Container classes */
  const getContainerClasses = () => {
    const base = 'relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden p-4';
    if (buttonExploded) return `${base} bg-black`;
    if (clickCount >= 30) return `${base} bg-black animate-earthquake`;
    if (clickCount >= 25) return `${base} bg-gray-950 animate-screen-shake`;
    if (clickCount >= 12) return `${base} bg-gray-900 animate-invert-flash`;
    if (clickCount >= 10) return `${base} bg-gray-100 animate-screen-shake`;
    if (clickCount >= 7) return `${base} bg-red-50`;
    if (clickCount >= 4) return `${base} bg-orange-50`;
    return `${base} bg-white`;
  };

  /* Button classes */
  const getButtonClasses = () => {
    const base = 'px-6 py-4 sm:px-8 sm:py-4 text-lg sm:text-xl font-bold rounded-xl sm:rounded-2xl shadow-lg transform transition-all duration-200 active:scale-95 min-h-[56px] min-w-[180px] touch-manipulation';
    if (buttonExploded) return `${base} hidden`;
    if (clickCount >= 30) return `${base} bg-purple-900 text-white animate-vibration border-2 border-purple-500`;
    if (clickCount >= 25) return `${base} bg-gray-800 text-white animate-earthquake border-2 border-gray-600`;
    if (clickCount >= 15) return `${base} bg-red-700 text-white animate-vibration border-2 border-red-400`;
    if (clickCount >= 12) return `${base} bg-red-500 text-white animate-earthquake`;
    if (clickCount >= 8) return `${base} bg-orange-500 text-white animate-wobble`;
    if (clickCount >= 5) return `${base} bg-yellow-400 text-black btn-scared`;
    return `${base} bg-pink-500 text-white hover:scale-105 hover:shadow-xl`;
  };

  /* สีผลลัพธ์ */
  const getResultColor = (isTroll: boolean) => {
    if (isTroll) return 'text-red-600';
    if (clickCount >= 12) return 'text-red-500';
    if (clickCount >= 7) return 'text-purple-700';
    if (clickCount >= 4) return 'text-orange-600';
    return 'text-gray-800';
  };

  /* ========== Background Chaos System (client-side only) ========== */
  const [bgItems, setBgItems] = useState<{ emoji: string; top?: string; bottom?: string; left?: string; right?: string; size: string; animation: string; opacity: string; delay: string; duration: string }[]>([]);

  useEffect(() => {
    const BG_ANIMATIONS = [
      'animate-float', 'animate-crazy-spin', 'animate-pulse-mad', 'animate-wobble',
      'animate-ghost-float', 'animate-shake', 'animate-shake-hard', 'animate-bounce-crazy',
      'animate-swing', 'animate-tada', 'animate-vibration', 'animate-skew-jerk',
      'animate-heartbeat', 'animate-jello', 'animate-rubber-band', 'animate-earthquake',
      'animate-spin-jerk', 'animate-flip-x', 'animate-flip-y', 'animate-squeeze',
    ];
    const BG_EMOJIS = ['🍜', '🍕', '🍔', '🍣', '🥗', '🍗', '🍤', '🥟', '🍙', '🍰', '🍩', '🍪', '🍦', '🍫', '🍿', '🍱', '🍛', '🥘', '🌮', '🥙', '🍢', '🍡', '🍧', '🍨', '🥞', '🥐', '🥯', '🍞', '🥖', '🧀', '🍖', '🍗', '🥩', '🥓', '🍳', '🥚', '🍠', '🥕', '🌽', '🥦', '🥬', '🧄', '🧅', '🍄', '🥜', '🌰', '🍚', '🍘', '🍥', '🥮', '🍢', '🍡', '🍧', '🍨', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '☕', '🍵', '🧃', '🥤', '🧋', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾', '🧊', '🥄', '🍴', '🍽️', '🥣', '🥡', '🥢', '🧂'];
    const count = clickCount >= 30 ? 60 : 40;
    const items = [];
    for (let i = 0; i < count; i++) {
      const useTop = Math.random() > 0.5;
      const useLeft = Math.random() > 0.5;
      const animations = clickCount >= 30
        ? ['animate-crazy-spin', 'animate-vibration', 'animate-earthquake', 'animate-shake-hard', 'animate-pulse-mad']
        : BG_ANIMATIONS;
      items.push({
        emoji: BG_EMOJIS[Math.floor(Math.random() * BG_EMOJIS.length)],
        top: useTop ? `${Math.floor(Math.random() * 90)}%` : undefined,
        bottom: !useTop ? `${Math.floor(Math.random() * 90)}%` : undefined,
        left: useLeft ? `${Math.floor(Math.random() * 90)}%` : undefined,
        right: !useLeft ? `${Math.floor(Math.random() * 90)}%` : undefined,
        size: ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl', 'text-5xl'][Math.floor(Math.random() * 8)],
        animation: animations[Math.floor(Math.random() * animations.length)],
        opacity: clickCount >= 30 ? (Math.random() * 0.2 + 0.1).toFixed(2) : (Math.random() * 0.15 + 0.08).toFixed(2),
        delay: `${(Math.random() * 3).toFixed(1)}s`,
        duration: `${(Math.random() * 1.5 + 0.3).toFixed(1)}s`,
      });
    }
    setBgItems(items);
  }, []);

  return (
    <div ref={containerRef} className={getContainerClasses()}>
      {/* Mute toggle */}
      <button
        onClick={handleToggleMute}
        className="fixed top-3 right-3 z-50 p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-md text-lg hover:bg-white transition-colors border border-gray-200"
        aria-label={isMuted ? 'unmute' : 'mute'}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>

      {/* Flash overlay */}
      <AnimatePresence>
        {flashTrigger > 0 && clickCount >= 7 && (
          <motion.div
            key={flashTrigger}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 bg-white z-50 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Screen crack + Blackhole effects */}
      <ScreenCrack visible={clickCount >= 30} buttonExploded={buttonExploded} />
      <BlackholeCanvas isActive={buttonExploded} clickCount={clickCount} />

      {/* Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100 }}
        className="text-center mb-6 sm:mb-8 z-10 px-2"
      >
        <h1 className={`text-4xl sm:text-5xl md:text-7xl font-black mb-2 drop-shadow-sm ${clickCount >= 30 ? 'text-red-600 animate-glitch' : 'text-purple-700'}`}>
          {clickCount >= 30 ? '🔥 กินอะไรดีน้า 🔥' : 'กินอะไรดีน้า'}
        </h1>
        <p className={`text-base sm:text-lg md:text-xl font-medium ${clickCount >= 30 ? 'text-red-400' : 'text-gray-600'}`}>
          {clickCount >= 30 ? 'เว็บสุ่มเมนูอาหารกวนประสาท ระดับสูงสุด' : 'เว็บสุ่มเมนูอาหารเย็นกวนประสาท'}
        </p>
        {clickCount > 0 && (
          <motion.p
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`text-xs sm:text-sm mt-2 ${clickCount >= 30 ? 'text-red-300 animate-blink' : 'text-gray-400'}`}
          >
            กดไปแล้ว {clickCount} ครั้ง... {clickCount >= 30 ? 'หยุดเถอะ ขอร้อง!!' : clickCount >= 10 ? 'บ้าไปแล้ว!' : 'ยังจะกดอีกหรอ?'}
          </motion.p>
        )}
      </motion.div>

      {/* Main content */}
      <div className="relative w-full max-w-md h-40 sm:h-48 flex items-center justify-center mb-6 sm:mb-8 z-10 px-4">
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center"
            >
              <div className={`text-6xl sm:text-8xl mb-3 sm:mb-4 select-none ${clickCount >= 8 ? 'animate-crazy-spin' : 'animate-spin-jerk'}`}>
                {clickCount >= 10 ? '🤯' : clickCount >= 7 ? '💢' : '🍚'}
              </div>
              <p className="text-gray-500 text-base sm:text-lg animate-pulse text-center">
                {clickCount >= 8 ? 'กำลังคิด... แต่ไม่บอกหรอก' : 'กำลังคิด... อะไรก็ได้...'}
              </p>
              {clickCount >= 5 && (
                <p className="text-xs text-gray-400 mt-2 animate-pulse">
                  {clickCount >= 10 ? 'รอไปเถอะ ไม่มีคำตอบหรอก' : 'รอไปเถอะ... หรือจะไปคิดเองก็ได้นะ'}
                </p>
              )}
            </motion.div>
          )}

          {showResult && !isLoading && resultMenu && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className={`text-3xl sm:text-4xl md:text-6xl font-black text-center ${getResultAnimation(clickCount)} ${getResultColor(resultMenu.isTroll)}`}>
                {resultMenu.name === 'error 404: Brain not found' ? (
                  <span className="font-mono text-red-600 animate-glitch">error 404: Brain not found</span>
                ) : (
                  <span>{resultMenu.emoji} {resultMenu.name}</span>
                )}
              </div>

              {resultMenu.isTroll && clickCount >= 4 && (
                <p className="text-sm text-gray-400 mt-2 animate-pulse">
                  {resultMenu.name.includes('อากาศ') ? 'ฟินได้แม้ไม่ต้องเคี้ยว' :
                    resultMenu.name.includes('ฝัน') ? 'ฝันดีนะ' :
                      resultMenu.name.includes('หิว') ? 'กินอากาศไปก่อน' :
                        resultMenu.name.includes('Instagram') ? 'ดูอย่างเดียวไม่เคยอิ่ม' :
                          resultMenu.name.includes('แฟน') ? 'ถามแฟนดีกว่า' :
                            resultMenu.name.includes('แม่') ? 'โทรหาแม่ดีกว่า' :
                              resultMenu.name.includes('เกม') ? 'HP ไม่ลดหรอก' :
                                resultMenu.name.includes('อนาคต') ? 'ยังไม่มีใครกินได้' :
                                  resultMenu.name.includes('ปิด') ? 'หาใหม่สิ' :
                                    resultMenu.name.includes('หมด') ? 'ไปร้านอื่น' :
                                      resultMenu.name.includes('แพง') ? 'กินข้าวเปล่าก็พอ' :
                                        resultMenu.name.includes('2 ชั่วโมง') ? 'หลับไปก่อนเลย' :
                                          'หิวจริงๆ หรือแค่เบื่อ'}
                </p>
              )}

              {clickCount >= 7 && (
                <p className="text-red-500 mt-3 sm:mt-4 text-base sm:text-lg animate-shake-hard">
                  😤 {['หยุดกดซักทีเถอะ!!', 'อีกแล้วหรอ!!', 'พอได้แล้ว!!', 'บ้าไปแล้ว!!'][clickCount % 4]}
                </p>
              )}
              {clickCount >= 4 && clickCount < 7 && (
                <p className="text-orange-500 mt-3 sm:mt-4 text-base sm:text-lg">
                  😒 {resultComment}
                </p>
              )}
              {clickCount < 4 && (
                <p className="text-green-600 mt-2 sm:mt-3 text-sm sm:text-base">
                  {resultComment}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Button */}
      {!buttonExploded ? (
        clickCount >= 30 ? (
          <WanderingButton
            onClick={handleRandomize}
            disabled={isLoading}
            className={getButtonClasses()}
            clickCount={clickCount}
          >
            {getButtonText(clickCount, isLoading, isCoolingDown)}
          </WanderingButton>
        ) : (
          <div className="relative z-20 px-4">
            <button
              ref={buttonRef}
              onClick={handleRandomize}
              onMouseMove={handleMouseEnter}
              onTouchStart={handleTouchStart}
              disabled={isLoading}
              className={getButtonClasses()}
              style={undefined}
            >
              {getButtonText(clickCount, isLoading, isCoolingDown)}
            </button>
          </div>
        )
      ) : (
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 10 }}
          className="text-center z-10 px-4"
        >
          <div className="text-5xl sm:text-6xl mb-4">💥</div>
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-red-600 animate-shake-hard">
            พังแล้ว พอใจยัง?
          </h2>
          <p className="text-gray-400 mt-2 text-base sm:text-lg">
            พังไปแล้ว {breakCount} ครั้ง 😵‍💫
          </p>
          <p className="text-gray-500 mt-2 text-sm sm:text-base animate-pulse">
            รอซักครู่... ปุ่มกำลังซ่อมตัวเอง 🔧
          </p>
          <p className="text-gray-600 mt-1 text-xs">
            (โอกาสพังครั้งหน้า: {Math.min(85, 20 + (clickCount - 15) * 10)}%)
          </p>
        </motion.div>
      )}

      {/* Background — 30 emoji กวนประสาท แต่ละตัว animation ไม่ซ้ำ */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {bgItems.map((item, idx) => (
          <div
            key={idx}
            className={`absolute ${item.size} ${item.animation}`}
            style={{
              top: item.top,
              bottom: item.bottom,
              left: item.left,
              right: item.right,
              opacity: item.opacity,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
          >
            {item.emoji}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="absolute bottom-3 sm:bottom-4 text-center text-gray-400 text-xs sm:text-sm px-4">
        <p>🍽️ สร้างมาเพื่อความบันเทิง (และความหงุดหงิด) 🍽️</p>
      </div>
    </div>
  );
}
