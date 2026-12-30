import { GlassButton } from "@/components/liquid-glass/glass-button";
import { useStaylog } from "../store/staylog";
import { IconBed, IconClipboard, IconPlus, IconSparkle } from "./Icons";

interface Props {
  onAdd?: () => void;
  /** 提供时显示「粘贴订单文本导入」入口 */
  onImport?: () => void;
}

export default function EmptyState({ onAdd, onImport }: Props) {
  const loadDemo = useStaylog((s) => s.loadDemo);
  return (
    <div className="card empty">
      <div className="art"><IconBed width={40} height={40} /></div>
      <h2 className="serif">开始记录你的第一晚</h2>
      <p>宿迹会把每一次入住变成足迹：自动累计常旅客定级进度、在地图上点亮城市、生成年度住宿总结。</p>
      <div className="row flex-wrap justify-center gap-2.5">
        {onAdd && (
          <GlassButton
            material="tinted"
            size="md"
            icon={<IconPlus width={15} height={15} />}
            iconPosition="start"
            className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
            onClick={onAdd}
          >
            新增住宿记录
          </GlassButton>
        )}
        {onImport && (
          <GlassButton
            size="md"
            icon={<IconClipboard width={15} height={15} />}
            iconPosition="start"
            onClick={onImport}
          >
            粘贴订单文本导入
          </GlassButton>
        )}
        <GlassButton
          size="md"
          icon={<IconSparkle width={15} height={15} />}
          iconPosition="start"
          onClick={loadDemo}
        >
          载入演示数据
        </GlassButton>
      </div>
    </div>
  );
}
