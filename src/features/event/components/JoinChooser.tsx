import { useId, type ReactNode } from "react";
import { ArrowLeft, UserCheck, UserPlus, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

export type JoinMode = "new" | "existing";

type JoinChooserProps = {
  /** When set, a "You're joining <name>" line introduces the chooser. */
  eventName?: string;
  onBack?: () => void;
  mode: JoinMode;
  onModeChange: (mode: JoinMode) => void;
  disabled?: boolean;
  /** The form for the chosen mode. */
  children: ReactNode;
};

const OPTIONS: Array<{ mode: JoinMode; icon: LucideIcon; title: string; description: string }> = [
  { mode: "new", icon: UserPlus, title: "I'm new here", description: "Add your name" },
  {
    mode: "existing",
    icon: UserCheck,
    title: "I'm already in this event",
    description: "Use your PIN",
  },
];

export function JoinChooser({
  eventName,
  onBack,
  mode,
  onModeChange,
  disabled,
  children,
}: JoinChooserProps) {
  const groupName = useId();

  return (
    <div className="flex flex-col gap-5">
      {eventName && (
        <div className="flex items-start gap-2">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Use a different code"
              onClick={onBack}
              disabled={disabled}
              className="-ml-2 -mt-1"
            >
              <ArrowLeft className="size-4" aria-hidden />
            </Button>
          )}
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              You're joining
            </p>
            <p className="truncate font-display text-xl font-semibold tracking-tight">
              {eventName}
            </p>
          </div>
        </div>
      )}

      <div role="radiogroup" aria-label="How are you joining?" className="grid grid-cols-2 gap-2">
        {OPTIONS.map(({ mode: option, icon: Icon, title, description }) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer flex-col gap-1.5 rounded-xl border border-border bg-card p-3 text-left transition-[border-color,box-shadow] duration-150 hover:border-input has-[:checked]:border-primary has-[:checked]:shadow-[0_0_0_1px_var(--primary)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card has-[:disabled]:cursor-default has-[:disabled]:opacity-60"
          >
            <input
              type="radio"
              name={groupName}
              value={option}
              checked={mode === option}
              disabled={disabled}
              onChange={() => onModeChange(option)}
              className="sr-only"
            />
            <Icon className="size-[18px] text-muted-foreground" aria-hidden />
            <span className="text-sm font-medium leading-snug text-foreground">{title}</span>
            <span className="text-xs text-muted-foreground">{description}</span>
          </label>
        ))}
      </div>

      <div key={mode} className="animate-in fade-in duration-200">
        {children}
      </div>
    </div>
  );
}
