
import { useGetBookmarkedEntriesQuery } from "../api/journalApi";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import JournalDetailPanel from "../components/entryPanel/JournalDetailPanel";
import JournalEntryCard from "../components/journals/JournalEntryCard"

function Bookmarks() {
  const { user, sessionLoaded } = useSelector((state) => state.auth);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef(null);

  const userId = user?.id;

  const {
    data: bookmarkedEntries,
    isLoading,
    isError,
    error,
  } = useGetBookmarkedEntriesQuery(userId, {
    skip: !userId || !sessionLoaded,
  });

  const handleCardClick = (entry) => {
    setSelectedEntry(entry);
  };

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
    ? "grid-cols-1"
    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const mainLayoutClasses = selectedEntry
    ? "grid grid-cols-1 lg:grid-cols-2 gap-4"
    : "grid grid-cols-1";

    if (!sessionLoaded) {
      return (
        <div className="flex justify-center items-center h-screen-minus-header">
          <p className="text-gray-600 text-lg">Loading session...</p>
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
        <p className="text-text-muted text-lg">You haven't bookmarked any entries yet. (Only you can see your bookmarks!)</p>
      </div>
    );
  }

  return (
    <>
      <div className={`${selectedEntry ? "px-5" : "px-20"} ${mainLayoutClasses} mt-15`}>
        <div
          className={
            selectedEntry &&
            "overflow-y-auto overflow-x-hidden max-h-[calc(100vh-160px)] pr-4"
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
                onClick={() => handleCardClick(entry)}
                isSelected={selectedEntry?.id === entry.id}
              />
            ))}
          </div>
        </div>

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
