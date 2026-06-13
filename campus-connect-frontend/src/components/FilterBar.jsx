import React from "react";

function FilterBar({ filter, setFilter }) {
  const buttonStyle = (value) =>
    `px-4 py-2 rounded-lg transition-all duration-200 ${
      filter === value
        ? "bg-blue-600 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
    }`;

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <button
        onClick={() => setFilter("all")}
        className={buttonStyle("all")}
      >
        All
      </button>

      <button
        onClick={() => setFilter("open")}
        className={buttonStyle("open")}
      >
        Open
      </button>

      <button
        onClick={() => setFilter("completed")}
        className={buttonStyle("completed")}
      >
        Completed
      </button>

      <button
        onClick={() => setFilter("myCreated")}
        className={buttonStyle("myCreated")}
      >
        My Created
      </button>

      <button
        onClick={() => setFilter("myAccepted")}
        className={buttonStyle("myAccepted")}
      >
        My Accepted
      </button>
    </div>
  );
}

export default FilterBar;