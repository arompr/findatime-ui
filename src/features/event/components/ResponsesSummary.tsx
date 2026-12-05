import { useState } from "react";
import { CalendarCheck, Target, X } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { useIsTouch } from "@/hooks/useMediaQuery";
import type { FreeDay } from "@/lib/availability-density";
import { formatDayLabel, formatTimeRange } from "@/lib/time";

export type ParticipantStatus = {
  id: string;
  name: string;
  responded: boolean;
  isMe: boolean;
  /** Merged free times grouped by local day, earliest first. */
  days: FreeDay[];
};

export type BestTime = {
  startMs: number;
  endMs: number;
  count: number;
};

type ResponsesSummaryProps = {
  participants: ParticipantStatus[];
  bestTimes: BestTime[];
  total: number;
  /** Highest overlap anywhere on the calendar. */
  peakCount: number;
  highlightBest: boolean;
  /** Participant whose times the calendar is showing alone (hovered or pinned). */
  spotlightId: string | null;
  pinnedId: string | null;
  onSpotlightHover: (id: string | null) => void;
  onSpotlightPin: (id: string | null) => void;
  onHighlightBestChange: (value: boolean) => void;
  onBestTimeClick: (startMs: number) => void;
};

const LEVELS = [1, 2, 3, 4] as const;
const MAX_AVATARS = 6;
const MAX_TOOLTIP_DAYS = 5;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const letters =
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : name.slice(0, 2);
  return letters.toUpperCase();
}

type AvatarProps = {
  participant: ParticipantStatus;
  spotlit: boolean;
  pinned: boolean;
  isTouch: boolean;
  onHover: (id: string | null) => void;
  onPin: (id: string | null) => void;
};

function upcomingDays(days: FreeDay[]): FreeDay[] {
  const nowMs = Date.now();
  return days.filter((day) => day.ranges[day.ranges.length - 1].endMs > nowMs);
}

function AvatarTooltip({
  participant,
  pinned,
  isTouch,
}: Pick<AvatarProps, "participant" | "pinned" | "isTouch">) {
  const name = participant.isMe ? `${participant.name} (you)` : participant.name;
  if (!participant.responded) return <>{name} · hasn't responded yet</>;
  const upcoming = upcomingDays(participant.days);
  const more = upcoming.length - MAX_TOOLTIP_DAYS;
  return (
    <div className="flex flex-col gap-1">
      <span>{name}</span>
      {upcoming.length > 0 ? (
        <ul className="flex flex-col gap-0.5 font-normal">
          {upcoming.slice(0, MAX_TOOLTIP_DAYS).map((day) => (
            <li key={day.dayStartMs} className="flex gap-2">
              <span className="shrink-0 font-medium">{formatDayLabel(day.dayStartMs)}</span>
              <span className="tabular-nums opacity-80">
                {day.ranges.map((range) => formatTimeRange(range.startMs, range.endMs)).join(", ")}
              </span>
            </li>
          ))}
          {more > 0 && (
            <li className="opacity-70">
              +{more} more {more === 1 ? "day" : "days"}
            </li>
          )}
        </ul>
      ) : (
        <span className="font-normal opacity-80">No upcoming times</span>
      )}
      <span className="font-normal opacity-60">
        {pinned
          ? `${isTouch ? "Tap" : "Click"} to show everyone again`
          : `${isTouch ? "Tap" : "Click"} to keep on the calendar`}
      </span>
    </div>
  );
}

function Avatar({ participant, spotlit, pinned, isTouch, onHover, onPin }: AvatarProps) {
  const label = `${participant.isMe ? `${participant.name} (you)` : participant.name} · ${
    participant.responded ? "added their times" : "hasn't responded yet"
  }`;
  return (
    <Tooltip
      content={<AvatarTooltip participant={participant} pinned={pinned} isTouch={isTouch} />}
      touchTrigger="tap"
      className="relative -ml-1.5 first:ml-0 hover:z-10 focus-within:z-10"
    >
      <button
        type="button"
        aria-label={`${label}. Show only their times on the calendar`}
        aria-pressed={pinned}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onHover(participant.id);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") onHover(null);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) onHover(participant.id);
        }}
        onBlur={() => onHover(null)}
        onClick={() => onPin(pinned ? null : participant.id)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && pinned) onPin(null);
        }}
        className={`relative inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-card text-[11px] font-semibold transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          participant.responded
            ? "bg-brand/20 text-foreground"
            : "bg-secondary text-muted-foreground"
        } ${spotlit ? "z-10 -translate-y-0.5 ring-2 ring-primary" : ""}`}
      >
        {initials(participant.name)}
        {participant.responded && (
          <span
            aria-hidden
            className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-success"
          />
        )}
      </button>
    </Tooltip>
  );
}

