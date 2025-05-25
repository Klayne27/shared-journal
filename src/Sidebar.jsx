import { NavLink } from "react-router-dom";
import ModeToggler from "./ModeToggler";
import Logo from "./Logo";
import { useDispatch } from "react-redux";
import { journalApi } from "./api/journalApi";

function Sidebar() {
  const dispatch = useDispatch();

  const handleLogoClick = () => {
    dispatch(journalApi.util.invalidateTags(["Entries", "Comments", "Reactions"]));
  };

  const baseButtonClasses = `
    flex items-center justify-center p-4 rounded-md text-center
    border border-border-pink
    transition duration-150 ease-in-out
    font-semibold text-text-dark
    whitespace-nowrap
    active:scale-95
  `;

  const activeLinkClasses = `
    bg-[#86c5ff] text-white border-[#86c5ff]
    shadow-md
  `;

  const hoverLinkClasses = `
    hover:bg-[#a2d2ff] hover:text-white hover:border-[#a2d2ff] hover:scale-105 hover:shadow-md
  `;

  return (
    <div className="border-r border-border-pink flex flex-col row-span-full items-center justify-between py-10">
      <div>
        <NavLink to="/" onClick={handleLogoClick}>
          <Logo />
        </NavLink>

        <div className="flex flex-col gap-2">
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
      <div>
        <ModeToggler />
      </div>
    </div>
  );
}

export default Sidebar;
