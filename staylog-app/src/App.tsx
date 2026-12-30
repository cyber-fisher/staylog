import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { GlassSurfaceProvider } from "@/components/liquid-glass/glass-surface";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass/glass-button-group";
import { GlassTabBar } from "@/components/liquid-glass/glass-tab-bar";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import Dashboard from "./pages/Dashboard";
import Stays from "./pages/Stays";
import Programs from "./pages/Programs";
import Settings from "./pages/Settings";
import LoginGate from "./pages/LoginGate";
import ConfirmDialog from "./components/ConfirmDialog";
import ToastHost from "./components/Toast";
import { isLocalMode } from "./lib/supabase";
import { LOCAL_USER_ID, useAuth, useCurrentUser } from "./store/auth";
import { useStaylog } from "./store/staylog";
import { PALETTES, resolveTheme, useThemeStore } from "./store/theme";
import {
  IconAward,
  IconBed,
  IconChart,
  IconDashboard,
  IconMap,
  IconMenu,
  IconMoon,
  IconRoute,
  IconSettings,
  IconSun,
  IconX,
} from "./components/Icons";

const importMap = () => import("./pages/MapPage");
const importJourney = () => import("./pages/Journey");
const importStats = () => import("./pages/Stats");
const importWrapped = () => import("./pages/Wrapped");

const MapPage = lazy(importMap);
const Journey = lazy(importJourney);
const Stats = lazy(importStats);
const Wrapped = lazy(importWrapped);

const prefetched = new Set<string>();
function prefetch(key: string, factory: () => Promise<unknown>) {
  if (prefetched.has(key)) return;
  prefetched.add(key);
  void factory();
}

type MobileRoute = "/" | "/stays" | "/programs" | "/journey" | "/map";

