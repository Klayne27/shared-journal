import { useDispatch } from "react-redux";
import { journalApi } from "../../api/journalApi";
import { NavLink } from "react-router-dom";
import { BsFillJournalBookmarkFill } from "react-icons/bs";
import { FaBookOpen, FaCalendarAlt } from "react-icons/fa";
import { FaBookBookmark } from "react-icons/fa6";
import { IoMdSettings } from "react-icons/io";

function Sidebar() {
  const dispatch = useDispatch();

  const handleRefetch = () => {
    dispatch(
      journalApi.util.invalidateTags([
        "Entries",
        "Comments",
        "Reactions",
        "Profiles",
        "Bookmarks",
        "MeetupPlan",
      ])
    );
  };

  const baseButtonClasses = `
    flex items-center justify-center p-4 rounded-xl text-center
    text-lg
    border-2 border-border-pink
    transition duration-150 ease-in-out
    font-semibold text-text-dark
    whitespace-nowrap
    active:scale-95
  `;

  const activeLinkClasses = `
    bg-[#65b3fd] text-white border-[#86c5ff]
    shadow-md
  `;

  const hoverLinkClasses = `
    hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff] hover:scale-105 hover:shadow-xl
  `;

  return (
    <div className="border-r border-border-pink flex flex-col row-span-full items-center py-10">
      <NavLink to="/" onClick={handleRefetch}>
        <img
          src="/logo.png"
          className="w-40 h-40 mb-10 hover:scale-105 duration-300 transition active:scale-95"
        />
      </NavLink>

      <div className="h-full flex flex-col justify-between">
        <div className="flex flex-col gap-3 justify-between">
          <NavLink
            to="/"
            onClick={handleRefetch}
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p className="flex items-center gap-3 justify-start w-full">
              {" "}
              <span>
                <FaBookOpen size={25} />
              </span>
              Our Journal
            </p>
          </NavLink>

          <NavLink
            to="/bookmarks"
            onClick={handleRefetch}
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p className="flex items-center gap-3 justify-start w-full">
              <span>
                <FaBookBookmark size={25} />
              </span>
              Bookmarks
            </p>
          </NavLink>

          <NavLink
            to="/meetup-planner"
            onClick={handleRefetch}
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p className="flex items-center gap-3 justify-start w-full">
              <span>
                <FaCalendarAlt size={25} />
              </span>
              Date Plans
            </p>
          </NavLink>
        </div>

        <div>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p className="flex items-center gap-3 justify-start w-full">
              <span>
                <IoMdSettings size={28} />
              </span>
              Settings
            </p>
          </NavLink>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
