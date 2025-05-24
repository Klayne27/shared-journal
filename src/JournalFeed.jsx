import { useGetJournalEntriesQuery } from "./api/journalApi";
import JournalEntryCard from "./JournalEntryCard";

function JournalFeed({ searchQuery, onCardClick, selectedEntryId, gridClasses }) {
  const {
    data: entries,
    error,
    isLoading,
    isFetching,
  } = useGetJournalEntriesQuery(searchQuery);

  if (isLoading || isFetching)
    return (
      <p className="col-span-full text-center text-gray-500">
        Loading journal entries...
      </p>
    );
  if (error)
    return (
      <p className="col-span-full text-center text-red-500">
        Error loading entries: {error.message || JSON.stringify(error)}
      </p>
    );
  if (!entries || entries.length === 0)
    return (
      <p className="col-span-full text-center text-gray-500">
        No journal entries yet. Be the first to write!
      </p>
    );

  return (
    <div className={`mt-4 grid gap-4 ${gridClasses}`}>
      {entries.map((entry) => (
        <JournalEntryCard
          entry={entry}
          key={entry.id}
          onClick={() => onCardClick(entry)}
          isSelected={entry.id === selectedEntryId}
        />
      ))}
    </div>
  );
}

export default JournalFeed;
