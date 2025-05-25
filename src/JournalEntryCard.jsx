function JournalEntryCard({ entry, onClick, isSelected }) {
  const createdAtDate = new Date(entry.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const authorDisplayName = entry.user_email.split("@")[0];

  return (
    <div
      className={`
        mt-4 p-4 rounded-xl relative cursor-pointer
        transition-all duration-200 ease-in-out
        hover:-translate-y-1 border hover:shadow-xl
        hover:bg-accent-blue-hover
         border-border 
        ${isSelected ? " bg-accent-blue-hover" : "bg-bg-tertiary"}
      `}
      onClick={onClick}
    >
      <p
        className={`text-base ${
          authorDisplayName === "wayne" ? "text-blue-500" : "text-red-500"
        }`}
      >
        {authorDisplayName.slice(0, 1).toUpperCase() + authorDisplayName.slice(1)}{" "}
        <span className="text-xs text-text-muted">{formattedDate}</span>
      </p>
      <p className="font-bold text-2xl mb-2">{entry.title}</p>
      <div
        className={`
          relative p-4 border border-border rounded-md break-words
          indie-flower text-xl h-64 overflow-hidden
          bg-bg-inner-card
        `}
      >
        {entry.content}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-bg-inner-card to-transparent pointer-events-none"></div>
      </div>

      <div className="flex justify-between mt-4">
        <p>COMMENTS</p>
        <p>Likes</p>
      </div>
    </div>
  );
}

export default JournalEntryCard;
