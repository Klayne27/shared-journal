import { HiMagnifyingGlass } from "react-icons/hi2";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useRef } from "react";

function SearchBar({searchQuery, setSearchQuery, onFormOpen}) {
  const inputRef = useRef(null);
  const handleMagnifyingGlassClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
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
        className="border border-border-pink hover:shadow-md hover:scale-105 duration-150 active:scale-95 bg-accent-pink-primary rounded-full px-3.5 py-1 flex items-center gap-2 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover text-text-dark"
        onClick={onFormOpen}
      >
        <span>
          <IoChatbubbleSharp />
        </span>
        Add Entry
      </button>
    </div>
  );
}

export default SearchBar;
