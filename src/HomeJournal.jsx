import { useRef, useState } from "react";
import JournalEntryForm from "./JournalEntryForm";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useForm } from "./contexts/FormProvider";
import JournalFeed from "./JournalFeed";
import JournalDetailPanel from "./JournalDetailPanel";

function HomeJournal() {
  const { isFormOpen, onFormOpen } = useForm();
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef(null);

  const [selectedEntry, setSelectedEntry] = useState(null);

  const handleMagnifyingGlassClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleCardClick = (entry) => {
    setSelectedEntry(entry);
  };

  const closeDetailPanel = () => {
    setSelectedEntry(null);
  };

  const journalFeedGridClasses = selectedEntry
    ? "grid-cols-1"
    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const mainLayoutClasses = selectedEntry
    ? "grid grid-cols-1 lg:grid-cols-2 gap-4"
    : "grid grid-cols-1";

  return (
    <>
      <h1 className="text-6xl font-extrabold flex justify-center items-center py-3 mb-1  shadow-xl ">
        Our Safe Space
      </h1>
      <div className={`${selectedEntry ? "px-5" : "px-20"} ${mainLayoutClasses}`}>
        <div
          className={
            selectedEntry
              ? "overflow-y-auto overflow-x-hidden max-h-[calc(100vh-160px)] pr-4"
              : ""
          }
        >
          {isFormOpen ? (
              <JournalEntryForm />
          ) : (
            <div className="col-span-full border border-border items-center justify-between rounded-xl flex p-3 px-5 bg-bg-tertiary mb-4">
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
              <button
                className="border border-gray-600 hover:scale-105 duration-150 active:scale-95 bg-accent-pink-primary rounded-full px-3.5 py-1 flex items-center gap-2 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover text-text-dark"
                onClick={onFormOpen}
              >
                <span>
                  <IoChatbubbleSharp />
                </span>
                Add Entry
              </button>
            </div>
          )}
          <JournalFeed
            searchQuery={searchQuery}
            onCardClick={handleCardClick}
            selectedEntryId={selectedEntry?.id}
            gridClasses={journalFeedGridClasses}
          />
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

export default HomeJournal;
