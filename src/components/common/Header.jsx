import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";
import { signOutUser } from "../../slices/authSlice";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useSelector((state) => state.auth);

  const handleSignOut = async () => {
    await dispatch(signOutUser());
    navigate("/login", { replace: true });
  };


  const getHeaderTitle = () => {
    switch (location.pathname) {
      case "/bookmarks":
        return "Bookmarks";
      case "/settings":
        return "Settings";
      case "/date-plans":
      return "Date Plans"
      case "/":
      default:
        return "Our Journal";
    }
  };

  return (
    <div className="border-b border-border-pink sticky top-0 z-50">
      <div className="relative p-2 px-20 flex justify-between items-center">
        <div>
          <h1
            className="cursor-pointer text-xl font-semibold"
            onClick={() => navigate("/")}
          >
            {getHeaderTitle()}
          </h1>
        </div>
        <div>
          <h1 className="text-5xl font-extrabold mb-1 whitespace-nowrap">
            Our Safe Space
          </h1>
        </div>
        <div className="flex gap-4 items-center mr-2.5">
          <span className="font-semibold">Hi, {user?.profile?.username || user?.email}!</span>
          <div className="flex items-center gap-2">
            {user?.profile?.avatar_url ? (
              <img
                src={user?.profile.avatar_url}
                alt="User Avatar"
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-bold">
                {user?.profile?.username ? user?.profile.username[0].toUpperCase() : "?"}
              </div>
            )}
          </div>
          <button
            className="gap-2 border-border-color cursor-pointer hover:scale-105 active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full bg-[#a2d2ff] hover:bg-[#86c5ff] flex items-center border border-border hover:shadow-md font-bold"
            onClick={handleSignOut}
          >
            Sign out
            <span>
              <span className="flex items-center">
                <FaSignOutAlt />
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Header;
