import { useGetJournalEntriesQuery } from "./api/journalApi";
import JournalEntryCard from "./JournalEntryCard";

function JournalFeed() {
  const {
    data: entries,
    error,
    isLoading,
    isFetching,
  } = useGetJournalEntriesQuery(undefined);

  if (isLoading || isFetching)
    return <p className="text-center text-gray-500">Loading journal entries...</p>;
  if (error)
    return (
      <p className="text-center text-red-500">
        Error loading entries: {error.message || JSON.stringify(error)}
      </p>
    );
  if (!entries || entries.length === 0)
    return (
      <p className="text-center text-gray-500">
        No journal entries yet. Be the first to write!
      </p>
    );

  return (
    <>
      {entries.map((entry) => (
        <JournalEntryCard entry={entry} key={entry.id} />
      ))}
    </>
  );
}

export default JournalFeed;
