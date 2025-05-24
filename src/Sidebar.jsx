import { NavLink } from "react-router-dom";
import ModeToggler from "./ModeToggler";

function Sidebar() {
  return (
    <div className="border-r flex flex-col row-span-full items-center justify-between py-10">
      <div>
        <NavLink to="/">
          <div>Logo</div>
        </NavLink>

        <NavLink to="/settings">
          <div>Settings</div>
        </NavLink>
      </div>
      <div>
        <ModeToggler />
      </div>
    </div>
  );
}

export default Sidebar;
