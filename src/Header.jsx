import { useDispatch, useSelector } from "react-redux";
import { signOutUser } from "./slices/authSlice";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useSelector((state) => state.auth);

  const displayName = user
    ? user.profile?.username || user.email?.split("@")[0] || "User"
    : "Guest";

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
      case "/":
      default:
        return "Our Journal";
    }
  };

  return (
    <div className="border-b border-border-pink sticky top-0 z-50">
      <div className="relative p-5 px-20 flex justify-between items-center">
        <div>
          <h1
            className="cursor-pointer text-xl font-semibold"
            onClick={() => navigate("/")}
          >
            {getHeaderTitle()}
          </h1>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2">
          <h1 className="text-5xl font-extrabold mb-1 whitespace-nowrap">
            Our Safe Space
          </h1>
        </div>
        <div className="flex gap-4 items-center mr-2.5">
          {user ? (
            <>
              <p>Hi, {displayName.slice(0, 1).toUpperCase() + displayName.slice(1)}!</p>
              <button
                className="gap-2 border-border-color cursor-pointer hover:scale-105 active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full bg-[#a2d2ff] hover:text-[#86c5ff] flex items-center border"
                onClick={handleSignOut}
              >
                Sign out
                <span>
                  {" "}
                  <span className="flex items-center">
                    <FaSignOutAlt />
                  </span>
                </span>
              </button>
            </>
          ) : (
            <button
              className="gap-2 border-border-color cursor-pointer hover:scale-105 active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full bg-[#a2d2ff] hover:text-[#86c5ff] flex items-center border"
              onClick={() => navigate("/login")}
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Header;
