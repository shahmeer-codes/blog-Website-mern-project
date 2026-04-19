import React from "react";

const Sidebar = () => {
  return (
    <div className=" fixed right-10 top-1/2 transform -translate-y-1/2 w-80 h-[500px] bg-gray-900 text-white p-5 rounded-3xl shadow-lg">
      
      <input type="search" placeholder="Search here..." className="h-10 w-70 p-2 text-black  bg-amber-50 rounded-2xl" />

      <ul className="space-y-4">
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Dashboard</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Profile</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Settings</li>
        <li className="hover:bg-gray-700 p-2 rounded cursor-pointer">Logout</li>
      </ul>

    </div>
  );
};

export default Sidebar;