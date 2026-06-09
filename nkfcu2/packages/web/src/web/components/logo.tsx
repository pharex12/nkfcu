import { cn } from "@/lib/utils";

export function Logo({
  size = 36,
  showText = true,
  className,
  textClassName,
}: {
  size?: number;
  showText?: boolean;
  className?: string;
  textClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src="/logo-mark-transparent.png"
        alt="NKFCU"
        width={size}
        height={size}
        className="object-contain"
        style={{ width: size, height: size }}
      />
      {showText && (
        <div className={cn("leading-tight", textClassName)}>
          <div className="font-display font-extrabold tracking-tight text-[15px]">NKFCU</div>
          <div className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground -mt-0.5">
            Federal Credit Union
          </div>
        </div>
      )}
    </div>
  );
}
