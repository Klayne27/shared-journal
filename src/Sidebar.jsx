import { NavLink } from "react-router-dom";
import ModeToggler from "./ModeToggler";
import Logo from "./Logo";

function Sidebar() {
  return (
    <div className="border-r flex flex-col row-span-full items-center justify-between pb-15">
      <div>
        <NavLink to="/">
          <Logo />
        </NavLink>

        <NavLink to="/settings">
          <div className="flex items-center justify-center mt-1 border p-4">Settings</div>
        </NavLink>
      </div>
      <div>
        <ModeToggler />
      </div>
    </div>
  );
}

export default Sidebar;
