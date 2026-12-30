import { useState } from "react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { isLocalMode } from "../lib/supabase";
import { useAuth } from "../store/auth";
import { toast } from "../components/Toast";

export default function LoginGate() {
  const register = useAuth((s) => s.register);
  const login = useAuth((s) => s.login);
  const resetPassword = useAuth((s) => s.resetPassword);
  const enterLocalMode = useAuth((s) => s.enterLocalMode);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = mode === "register" ? await register(email, password) : await login(email, password);
    setBusy(false);
    if (!res.ok) setError(res.error || "操作失败");
  }

  async function sendReset() {
    if (!email.trim()) {
      setError("请先输入邮箱，再点「忘记密码」");
      return;
    }
    setError("");
    setBusy(true);
    const res = await resetPassword(email);
    setBusy(false);
    if (res.ok) toast(isLocalMode ? "本地调试模式无需重置密码" : "重置邮件已发送，请查收邮箱");
    else toast(res.error || "发送失败，请稍后重试", "err");
  }

  return (
    <div className="login-backdrop">
      {/* 真实 DOM 光学背景层，供 WebGL2 GlassCard 实时折射 */}
      <div aria-hidden="true" className="horizon-orb horizon-orb-a" />
      <div aria-hidden="true" className="horizon-orb horizon-orb-b" />
      <div aria-hidden="true" className="horizon-orb horizon-orb-c" />
      <div aria-hidden="true" className="horizon-grid" />

      <GlassCard
        surface="frosted"
        tintAmount="default"
        className="w-full max-w-[420px] rounded-[28px] p-8 sm:p-9"
      >
        <div className="login-brand serif">
          <span className="zh">宿迹</span>
          <span className="en">STAYLOG</span>
        </div>

        <div className="flex justify-center">
          <GlassTabs
            aria-label="认证方式"
            size="md"
            value={mode}
            onValueChange={(next) => {
              setMode(next);
              setError("");
            }}
            options={[
              { value: "login", label: "登录" },
              { value: "register", label: "注册新用户" },
            ]}
          />
        </div>

        <form onSubmit={submit} className="login-form">
          <div className="field">
            <label htmlFor="lg-email">邮箱</label>
            <input
              id="lg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="lg-pass">
              <span>密码</span>
              {mode === "login" && (
                <button type="button" className="link-btn" onClick={sendReset} disabled={busy}>
                  忘记密码？
                </button>
              )}
            </label>
            <input
              id="lg-pass"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "至少 6 位" : "输入密码"}
            />
          </div>
          {error && <div className="login-error">{error}</div>}
          <div className="flex flex-col gap-3 pt-1">
            <GlassButton
              type="submit"
              material="tinted"
              size="lg"
              disabled={busy}
              className="w-full justify-center bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
            >
              {busy ? "处理中…" : mode === "register" ? "注册并进入" : "登录"}
            </GlassButton>
            {isLocalMode && (
              <GlassButton
                type="button"
                size="lg"
                className="w-full justify-center"
                onClick={() => enterLocalMode()}
              >
                本地调试直接进入
              </GlassButton>
            )}
          </div>
        </form>

        <p className="login-note">
          {isLocalMode
            ? "当前为纯本地调试模式，所有数据仅保存在本机浏览器中。"
            : "数据云端同步，可跨设备访问；离线时先存本地，联网后自动同步。"}
        </p>
      </GlassCard>
    </div>
  );
}