function IconAuto() {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function App() {
  const theme = useThemeStore((s) => s.theme);
  const palette = useThemeStore((s) => s.palette);
  const setTheme = useThemeStore((s) => s.setTheme);
  const setPalette = useThemeStore((s) => s.setPalette);
  const syncDom = useThemeStore((s) => s.syncDom);

  useEffect(() => {
    syncDom();
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => syncDom();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme, syncDom]);

  const resolvedMode = resolveTheme(theme);
  const activePaletteMeta = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];

  const currentUser = useCurrentUser();
  const status = useAuth((s) => s.status);
  const init = useAuth((s) => s.init);
  const logout = useAuth((s) => s.logout);
  const setActiveUser = useStaylog((s) => s.setActiveUser);
  const reconcileActive = useStaylog((s) => s.reconcileActive);
  const navigate = useNavigate();

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    const ric =
      (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ||
      ((cb: () => void) => window.setTimeout(cb, 1200));
    const id = ric(() => {
      prefetch("map", importMap);
      prefetch("stats", importStats);
      prefetch("journey", importJourney);
    });
    return () => {
      const cic = (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
      if (cic) cic(id as number);
      else clearTimeout(id as number);
    };
  }, []);

  const [migrateAsk, setMigrateAsk] = useState<{ stays: number; memberships: number } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const uid = currentUser?.id ?? null;
    setActiveUser(uid);
    if (!uid) return;

    // 纯本地调试模式：首次进入且本地无数据时自动灌入演示数据（含即将入住行程）
    if (isLocalMode && uid === LOCAL_USER_ID) {
      const cur = useStaylog.getState();
      const seededFlag = "staylog-local-seeded:v1";
      if (cur.stays.length === 0 && cur.memberships.length === 0 && !localStorage.getItem(seededFlag)) {
        cur.loadDemo();
        localStorage.setItem(seededFlag, "1");
      }
      return;
    }

    let cancelled = false;
    (async () => {
      const localBefore = useStaylog.getState();
      const localHasData = localBefore.stays.length > 0 || localBefore.memberships.length > 0;
      const cloudWasEmpty = await reconcileActive();
      if (cancelled) return;
      const migratedFlag = `staylog-migrated:${uid}`;
      if (cloudWasEmpty && localHasData && !localStorage.getItem(migratedFlag)) {
        setMigrateAsk({ stays: localBefore.stays.length, memberships: localBefore.memberships.length });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, setActiveUser, reconcileActive]);

  useEffect(() => {
    if (!currentUser?.id || isLocalMode) return;
    const refetch = () => void reconcileActive();
    window.addEventListener("focus", refetch);
    window.addEventListener("online", refetch);
    return () => {
      window.removeEventListener("focus", refetch);
      window.removeEventListener("online", refetch);
    };
  }, [currentUser?.id, reconcileActive]);

  function confirmMigrate() {
    const s = useStaylog.getState();
    s.importData(s.stays, s.memberships);
    if (currentUser?.id) localStorage.setItem(`staylog-migrated:${currentUser.id}`, "1");
    setMigrateAsk(null);
  }
  function dismissMigrate() {
    if (currentUser?.id) localStorage.setItem(`staylog-migrated:${currentUser.id}`, "1");
    setMigrateAsk(null);
  }

  const location = useLocation();
  const isWrapped = location.pathname.startsWith("/stats/wrapped");
  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  const mobileTabValue: MobileRoute = useMemo(() => {
    const p = location.pathname;
    if (p.startsWith("/stays")) return "/stays";
    if (p.startsWith("/programs")) return "/programs";
    if (p.startsWith("/journey")) return "/journey";
    if (p.startsWith("/map")) return "/map";
    return "/";
  }, [location.pathname]);

  const mobileTabItems = useMemo(
    () => [
      { value: "/" as MobileRoute, label: "总览", icon: <IconDashboard /> },
      { value: "/stays" as MobileRoute, label: "记录", icon: <IconBed /> },
      { value: "/programs" as MobileRoute, label: "会籍", icon: <IconAward /> },
      { value: "/journey" as MobileRoute, label: "轨迹", icon: <IconRoute /> },
      { value: "/map" as MobileRoute, label: "地图", icon: <IconMap /> },
    ],
    []
  );

  const themeLabel = theme === "system" ? "自动" : theme === "light" ? "浅色" : "深色";

  if (status === "loading") {
    return (
      <GlassSurfaceProvider surface="hybrid">
        <div className="shell">
          <main className="page">
            <div style={{ color: "var(--muted)", padding: 40 }}>加载中…</div>
          </main>
        </div>
      </GlassSurfaceProvider>
    );
  }

  if (status === "anon" || !currentUser) {
    return (
      <GlassSurfaceProvider surface="hybrid">
        <div className="shell">
          <LoginGate />
          <ToastHost />
        </div>
      </GlassSurfaceProvider>
    );
  }

  return (
    <GlassSurfaceProvider surface="hybrid">
      <div className="shell">
        {!isWrapped && (
          <>
            {/* 移动端顶部轻量栏 */}
            <header className="mobile-topbar">
              <NavLink to="/" className="logo serif">
                <span className="zh" style={{ animation: "none" }}>宿迹</span>
                <span className="en">STAYLOG</span>
              </NavLink>
              <GlassButton
                size="sm"
                icon={<IconMenu width={15} height={15} />}
                iconPosition="start"
                onClick={() => setMoreOpen((v) => !v)}
              >
                更多
              </GlassButton>
            </header>

            {/* 桌面端侧栏 */}
            <nav className="sidenav" aria-label="主导航">
              <NavLink to="/" className="logo serif">
                <span className="zh">宿迹</span>
                <span className="en">STAYLOG</span>
              </NavLink>
              <div className="nav-primary">
                <NavLink to="/" end><span className="ico"><IconDashboard /></span>总览</NavLink>
                <NavLink to="/stays"><span className="ico"><IconBed /></span>住宿记录</NavLink>
                <NavLink to="/programs"><span className="ico"><IconAward /></span>常旅客计划</NavLink>
                <NavLink to="/journey" onMouseEnter={() => prefetch("journey", importJourney)}><span className="ico"><IconRoute /></span>轨迹</NavLink>
                <NavLink to="/map" onMouseEnter={() => prefetch("map", importMap)}><span className="ico"><IconMap /></span>足迹地图</NavLink>
                <NavLink to="/stats" onMouseEnter={() => prefetch("stats", importStats)}><span className="ico"><IconChart /></span>统计分析</NavLink>
              </div>
              <div className="spacer" />
              <div className="nav-palette-row">
                <span className="nav-palette-label">配色 · {activePaletteMeta.name}</span>
                <div className="palette-swatches" role="radiogroup" aria-label="切换主题配色">
                  {PALETTES.map((p) => {
                    const active = p.id === palette;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={p.name}
                        title={p.name}
                        className={`palette-swatch${active ? " active" : ""}`}
                        style={{ backgroundColor: resolvedMode === "light" ? p.swatchLight : p.swatchDark }}
                        onClick={() => setPalette(p.id)}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="nav-theme-row">
                <span className="nav-theme-label">主题 · {themeLabel}</span>
                <GlassButtonGroup size="sm" aria-label="切换主题">
                  <GlassButtonGroupItem
                    aria-label="跟随系统主题"
                    aria-pressed={theme === "system"}
                    className={`px-0 ${theme === "system" ? "text-[var(--gold)]" : ""}`}
                    onClick={() => setTheme("system")}
                  >
                    <IconAuto />
                  </GlassButtonGroupItem>
                  <GlassButtonGroupItem
                    aria-label="浅色主题"
                    aria-pressed={theme === "light"}
                    className={`px-0 ${theme === "light" ? "text-[var(--gold)]" : ""}`}
                    onClick={() => setTheme("light")}
                  >
                    <IconSun width={15} height={15} />
                  </GlassButtonGroupItem>
                  <GlassButtonGroupItem
                    aria-label="深色主题"
                    aria-pressed={theme === "dark"}
                    className={`px-0 ${theme === "dark" ? "text-[var(--gold)]" : ""}`}
                    onClick={() => setTheme("dark")}
                  >
                    <IconMoon width={15} height={15} />
                  </GlassButtonGroupItem>
                </GlassButtonGroup>
              </div>
              {isAdmin && (
                <NavLink to="/settings"><span className="ico"><IconSettings /></span>数据管理</NavLink>
              )}
              <div className="user-chip" style={{ marginTop: 6 }}>
                <div className="avatar">{currentUser.username.slice(0, 1).toUpperCase()}</div>
                <div className="info">
                  <div className="name">{currentUser.username}</div>
                  <div className={`role ${isAdmin ? "admin" : ""}`}>
                    {isLocalMode ? "本地调试" : isAdmin ? "管理员" : "用户"}
                  </div>
                </div>
              </div>
              <button className="logout-btn" onClick={logout}>
                <span className="ico"><IconX width={15} height={15} /></span>退出登录
              </button>
            </nav>

            {/* 移动端悬浮液态玻璃底部 Tab 栏 */}
            <div className="mobile-glass-tabbar fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md">
              <GlassTabBar
                items={mobileTabItems}
                value={mobileTabValue}
                onValueChange={(next) => navigate(next)}
                aria-label="主导航"
                lens="frosted"
              />
            </div>

            {/* 移动端「更多」抽屉 */}
            <div className={`nav-secondary md:hidden ${moreOpen ? "open" : ""}`} aria-hidden={!moreOpen}>
              <div className="flex items-center justify-between px-2 pb-2">
                <span className="text-[13px] font-medium text-[var(--muted)]">
                  配色 · {activePaletteMeta.name}
                </span>
                <div className="palette-swatches" role="radiogroup" aria-label="切换主题配色">
                  {PALETTES.map((p) => {
                    const active = p.id === palette;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={p.name}
                        title={p.name}
                        className={`palette-swatch${active ? " active" : ""}`}
                        style={{ backgroundColor: resolvedMode === "light" ? p.swatchLight : p.swatchDark }}
                        onClick={() => setPalette(p.id)}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center justify-between px-2 pb-2">
                <span className="text-[13px] font-medium text-[var(--muted)]">主题 · {themeLabel}</span>
                <GlassButtonGroup size="sm" aria-label="切换主题">
                  <GlassButtonGroupItem
                    aria-label="跟随系统主题"
                    aria-pressed={theme === "system"}
                    className={`px-0 ${theme === "system" ? "text-[var(--gold)]" : ""}`}
                    onClick={() => setTheme("system")}
                  >
                    <IconAuto />
                  </GlassButtonGroupItem>
                  <GlassButtonGroupItem
                    aria-label="浅色主题"
                    aria-pressed={theme === "light"}
                    className={`px-0 ${theme === "light" ? "text-[var(--gold)]" : ""}`}
                    onClick={() => setTheme("light")}
                  >
                    <IconSun width={15} height={15} />
                  </GlassButtonGroupItem>
                  <GlassButtonGroupItem
                    aria-label="深色主题"
                    aria-pressed={theme === "dark"}
                    className={`px-0 ${theme === "dark" ? "text-[var(--gold)]" : ""}`}
                    onClick={() => setTheme("dark")}
                  >
                    <IconMoon width={15} height={15} />
                  </GlassButtonGroupItem>
                </GlassButtonGroup>
              </div>
              <NavLink to="/stats" onClick={() => setMoreOpen(false)}>
                <IconChart width={16} height={16} /> 统计分析
              </NavLink>
              {isAdmin && (
                <NavLink to="/settings" onClick={() => setMoreOpen(false)}>
                  <IconSettings width={16} height={16} /> 数据管理
                </NavLink>
              )}
              <button className="logout-btn" onClick={logout}>
                <IconX width={16} height={16} /> 退出登录
              </button>
            </div>
            {moreOpen && <div className="nav-more-mask md:hidden" onClick={() => setMoreOpen(false)} />}
          </>
        )}

        <Suspense
          fallback={
            <main className="page">
              <div style={{ color: "var(--muted)", padding: 40 }}>加载中…</div>
            </main>
          }
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/stays" element={<Stays />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/stats/wrapped/:year" element={<Wrapped />} />
            <Route path="/settings" element={isAdmin ? <Settings /> : <AccessDenied />} />
          </Routes>
        </Suspense>

        <ConfirmDialog
          open={!!migrateAsk}
          title="检测到本机旧数据"
          body={
            migrateAsk
              ? `本浏览器有 ${migrateAsk.stays} 条住宿记录、${migrateAsk.memberships} 个会籍尚未上云。是否上传到当前账号？`
              : ""
          }
          confirmLabel="上传到云端"
          onConfirm={confirmMigrate}
          onCancel={dismissMigrate}
        />
        <ToastHost />
      </div>
    </GlassSurfaceProvider>
  );
}

function AccessDenied() {
  return (
    <main className="page">
      <div className="card access-denied">
        <div className="art"><IconSettings width={34} height={34} /></div>
        <h2 className="serif">仅管理员可访问</h2>
        <p>数据管理与高德 Key 设置仅对管理员开放。你的住宿记录、会籍与地图不受影响，可正常使用。</p>
        <GlassButton asChild material="tinted" size="md" className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]">
          <NavLink to="/" style={{ textDecoration: "none" }}>返回总览</NavLink>
        </GlassButton>
      </div>
    </main>
  );
}
