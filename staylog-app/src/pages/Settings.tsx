import { useRef, useState } from "react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { useStaylog } from "../store/staylog";
import { exportBackup, parseBackup } from "../lib/backup";
import { AMAP_KEY } from "../lib/amap";
import { isLocalMode } from "../lib/supabase";
import ConfirmDialog from "../components/ConfirmDialog";
import { IconDownload, IconSparkle, IconTrash, IconUpload } from "../components/Icons";

export default function Settings() {
  const stays = useStaylog((s) => s.stays);
  const memberships = useStaylog((s) => s.memberships);
  const importData = useStaylog((s) => s.importData);
  const loadDemo = useStaylog((s) => s.loadDemo);
  const clearAll = useStaylog((s) => s.clearAll);

  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDemo, setConfirmDemo] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    stays: number;
    memberships: number;
    apply: () => void;
  } | null>(null);

  async function onImportFile(file: File) {
    try {
      const data = await parseBackup(file);
      if (stays.length > 0 || memberships.length > 0) {
        setPendingImport({
          stays: data.stays.length,
          memberships: data.memberships.length,
          apply: () => {
            importData(data.stays, data.memberships);
            setMsg({ text: `已导入 ${data.stays.length} 条住宿记录`, ok: true });
          },
        });
      } else {
        importData(data.stays, data.memberships);
        setMsg({
          text: `已导入 ${data.stays.length} 条住宿记录、${data.memberships.length} 个会籍`,
          ok: true,
        });
      }
    } catch (e) {
      setMsg({
        text: e instanceof Error ? e.message : "导入失败：文件格式不正确",
        ok: false,
      });
    }
  }

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1 className="serif">数据管理</h1>
          <div className="sub">
            当前 <span className="mono">{stays.length}</span> 条住宿记录 ·{" "}
            <span className="mono">{memberships.length}</span> 个常旅客计划 ·{" "}
            {isLocalMode ? "纯本地调试模式（仅保存在当前浏览器）" : "已启用云端同步"}
          </div>
        </div>
      </div>

      {msg && (
        <div
          className="card"
          style={{
            padding: "12px 18px",
            marginBottom: 16,
            fontSize: 13,
            color: msg.ok ? "var(--good)" : "var(--danger)",
          }}
        >
          {msg.text}
        </div>
      )}

      {isLocalMode && (
        <div className="card settings-block">
          <h3>纯本地调试模式</h3>
          <p>
            当前未连接 Supabase，所有增删改查和筛选均直接保存在本机浏览器的 localStorage 中。点击左下角「退出登录」可预览登录页面，随时可一键返回。
          </p>
        </div>
      )}

      <div className="card settings-block">
        <h3>酒店自动匹配（高德地图）</h3>
        <p>
          高德搜索由部署方通过环境变量 VITE_AMAP_KEY 全局配置。录入住宿时输入酒店名可自动搜索并带出城市、地址和坐标；未配置时系统仍会从酒店名离线识别品牌与集团。
        </p>
        <div className="row" style={{ alignItems: "center" }}>
          {AMAP_KEY ? (
            <span style={{ fontSize: 13, color: "var(--good)" }}>在线搜索已启用</span>
          ) : (
            <span style={{ fontSize: 13, color: "var(--muted)" }}>未配置高德 Key，当前仅启用离线品牌识别</span>
          )}
        </div>
      </div>

      <div className="card settings-block">
        <h3>备份与恢复</h3>
        <p>
          {isLocalMode
            ? "导出 JSON 可用于备份当前本地调试数据，或导入已有的宿迹备份文件。"
            : "数据已自动云端同步，导出 JSON 仍可用于离线备份或迁移到其他工具。"}
        </p>
        <div className="row gap-2.5">
          <GlassButton
            material="tinted"
            size="md"
            icon={<IconDownload width={15} height={15} />}
            iconPosition="start"
            className="bg-[var(--gold)] font-semibold text-[#16120a]"
            onClick={() => exportBackup(stays, memberships)}
          >
            导出备份 JSON
          </GlassButton>
          <GlassButton
            size="md"
            icon={<IconUpload width={15} height={15} />}
            iconPosition="start"
            onClick={() => fileRef.current?.click()}
          >
            导入备份
          </GlassButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportFile(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="card settings-block">
        <h3>演示数据</h3>
        <p>载入一组示例住宿（含即将入住行程）与会籍数据，会覆盖当前数据。</p>
        <div className="row gap-2.5">
          <GlassButton
            size="md"
            icon={<IconSparkle width={15} height={15} />}
            iconPosition="start"
            onClick={() => (stays.length > 0 ? setConfirmDemo(true) : loadDemo())}
          >
            载入演示数据
          </GlassButton>
        </div>
      </div>

      <div className="card settings-block" style={{ borderColor: "color-mix(in srgb, var(--danger) 45%, var(--line))" }}>
        <h3 style={{ color: "var(--danger)" }}>清空全部数据</h3>
        <p>删除所有住宿记录和会籍信息，无法撤销。清空前请先导出备份。</p>
        <div className="row gap-2.5">
          <GlassButton
            material="tinted"
            size="md"
            icon={<IconTrash width={15} height={15} />}
            iconPosition="start"
            className="bg-[var(--danger)] font-semibold text-white"
            onClick={() => setConfirmClear(true)}
          >
            清空全部数据
          </GlassButton>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDemo}
        title="载入演示数据？"
        body={`当前的 ${stays.length} 条记录和 ${memberships.length} 个会籍将被演示数据覆盖。建议先导出备份。`}
        confirmLabel="覆盖并载入"
        onConfirm={() => {
          loadDemo();
          setConfirmDemo(false);
          setMsg({ text: "已载入演示数据", ok: true });
        }}
        onCancel={() => setConfirmDemo(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="确认清空全部数据？"
        body={`将删除 ${stays.length} 条住宿记录和 ${memberships.length} 个会籍信息，此操作无法撤销。`}
        confirmLabel="清空"
        danger
        onConfirm={() => {
          clearAll();
          setConfirmClear(false);
          setMsg({ text: "已清空全部数据", ok: true });
        }}
        onCancel={() => setConfirmClear(false)}
      />

      <ConfirmDialog
        open={!!pendingImport}
        title="导入将覆盖现有数据"
        body={
          pendingImport
            ? `备份中含 ${pendingImport.stays} 条住宿记录、${pendingImport.memberships} 个会籍，将替换当前全部数据。`
            : ""
        }
        confirmLabel="覆盖导入"
        onConfirm={() => {
          pendingImport?.apply();
          setPendingImport(null);
        }}
        onCancel={() => setPendingImport(null)}
      />
    </main>
  );
}
