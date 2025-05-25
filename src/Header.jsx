import { useDispatch, useSelector } from "react-redux";
import { signOutUser } from "./slices/authSlice";
import { useNavigate } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";

function Header({ mainContentRef }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await dispatch(signOutUser());
    navigate("/login", { replace: true });
  };

  const scrollToTop = () => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const { user } = useSelector((state) => state.auth);

  const signedInUser = user.email?.split("@")[0];

  return (
    <div>
      <div className="p-4 px-20 flex justify-between items-center border-b border-border-pink">
        {/* change this depending on which tab user is in */}
        <h1 onClick={scrollToTop} className="cursor-pointer text-xl font-semibold">
          Shared Journal
        </h1>
        <div className="flex gap-4 items-center">
          <p>Hi, {signedInUser.slice(0, 1).toUpperCase() + signedInUser.slice(1)}!</p>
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
