import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";

interface Props {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "确认",
  onConfirm,
  onCancel,
}: Props) {
  return (
    <GlassDialog
      alert
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <GlassDialogContent>
        <GlassDialogTitle>{title}</GlassDialogTitle>
        {body && <GlassDialogDescription>{body}</GlassDialogDescription>}
        <GlassDialogFooter>
          <GlassDialogClose onClick={onCancel}>取消</GlassDialogClose>
          <GlassDialogClose variant="solid" onClick={onConfirm}>
            {confirmLabel}
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
