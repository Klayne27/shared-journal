import { NavLink } from "react-router-dom";
import ModeToggler from "./ModeToggler";
import Logo from "./Logo";
import Settings from "./Settings";
import Bookmarks from "./Bookmarks";
import { useDispatch } from "react-redux";
import { journalApi } from "./api/journalApi";

function Sidebar() {
  const dispatch = useDispatch();

  const handleLogoClick = () => {
    console.log("Logo clicked! Invalidating all relevant data tags.");
    dispatch(
      journalApi.util.invalidateTags([
        "Entries",
        "Comments",
        "Reactions",
      ])
    );
  };

  return (
    <div className="border-r border-border-pink flex flex-col row-span-full items-center justify-between py-10">
      <div>
        <NavLink to="/" onClick={handleLogoClick}>
          <Logo />
        </NavLink>

        <div className="flex flex-col gap-4">
          <NavLink to="/bookmarks">
            <Bookmarks />
          </NavLink>

          <NavLink to="/settings">
            <Settings />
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
