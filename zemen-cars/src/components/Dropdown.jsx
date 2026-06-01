import { useState } from 'react';
import React from 'react';

function Dropdown() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={toggleDropdown}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Options
      </button>

      {isOpen && (
        <div className="absolute mt-2 w-40 rounded-md bg-white shadow-lg ring-1 ring-black/5">
          <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
            Account
          </button>
          <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default Dropdown;
