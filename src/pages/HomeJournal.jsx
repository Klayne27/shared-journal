import JournalDetailPanel from "../components/entryPanel/JournalDetailPanel";
import JournalEntryForm from "../components/journals/JournalEntryForm";
import JournalFeed from "../components/journals/JournalFeed";
import { useState } from "react";
import { useForm } from "../contexts/FormProvider";
import SearchBar from "../components/common/SearchBar";

function HomeJournal() {
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { isFormOpen, onFormOpen } = useForm();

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
      <div
        className={`${selectedEntry ? "px-5" : "px-20"} ${mainLayoutClasses} mt-15 pb-2`}
      >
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
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onFormOpen={onFormOpen}
            />
          )}
          <JournalFeed
            searchQuery={searchQuery}
            onCardClick={handleCardClick}
            selectedEntryId={selectedEntry?.id}
            gridClasses={journalFeedGridClasses}
          />
        </div>

        {selectedEntry && (
          <JournalDetailPanel entry={selectedEntry} onClose={closeDetailPanel} />
        )}
      </div>
    </>
  );
}

export default HomeJournal;
