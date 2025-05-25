import { useDispatch, useSelector } from "react-redux";
import { signOutUser } from "./slices/authSlice";
import { useNavigate } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await dispatch(signOutUser());
    navigate("/login", { replace: true });
  };


  const { user } = useSelector((state) => state.auth);

  const signedInUser = user.email?.split("@")[0];

  return (
    <div>
      <div className="p-2 px-20 flex justify-between items-center border-b border-border-pink">
        <h1 className="cursor-pointer text-xl font-semibold">Shared Journal</h1>
        <h1 className="text-6xl font-extrabold flex items-center mb-1 ">
          Our Safe Space
        </h1>
        <div className="flex gap-4 items-center mr-2.5">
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