function freeLabel(count: number, total: number): string {
  return count >= total ? "Everyone free" : `${count} of ${total} free`;
}

export function ResponsesSummary({
  participants,
  bestTimes,
  total,
  peakCount,
  highlightBest,
  spotlightId,
  pinnedId,
  onSpotlightHover,
  onSpotlightPin,
  onHighlightBestChange,
  onBestTimeClick,
}: ResponsesSummaryProps) {
  const isTouch = useIsTouch();
  const [expanded, setExpanded] = useState(false);
  const responded = participants.filter(
    (participant) => participant.responded,
  ).length;
  // Showing a sixth avatar costs the same room as the "+1" badge would.
  const collapsed = !expanded && participants.length > MAX_AVATARS + 1;
  const shown = collapsed ? participants.slice(0, MAX_AVATARS) : participants;
  const hidden = collapsed ? participants.slice(MAX_AVATARS) : [];
  const pinned = participants.find((participant) => participant.id === pinnedId);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className={`flex items-center gap-y-1.5 ${collapsed ? "" : "flex-wrap"}`}>
            {shown.map((participant) => (
              <Avatar
                key={participant.id}
                participant={participant}
                spotlit={participant.id === spotlightId}
                pinned={participant.id === pinnedId}
                isTouch={isTouch}
                onHover={onSpotlightHover}
                onPin={onSpotlightPin}
              />
            ))}
            {hidden.length > 0 && (
              <Tooltip
                content={`${hidden.map((participant) => participant.name).join(", ")} · ${
                  isTouch ? "tap" : "click"
                } to show all`}
              >
                <button
                  type="button"
                  aria-label={`Show ${hidden.length} more participants`}
                  onClick={() => setExpanded(true)}
                  className={`-ml-1.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-card bg-secondary text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    hidden.some((participant) => participant.id === spotlightId)
                      ? "ring-2 ring-primary"
                      : ""
                  }`}
                >
                  +{hidden.length}
                </button>
              </Tooltip>
            )}
            {expanded && participants.length > MAX_AVATARS + 1 && (
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="ml-1.5 inline-flex min-h-8 cursor-pointer items-center rounded-full px-2 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Show less
              </button>
            )}
          </div>
          {pinned ? (
            <button
              type="button"
              onClick={() => onSpotlightPin(null)}
              aria-label={`Stop showing only ${pinned.isMe ? "your" : `${pinned.name}'s`} times`}
              className="inline-flex min-h-8 max-w-56 cursor-pointer items-center gap-1.5 rounded-full border border-primary bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.97]"
            >
              <span className="truncate">
                {pinned.isMe ? "Your times" : `${pinned.name}'s times`}
              </span>
              <X className="size-3.5 shrink-0" aria-hidden />
            </button>
          ) : (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">
                {responded} of {participants.length}
              </span>{" "}
              responded
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {highlightBest ? (
            <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <span
                className="findatime-heat-4 size-3.5 rounded-[4px] border border-border"
                aria-hidden
              />
              {freeLabel(peakCount, total)}
            </span>
          ) : (
            <Tooltip
              content="Darker means more people are free; darkest means everyone"
              touchTrigger="tap"
            >
              <span
                tabIndex={0}
                className="inline-flex cursor-default items-center gap-2 rounded-md text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Fewer
                <span className="flex gap-0.5" aria-hidden>
                  {LEVELS.map((level) => (
                    <span
                      key={level}
                      className={`findatime-heat-${level} size-3.5 rounded-[4px] border border-border`}
                    />
                  ))}
                </span>
                Everyone
              </span>
            </Tooltip>
          )}
          {peakCount >= 2 && (
            <button
              type="button"
              aria-pressed={highlightBest}
              onClick={() => onHighlightBestChange(!highlightBest)}
              className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.97] ${
                highlightBest
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary/85"
                  : "border-border bg-card text-muted-foreground hover:border-input hover:text-foreground"
              }`}
            >
              <Target className="size-3.5" aria-hidden />
              Find a time
            </button>
          )}
        </div>
      </div>

      {bestTimes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 animate-in fade-in duration-300">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarCheck className="size-3.5 text-brand" aria-hidden />
            {bestTimes[0].count >= total
              ? "Everyone's free"
              : "Most people free"}
          </span>
          {bestTimes.map((best) => (
            <Tooltip
              key={best.startMs}
              content={`${freeLabel(best.count, total)} · show on calendar`}
            >
              <button
                type="button"
                onClick={() => onBestTimeClick(best.startMs)}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 text-xs font-medium transition-colors hover:bg-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
              >
                <span>{formatDayLabel(best.startMs)}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatTimeRange(best.startMs, best.endMs)}
                </span>
                {best.count < total && (
                  <span className="tabular-nums text-muted-foreground">
                    · {best.count}/{total}
                  </span>
                )}
              </button>
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  );
}
