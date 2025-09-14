import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Users, FileText, BarChart3 } from 'lucide-react';
import Logo from './Logo';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-3">
            <Logo size={32} />
            <span className="text-lg font-bold text-gray-900">invo</span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-gray-900 transition-colors duration-200">
              <Home className="h-5 w-5 inline mr-2" />
              Home
            </Link>
            <Link to="/customers" className="text-gray-600 hover:text-gray-900 transition-colors duration-200">
              <Users className="h-5 w-5 inline mr-2 text-blue-400" />
              Customers
            </Link>
            <Link to="/invoices" className="text-gray-600 hover:text-gray-900 transition-colors duration-200">
              <FileText className="h-5 w-5 inline mr-2 text-yellow-400" />
              Invoices
            </Link>
            <Link to="/reports" className="text-gray-600 hover:text-gray-900 transition-colors duration-200">
              <BarChart3 className="h-5 w-5 inline mr-2 text-lime-400" />
              Analytics
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
