import Logo from "./Logo";
import ModeToggler from "./ModeToggler";
import Settings from "./Settings";

function Sidebar() {
  return (
    <div className="border-r row-span-2 flex flex-col items-center justify-between py-10">
      <div>
        <Logo />
        
        <Settings />
      </div>
      <div>
        <ModeToggler />
      </div>
    </div>
  );
}

export default Sidebar;
