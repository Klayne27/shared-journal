import { formatDistanceToNow, parseISO } from "date-fns";

function TimeAgo({ timestamp }) {
  if (!timestamp) return null;

  const date = typeof timestamp === "string" ? parseISO(timestamp) : new Date(timestamp);

  const timeAgo = formatDistanceToNow(date, { addSuffix: true });

  const absoluteTime = date.toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });

  return <span title={absoluteTime}>{timeAgo}</span>;
}

export default TimeAgo;
