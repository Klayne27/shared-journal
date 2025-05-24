import { useRef } from "react";
import JournalEntryForm from "./JournalEntryForm";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useForm } from "./contexts/FormProvider";
import JournalFeed from "./JournalFeed";

function HomeJournal() {
  const {isFormOpen, onFormOpen} = useForm()

  const inputRef = useRef(null)

  const handleMagnifyingGlassClick = () => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold flex justify-center items-center mt-5">
        Our Journal
      </h1>
      <div className="px-20 py-5 grid grid-cols-3 gap-6">
        {isFormOpen ? (
          <JournalEntryForm />
        ) : (
          <div className="col-span-3 border items-center justify-between rounded-xl flex p-3">
            <div className="flex gap-3">
              <HiMagnifyingGlass
                style={{ transform: "rotate(90deg)" }}
                size={25}
                className="cursor-pointer"
                onClick={handleMagnifyingGlassClick}
              />
              <input
                ref={inputRef}
                placeholder="Search for entry title..."
                className="font-bold w-[1100px] focus:outline-none text-lg"
              />
            </div>
            <button
              className="border rounded-full px-3.5 py-1 flex items-center gap-2 text-lg font-bold cursor-pointer"
              onClick={onFormOpen}
            >
              <span>
                <IoChatbubbleSharp />
              </span>
              Add Entry
            </button>
          </div>
        )}
        <JournalFeed />
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span className="text-xs">March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md h-63">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md h-63">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>{" "}
        <div className="mt-4 border p-4 rounded-md">
          <p className="text-xl">
            Wayne <span>March 25, 2025</span>
          </p>
          <p className="font-bold text-2xl">TITLE</p>
          <div className="p-4 border rounded-md">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
            nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore
            eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt
            in culpa qui officia deserunt mollit anim id est laborum.
          </div>
          <div className="flex justify-between">
            <p>COMMENTS</p>
            <p>Likes</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default HomeJournal;
