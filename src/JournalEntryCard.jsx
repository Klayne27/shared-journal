function JournalEntryCard({entry}) {
    const createdAtDate = new Date(entry.created_at);

    const formattedDate = createdAtDate.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const authorDisplayName = entry.user_email
      ? entry.user_email.split("@")[0]
      : "Anonymous";

    return (
      <div className="mt-4 border p-4 rounded-md">
        <p className={`text-base  ${authorDisplayName === 'wayne' ? 'text-blue-500' : 'text-red-500' }`}>
          {authorDisplayName.slice(0, 1).toUpperCase() + authorDisplayName.slice(1)} <span className="text-xs text-gray-300">{formattedDate}</span>
        </p>
        <p className="font-bold text-2xl mb-2">{entry.title}</p>
        <div className="p-4 border rounded-md h-63 indie-flower text-xl">
          {entry.content}
        </div>
        <div className="flex justify-between">
          <p>COMMENTS</p>
          <p>Likes</p>
        </div>
      </div>
    );
}

export default JournalEntryCard
