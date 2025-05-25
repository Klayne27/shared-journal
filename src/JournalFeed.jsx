import JournalEntryCard from "./JournalEntryCard";
import {
  useGetJournalEntriesQuery,
  useGetBookmarkedEntriesQuery,
} from "./api/journalApi"; // Import the new bookmark query
import { useSelector } from "react-redux"; // Import useSelector to get user ID

// Assuming JournalFeed receives searchQuery, onCardClick, selectedEntryId, gridClasses props
function JournalFeed({ searchQuery, onCardClick, selectedEntryId, gridClasses }) {
  const { user } = useSelector((state) => state.auth); // Get the current user from Redux state
  const userId = user?.id; // Extract the user's ID

  // 1. Fetch all journal entries
  const {
    data: journalEntries, // Rename 'data' to 'journalEntries' for clarity
    isLoading: entriesLoading,
    isError: entriesError,
    error: entriesFetchError,
  } = useGetJournalEntriesQuery();

  // 2. Fetch the current user's bookmarked entries
  //    'skip: !userId' ensures this query only runs if a user is logged in
  const {
    data: userBookmarkedEntries = [], // Rename 'data' to 'userBookmarkedEntries' and default to empty array
    isLoading: bookmarksLoading,
    isError: bookmarksError,
    error: bookmarksFetchError,
  } = useGetBookmarkedEntriesQuery(userId, {
    skip: !userId, // This is important: only run this query if userId exists
    selectFromResult: ({ data, ...rest }) => ({
      // Transform data into a Set of ENTRY IDs for faster lookup
      data: new Set(data?.map((entry) => entry.id)),
      ...rest,
    }),
  });

  // Handle loading states
  // We combine loading states for both queries, and only wait for bookmarks if a user is logged in.
  if (entriesLoading || (userId && bookmarksLoading)) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Loading journal entries and bookmarks...</p>
      </div>
    );
  }

  // Handle error states
  if (entriesError) {
    console.error("Error fetching journal entries:", entriesFetchError);
    return (
      <div className="flex justify-center items-center h-full text-red-500">
        <p>Error loading journal entries. Please try again.</p>
      </div>
    );
  }
  // Only show bookmark error if user is logged in and an error occurred
  if (userId && bookmarksError) {
    console.error("Error fetching bookmarks:", bookmarksFetchError);
    return (
      <div className="flex justify-center items-center h-full text-red-500">
        <p>Error loading bookmarks. Please try again.</p>
      </div>
    );
  }

  // Filter entries based on searchQuery (your existing logic)
  const filteredEntries = journalEntries?.filter((entry) =>
    entry.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 3. Augment filteredEntries with the 'isBookmarked' flag
  //    This creates a new array where each entry has the 'isBookmarked' property
  const entriesWithBookmarkStatus = filteredEntries.map((entry) => ({
    ...entry, // Spread all existing properties of the entry
    isBookmarked: userId ? userBookmarkedEntries.has(entry.id) : false, // Check if the entry ID is in the set of bookmarked IDs
  }));

  return (
    <div className={`grid gap-4 ${gridClasses}`}>
      {" "}
      {/* Apply gridClasses passed from HomeJournal */}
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
            onClick={() => onCardClick(entry)} // Pass onCardClick down
            isSelected={selectedEntryId === entry.id} // Pass isSelected for detail panel
          />
        ))
      )}
    </div>
  );
}

export default JournalFeed;
