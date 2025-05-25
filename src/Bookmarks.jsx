import { useRef, useState } from "react";
import JournalEntryCard from "./JournalEntryCard";
import JournalDetailPanel from "./JournalDetailPanel"; // Import JournalDetailPanel
import { useGetBookmarkedEntriesQuery } from "./api/journalApi";
import { useSelector } from "react-redux";
import { HiMagnifyingGlass } from "react-icons/hi2";

function Bookmarks() {
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef(null);
  const { user } = useSelector((state) => state.auth);
  const userId = user?.id;

  const [selectedEntry, setSelectedEntry] = useState(null);

  const {
    data: bookmarkedEntries,
    isLoading,
    isError,
    error,
  } = useGetBookmarkedEntriesQuery(userId, {
    skip: !userId,
  });

  // Function to handle clicking on a bookmark card
  const handleCardClick = (entry) => {
    setSelectedEntry(entry);
  };

  // Function to close the detail panel
  const closeDetailPanel = () => {
    setSelectedEntry(null);
  };

  const handleMagnifyingGlassClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const filteredBookmarks = bookmarkedEntries?.filter((entry) =>
    entry.title.toLowerCase().includes(searchQuery.toLowerCase())
  );


  const journalFeedGridClasses = selectedEntry
    ? "grid-cols-1" // When panel is open, show feed in single column
    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"; // Regular grid when panel is closed

  const mainLayoutClasses = selectedEntry
    ? "grid grid-cols-1 lg:grid-cols-2 gap-4" // Use grid for 2 columns when panel is open
    : "grid grid-cols-1"; // Single column layout when panel is closed (for full width feed)

  if (!userId) {
    return (
      <div className="bookmarks-dashboard p-4 flex justify-center items-center h-full">
        <p className="text-gray-600 text-lg">Please log in to view your bookmarks.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bookmarks-dashboard p-4 flex justify-center items-center h-full">
        <p>Loading your bookmarked entries...</p>
      </div>
    );
  }

  if (isError) {
    console.error("Error fetching bookmarked entries:", error);
    return (
      <div className="bookmarks-dashboard p-4 flex justify-center items-center h-full text-red-500">
        <p>Error loading your bookmarks. Please try again.</p>
      </div>
    );
  }

  if (bookmarkedEntries.length === 0) {
    return (
      <div className="bookmarks-dashboard p-4 flex justify-center items-center h-full">
        <p className="text-gray-600 text-lg">You haven't bookmarked any entries yet.</p>
      </div>
    );
  }

  return (
    <>
      {/* Apply dynamic padding and layout classes based on selectedEntry */}
      <div className={`${selectedEntry ? "px-5" : "px-20"} ${mainLayoutClasses} mt-15`}>
        <div
          className={
            selectedEntry
              ? "overflow-y-auto overflow-x-hidden max-h-[calc(100vh-160px)] pr-4"
              : ""
          }
        >
          <div className="col-span-full border border-border items-center justify-between rounded-xl flex p-[17px] px-5 bg-bg-tertiary mb-4">
            <div className="flex gap-3 items-center flex-grow">
              <HiMagnifyingGlass
                style={{ transform: "rotate(90deg)" }}
                size={25}
                className="cursor-pointer text-text-muted"
                onClick={handleMagnifyingGlassClick}
              />
              <input
                ref={inputRef}
                placeholder="Search for entry title..."
                className={`ml-1 font-bold focus:outline-none text-lg bg-transparent  placeholder-gray-400 flex-grow mr-5`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className={`grid gap-4 ${journalFeedGridClasses}`}>
            {filteredBookmarks.map((entry) => (
              <JournalEntryCard
                key={entry.id}
                entry={entry}
                onClick={() => handleCardClick(entry)} // Pass the click handler
                isSelected={selectedEntry?.id === entry.id} // Highlight selected card
              />
            ))}
          </div>
        </div>

        {/* Conditionally render JournalDetailPanel */}
        {selectedEntry && (
          <JournalDetailPanel
            entry={selectedEntry}
            onClose={closeDetailPanel}
            className="overflow-y-auto max-h-[calc(100vh-150px)]"
          />
        )}
      </div>
    </>
  );
}

export default Bookmarks;
