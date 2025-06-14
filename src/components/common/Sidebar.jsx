import { useDispatch } from "react-redux";
import { journalApi } from "../../api/journalApi";
import { NavLink } from "react-router-dom";
import { FaBookOpen, FaCalculator, FaCalendarAlt } from "react-icons/fa";
import { FaBookBookmark, FaNoteSticky } from "react-icons/fa6";
import { IoMdSettings } from "react-icons/io";
import { SiGoogleforms } from "react-icons/si";
import { LuListTodo } from "react-icons/lu";
import { IoChatbubbles } from "react-icons/io5";
import { TiSocialTwitter } from "react-icons/ti";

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
            to="/date-plans"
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
          <div className="px-6 mt-auto pb-4 border-deep-purple-700 pt-4">
            <h3 className="text-sm font-semibold text-text-muted 0 mb-2 uppercase text-center">
              Other Projects
            </h3>
            <div className="grid grid-cols-3 justify-center items-center gap-3">
              <a
                href="https://waynemsform.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-dark transition duration-200 p-2 rounded-xl hover:bg-deep-purple-800 hover:scale-120 active:scale-90 hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff]"
                title="Project One"
              >
                <SiGoogleforms size={24} />
              </a>
              <a
                href="https://calculator-test-wayne.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-dark  transition duration-200 p-2 rounded-xl hover:bg-deep-purple-800 hover:scale-120 active:scale-90 hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff]"
                title="Project Two"
              >
                <FaCalculator size={24} />
              </a>
              <a
                href="https://klayne-todo-app-react.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-dark  transition duration-200 p-2 rounded-xl hover:bg-deep-purple-800 hover:scale-120 active:scale-90 hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff]"
                title="Project Three"
              >
                <LuListTodo size={24} />
              </a>
              <a
                href="https://twitter-clone-ts5f.onrender.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-dark flex transition duration-200 p-2 rounded-xl hover:bg-deep-purple-800 hover:scale-120 active:scale-90 hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff]"
                title="Project Two"
              >
                <TiSocialTwitter size={24} />
              </a>
              <a
                href="https://our-chatapp.onrender.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-dark  transition duration-200 p-2 rounded-xl hover:bg-deep-purple-800 hover:scale-120 active:scale-90 hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff]"
                title="Project Three"
              >
                <IoChatbubbles size={24} />
              </a>
              <a
                href="https://mern-todo-2-4tdt.onrender.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-dark  transition duration-200 p-2 rounded-xl hover:bg-deep-purple-800 hover:scale-120 active:scale-90 hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff]"
                title="Project Three"
              >
                <FaNoteSticky size={24} />
              </a>
            </div>
          </div>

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
