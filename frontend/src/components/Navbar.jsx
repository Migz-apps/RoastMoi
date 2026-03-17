import { Link } from 'react-router-dom';
import { Home, Upload, Trophy, Layers } from 'lucide-react';

const Navbar = () => (
  <nav className="fixed bottom-0 left-0 w-full bg-black border-t border-gray-800 p-4 flex justify-around items-center z-50">
    <Link to="/"><Home className="text-gray-400 hover:text-red-500" /></Link>
    <Link to="/upload"><Upload className="text-gray-400 hover:text-red-500" /></Link>
    <Link to="/compare"><Layers className="text-gray-400 hover:text-red-500" /></Link>
    <Link to="/leaderboard"><Trophy className="text-gray-400 hover:text-red-500" /></Link>
  </nav>
);

export default Navbar;