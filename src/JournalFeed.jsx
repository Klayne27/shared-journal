import JournalEntryCard from "./JournalEntryCard";
import { useSelector } from "react-redux";
import {
  useGetJournalEntriesQuery,
  useGetBookmarkedEntriesQuery,
} from "./api/journalApi";

function JournalFeed({ searchQuery, onCardClick, selectedEntryId, gridClasses }) {
  const { user } = useSelector((state) => state.auth);
  const userId = user?.id;

  const {
    data: journalEntries,
    isLoading: entriesLoading,
    isError: entriesError,
    error: entriesFetchError,
  } = useGetJournalEntriesQuery();

  const {
    data: userBookmarkedEntries = [],
    isLoading: bookmarksLoading,
    isError: bookmarksError,
    error: bookmarksFetchError,
  } = useGetBookmarkedEntriesQuery(userId, {
    skip: !userId,
    selectFromResult: ({ data, ...rest }) => ({
      // Transform data into a Set of ENTRY IDs for faster lookup
      data: new Set(data?.map((entry) => entry.id)),
      ...rest,
    }),
  });

  if (entriesLoading || (userId && bookmarksLoading)) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Loading journal entries and bookmarks...</p>
      </div>
    );
  }

  if (entriesError) {
    console.error("Error fetching journal entries:", entriesFetchError);
    return (
      <div className="flex justify-center items-center h-full text-red-500">
        <p>Error loading journal entries. Please try again.</p>
      </div>
    );
  }

  if (userId && bookmarksError) {
    console.error("Error fetching bookmarks:", bookmarksFetchError);
    return (
      <div className="flex justify-center items-center h-full text-red-500">
        <p>Error loading bookmarks. Please try again.</p>
      </div>
    );
  }

  const filteredEntries = journalEntries?.filter((entry) =>
    entry.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const entriesWithBookmarkStatus = filteredEntries.map((entry) => ({
    ...entry,
    isBookmarked: userId ? userBookmarkedEntries.has(entry.id) : false,
  }));

  return (
    <div className={`grid gap-4 ${gridClasses}`}>
      {entriesWithBookmarkStatus.length === 0 ? (
        <p className="col-span-full text-center text-gray-500">
          {searchQuery
            ? "No entries match your search."
            : "No journal entries to display yet."}
        </p>
      ) : (
        entriesWithBookmarkStatus.map((entry) => (
          <JournalEntryCard
            key={entry.id}
            entry={entry}
            onClick={() => onCardClick(entry)}
            isSelected={selectedEntryId === entry.id}
          />
        ))
      )}
    </div>
  );
}

export default JournalFeed;
