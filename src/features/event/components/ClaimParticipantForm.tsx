import { useId, useState } from "react";
import type { EventParticipantResponse } from "@arompr/findatime-typescript-client";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ErrorText } from "@/components/ui/ErrorText";
import { Field } from "@/components/ui/Field";
import { PinInput } from "@/components/ui/PinInput";
import { isValidPin } from "@/lib/pin";

type ClaimParticipantFormProps = {
  /** Undefined while loading. */
  participants: EventParticipantResponse[] | undefined;
  listError?: string;
  claiming: boolean;
  error?: string;
  onSelectionChange?: () => void;
  onSubmit: (participantId: string, pin: string) => void;
};

function CardsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2 animate-pulse" aria-hidden>
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="h-[60px] rounded-xl bg-secondary" />
      ))}
    </div>
  );
}

export function ClaimParticipantForm({
  participants,
  listError,
  claiming,
  error,
  onSelectionChange,
  onSubmit,
}: ClaimParticipantFormProps) {
  const groupName = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pin, setPin] = useState("");

  if (listError) return <ErrorText message={listError} />;
  if (participants === undefined) return <CardsSkeleton />;

  if (!participants.some((participant) => participant.hasPin)) {
    return (
      <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
        No one here has set a PIN yet.
      </p>
    );
  }

  const selected = participants.find((participant) => participant.participantId === selectedId);
  const canSubmit = selected !== undefined && isValidPin(pin);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit(selected.participantId, pin);
      }}
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium text-foreground">Who are you?</legend>
        <div role="radiogroup" className="grid grid-cols-2 gap-2">
          {participants.map((participant) => (
            <label
              key={participant.participantId}
              className="flex min-h-[60px] cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card p-2.5 transition-[border-color,box-shadow] duration-150 hover:border-input has-[:checked]:border-primary has-[:checked]:shadow-[0_0_0_1px_var(--primary)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card has-[:disabled]:cursor-default has-[:disabled]:opacity-55 has-[:disabled]:hover:border-border"
            >
              <input
                type="radio"
                name={groupName}
                value={participant.participantId}
                checked={participant.participantId === selectedId}
                disabled={!participant.hasPin || claiming}
                onChange={() => {
                  setSelectedId(participant.participantId);
                  setPin("");
                  onSelectionChange?.();
                }}
                className="sr-only"
              />
              <Avatar name={participant.name} className="bg-secondary text-muted-foreground" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-foreground">
                  {participant.name}
                </span>
                {participant.isOrganizer && (
                  <span className="text-xs text-brand">Organizer</span>
                )}
                {!participant.hasPin && (
                  <span className="text-xs text-muted-foreground">No PIN set</span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {selected && (
        <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <Field label={`${selected.name}'s PIN`} hint="The PIN chosen when joining this event.">
            <PinInput value={pin} onValueChange={setPin} disabled={claiming} enterKeyHint="go" autoFocus />
          </Field>
          <ErrorText message={error} />
          <Button type="submit" loading={claiming} disabled={!canSubmit} className="w-full">
            Continue
          </Button>
        </div>
      )}
    </form>
  );
}
