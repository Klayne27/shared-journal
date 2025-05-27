import { useDispatch } from "react-redux";
import { journalApi } from "../../api/journalApi";
import { NavLink } from "react-router-dom";

function Sidebar() {
  const dispatch = useDispatch();

  const handleLogoClick = () => {
    dispatch(journalApi.util.invalidateTags(["Entries", "Comments", "Reactions"]));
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
    bg-[#a2d2ff] text-white border-[#86c5ff]
    shadow-md
  `;

  const hoverLinkClasses = `
    hover:bg-[#86c5ff] hover:text-white hover:border-[#86c5ff] hover:scale-105 hover:shadow-xl
  `;

  return (
    <div className="border-r border-border-pink flex flex-col row-span-full items-center justify-between py-10">
      <div>
        <NavLink to="/" onClick={handleLogoClick}>
          <img
            src="/logo.png"
            className="w-40 h-40 mb-10 hover:scale-105 duration-300 transition active:scale-95"
          />
        </NavLink>

        <div className="flex flex-col gap-3">
          <NavLink
            to="/"
            onClick={handleLogoClick}
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p>Our Journal</p>
          </NavLink>

          <NavLink
            to="/bookmarks"
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p>Bookmarks</p>
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `${baseButtonClasses} ${hoverLinkClasses} ${
                isActive ? activeLinkClasses : "bg-transparent"
              }`
            }
          >
            <p>Settings</p>
          </NavLink>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
