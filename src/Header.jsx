import { useDispatch, useSelector } from "react-redux";
import { signOutUser } from "./slices/authSlice";
import { useNavigate } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Get the user object from Redux state
  const { user } = useSelector((state) => state.auth);

  const displayName = user
    ? user.profile?.username || user.email?.split("@")[0] || "User"
    : "Guest"; // Default if no user is logged in

  const handleSignOut = async () => {
    await dispatch(signOutUser());
    navigate("/login", { replace: true });
  };


  return (
    <div className="border-b border-border-pink sticky top-0 z-50">
      <div className="p-3 px-20 flex justify-between items-center">
        <h1 className="cursor-pointer text-xl font-semibold">Our Journal</h1>
        <h1 className="text-5xl font-extrabold flex items-center mb-1 ">
          Our Safe Space
        </h1>
        <div className="flex gap-4 items-center mr-2.5">
          <p>Hi, {displayName}!</p>
          <button
            className="gap-2 border-border-color cursor-pointer hover:scale-105 active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full bg-[#a2d2ff] hover:text-text-dark flex items-center border hover:bg-[#86c5ff]"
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
        </div>
      </div>
    </div>
  );
}

export default Header;
