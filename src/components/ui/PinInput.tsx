import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { PIN_LENGTH } from "@/lib/pin";

type PinInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "maxLength" | "type"
> & {
  value: string;
  onValueChange: (value: string) => void;
  invalid?: boolean;
};

/**
 * One box per digit. A single transparent input sits over the boxes, so typing,
 * paste, backspace, the phone number pad and the Field label all behave like a
 * normal input; the boxes only draw its value.
 */
export const PinInput = forwardRef<HTMLInputElement, PinInputProps>(function PinInput(
  { value, onValueChange, invalid = false, disabled, className = "", onFocus, onBlur, onSelect, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, PIN_LENGTH - 1);

  return (
    <div className={`relative w-fit ${className}`}>
      <div className="flex gap-2.5" aria-hidden>
        {Array.from({ length: PIN_LENGTH }, (_, i) => {
          const digit = value[i];
          const active = focused && i === activeIndex;
          return (
            <div
              key={i}
              className={[
                "flex size-12 items-center justify-center rounded-lg border bg-card font-mono text-xl text-foreground",
                "shadow-[inset_0_1px_1px_rgb(var(--shadow-color)/0.04)] transition-[border-color,box-shadow] duration-150",
                invalid
                  ? "border-destructive"
                  : active
                    ? "border-brand ring-4 ring-brand/15"
                    : "border-input",
                active && invalid ? "ring-4 ring-destructive/15" : "",
                disabled ? "opacity-60" : "",
              ].join(" ")}
            >
              {digit ?? (active && <span className="h-5 w-px animate-pulse bg-foreground" />)}
            </div>
          );
        })}
      </div>
      <input
        ref={ref}
        value={value}
        onChange={(e) => onValueChange(e.target.value.replace(/[^0-9]/g, "").slice(0, PIN_LENGTH))}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        // Keep a bare caret at the end so typing fills the next box; leave real
        // selections alone so select-all then type or paste replaces the PIN.
        onSelect={(e) => {
          const input = e.currentTarget;
          const end = input.value.length;
          if (input.selectionStart === input.selectionEnd && input.selectionStart !== end) {
            input.setSelectionRange(end, end);
          }
          onSelect?.(e);
        }}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={PIN_LENGTH}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className="absolute inset-0 size-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-default"
        {...props}
      />
    </div>
  );
});
