import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-gray-800 px-6 py-4 text-center border-t border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
      <div className="text-sm text-gray-600 dark:text-gray-400">
        &copy; 2077 Hospital Assistant System | 
        <a href="#" className="ml-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          Privacy Policy
        </a> | 
        <a href="#" className="ml-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          Help
        </a>
      </div>
    </footer>
  );
};

export default Footer;
