import { useId } from "react";
import { Field } from "@/components/ui/Field";
import { PinInput } from "@/components/ui/PinInput";

type PinOptInProps = {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  pin: string;
  onPinChange: (pin: string) => void;
  disabled?: boolean;
};

export function PinOptIn({ enabled, onEnabledChange, pin, onPinChange, disabled }: PinOptInProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor={id}
        className="flex min-h-10 cursor-pointer select-none items-center gap-3 text-sm text-foreground"
      >
        <input
          id={id}
          type="checkbox"
          checked={enabled}
          disabled={disabled}
          onChange={(e) => onEnabledChange(e.target.checked)}
          className="size-[18px] shrink-0 cursor-pointer rounded accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        Protect my spot with a PIN
      </label>
      {enabled && (
        <div className="animate-in fade-in slide-in-from-top-1 duration-200">
          <Field label="PIN" hint="4 digits. Use it to get back in from another device.">
            <PinInput value={pin} onValueChange={onPinChange} disabled={disabled} autoFocus />
          </Field>
        </div>
      )}
    </div>
  );
}
