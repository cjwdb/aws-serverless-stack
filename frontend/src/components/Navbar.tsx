import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.logout();
    navigate('/');
  };

  return (
    <header className="bg-white shadow-md">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-primary-600 hover:text-primary-700">
            ProjectTemplate
          </Link>

          <div className="hidden md:flex space-x-6">
            <Link to="/" className="text-gray-700 hover:text-primary-600 transition">
              Home
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-primary-600 transition">
              About
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-primary-600 transition">
              Contact
            </Link>
            {auth.isAuthenticated && (
              <Link to="/articles" className="text-gray-700 hover:text-primary-600 transition">
                Articles
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {!auth.isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                {!auth.user?.isPremium && (
                  <Link
                    to="/premium"
                    className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
                  >
                    Go Premium
                  </Link>
                )}
                <span className="text-gray-700">
                  Hi, {auth.user?.firstName}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden mt-4 flex flex-col space-y-2">
          <Link to="/" className="text-gray-700 hover:text-primary-600 transition">
            Home
          </Link>
          <Link to="/about" className="text-gray-700 hover:text-primary-600 transition">
            About
          </Link>
          <Link to="/contact" className="text-gray-700 hover:text-primary-600 transition">
            Contact
          </Link>
          {auth.isAuthenticated && (
            <Link to="/articles" className="text-gray-700 hover:text-primary-600 transition">
              Articles
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
