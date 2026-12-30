import { create } from "zustand";

export type ThemeMode = "system" | "light" | "dark";
export type PaletteId = "glacier" | "obsidian" | "emerald" | "crimson" | "amber";

export interface PaletteMeta {
  id: PaletteId;
  name: string;
  desc: string;
  swatchDark: string;
  swatchLight: string;
}

export const PALETTES: PaletteMeta[] = [
  {
    id: "glacier",
    name: "冰川蓝",
    desc: "清透蓝宝石与冷静石板",
    swatchDark: "#2563eb",
    swatchLight: "#1d4ed8",
  },
  {
    id: "obsidian",
    name: "黑曜石",
    desc: "建筑极简与冷调钛灰",
    swatchDark: "#3e4c66",
    swatchLight: "#181c24",
  },
  {
    id: "emerald",
    name: "松石翠",
    desc: "静谧森屿与透亮翡翠",
    swatchDark: "#0f766e",
    swatchLight: "#0f6b63",
  },
  {
    id: "crimson",
    name: "绛红绒",
    desc: "酒红丝绒与微醺玫瑰",
    swatchDark: "#be123c",
    swatchLight: "#9f1239",
  },
  {
    id: "amber",
    name: "琥珀金",
    desc: "典雅焦糖金与深邃夜幕",
    swatchDark: "#9a5a18",
    swatchLight: "#8c5215",
  },
];

const THEME_KEY = "staylog-theme";
const PALETTE_KEY = "staylog-palette";
const VALID_THEMES = new Set<ThemeMode>(["system", "light", "dark"]);
const VALID_PALETTES = new Set<PaletteId>(PALETTES.map((p) => p.id));

function readInitialTheme(): ThemeMode {
  if (typeof localStorage === "undefined") return "system";
  const raw = localStorage.getItem(THEME_KEY) as ThemeMode | null;
  return raw && VALID_THEMES.has(raw) ? raw : "system";
}

function readInitialPalette(): PaletteId {
  if (typeof localStorage === "undefined") return "glacier";
  const raw = localStorage.getItem(PALETTE_KEY) as PaletteId | null;
  return raw && VALID_PALETTES.has(raw) ? raw : "glacier";
}

export function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode !== "system") return mode;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function applyThemeAndPalette(theme: ThemeMode, palette: PaletteId): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const resolved = resolveTheme(theme);

  root.setAttribute("data-theme", resolved);
  root.classList.toggle("dark", resolved === "dark");
  root.setAttribute("data-palette", palette);

  // liquid-glass engine.ts 的 MutationObserver 监听 class / data-theme / style，
  // 切换 palette-* class 可立即触发所有 WebGL2 玻璃按钮与卡片重绘取色。
  for (const cls of Array.from(root.classList)) {
    if (cls.startsWith("palette-")) root.classList.remove(cls);
  }
  root.classList.add(`palette-${palette}`);
}

interface ThemeState {
  theme: ThemeMode;
  palette: PaletteId;
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: PaletteId) => void;
  syncDom: () => void;
}

const initialTheme = readInitialTheme();
const initialPalette = readInitialPalette();

// 模块加载即同步 DOM，避免首帧闪烁错误配色
applyThemeAndPalette(initialTheme, initialPalette);

export const useThemeStore = create<ThemeState>()((set, get) => ({
  theme: initialTheme,
  palette: initialPalette,
  setTheme: (theme) => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore storage errors */
    }
    applyThemeAndPalette(theme, get().palette);
    set({ theme });
  },
  setPalette: (palette) => {
    try {
      localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      /* ignore storage errors */
    }
    applyThemeAndPalette(get().theme, palette);
    set({ palette });
  },
  syncDom: () => {
    applyThemeAndPalette(get().theme, get().palette);
  },
}));
