import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import { Field } from "@/components/ui/Field";
import { ErrorText } from "@/components/ui/ErrorText";
import { isValidPin } from "@/lib/pin";
import { PinOptIn } from "./PinOptIn";

type JoinEventFormProps = {
  loading: boolean;
  error?: string;
  submitLabel?: string;
  /** `pin` is only set when the guest chose to protect their spot. */
  onSubmit: (name: string, pin?: string) => void;
};

export function JoinEventForm({
  loading,
  error,
  submitLabel = "Join event",
  onSubmit,
}: JoinEventFormProps) {
  const [name, setName] = useState("");
  const [withPin, setWithPin] = useState(false);
  const [pin, setPin] = useState("");

  const canSubmit = name.trim() !== "" && (!withPin || isValidPin(pin));

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit(name.trim(), withPin ? pin : undefined);
      }}
    >
      <Field label="Your name" hint="Shown to everyone in this event.">
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Alex"
          autoComplete="given-name"
          enterKeyHint="go"
          autoFocus
        />
      </Field>
      <PinOptIn
        enabled={withPin}
        onEnabledChange={setWithPin}
        pin={pin}
        onPinChange={setPin}
        disabled={loading}
      />
      <ErrorText message={error} />
      <Button type="submit" loading={loading} disabled={!canSubmit} className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
