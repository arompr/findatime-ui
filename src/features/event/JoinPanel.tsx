import { useState } from "react";
import { messageFor } from "@/lib/errors";
import { useClaimParticipant, useEventParticipants, useJoinEvent } from "./queries";
import { ClaimParticipantForm } from "./components/ClaimParticipantForm";
import { JoinChooser, type JoinMode } from "./components/JoinChooser";
import { JoinEventForm } from "./components/JoinEventForm";

type JoinPanelProps = {
  publicId: string;
  /** When set, the panel introduces the event by name (home page code flow). */
  eventName?: string;
  onBack?: () => void;
  /** Called once the guest is in the event, as a new or an existing participant. */
  onJoined?: () => void;
};

/** "I'm new here" (join) or "I'm already in this event" (claim with a PIN). */
export function JoinPanel({ publicId, eventName, onBack, onJoined }: JoinPanelProps) {
  const [mode, setMode] = useState<JoinMode>("new");
  const joinMutation = useJoinEvent();
  const claimMutation = useClaimParticipant();
  const participantsQuery = useEventParticipants(publicId, mode === "existing");

  const busy = joinMutation.isPending || claimMutation.isPending;

  return (
    <JoinChooser
      eventName={eventName}
      onBack={onBack}
      mode={mode}
      disabled={busy}
      onModeChange={(next) => {
        joinMutation.reset();
        claimMutation.reset();
        setMode(next);
      }}
    >
      {mode === "new" ? (
        <JoinEventForm
          loading={joinMutation.isPending}
          error={
            joinMutation.isError
              ? messageFor(joinMutation.error, "Could not join the event.")
              : undefined
          }
          onSubmit={(name, pin) =>
            joinMutation.mutate({ publicId, name, pin }, { onSuccess: () => onJoined?.() })
          }
        />
      ) : (
        <ClaimParticipantForm
          participants={participantsQuery.data}
          listError={
            participantsQuery.isError
              ? messageFor(participantsQuery.error, "Could not load who's in this event.")
              : undefined
          }
          claiming={claimMutation.isPending}
          error={
            claimMutation.isError
              ? messageFor(claimMutation.error, "Could not open your spot.")
              : undefined
          }
          onSelectionChange={() => claimMutation.reset()}
          onSubmit={(participantId, pin) =>
            claimMutation.mutate(
              { publicId, participantId, pin },
              { onSuccess: () => onJoined?.() },
            )
          }
        />
      )}
    </JoinChooser>
  );
}
