import { toast as glassToast } from "@ui-sdk/react/toast";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export type ToastKind = "ok" | "err";

/** 全局轻提示：toast("已保存") / toast("失败", "err")，任意模块可调用 */
export function toast(text: string, kind: ToastKind = "ok") {
  if (kind === "err") {
    glassToast.error(text);
  } else {
    glassToast.success(text);
  }
}

/** 挂在 App 根部一次的液态玻璃通知容器 */
export default function ToastHost() {
  return (
    <GlassToaster
      side="top"
      align="end"
      aria-label="通知"
      labels={{ less: "收起", clear: "清除" }}
    />
  );
}
