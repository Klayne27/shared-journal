import { NavLink } from "react-router-dom";
import ModeToggler from "./ModeToggler";
import Logo from "./Logo";
import Settings from "./Settings";
import Bookmarks from "./Bookmarks";

function Sidebar() {
  return (
    <div className="border-r border-border-pink flex flex-col row-span-full items-center justify-between py-10">
      <div>
        <NavLink to="/">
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
