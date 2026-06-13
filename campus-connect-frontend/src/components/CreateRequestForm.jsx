import React, { useState } from "react";
import toast from "react-hot-toast";
import { createRequestAPI } from "../services/requestService";

function CreateRequestForm({ token, onSuccess, selectedRequest }) {
  const [title, setTitle] = useState(selectedRequest?.title || "");
const [description, setDescription] = useState(selectedRequest?.description || "");
const [reward, setReward] = useState(selectedRequest?.reward || "");
const [location, setLocation] = useState(selectedRequest?.location || "");
  const [loading, setLoading] = useState(false);

 const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (selectedRequest) {
      await fetch(
        `http://localhost:5000/api/request/${selectedRequest._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ title, description, reward, location })
        }
      );
    } else {
      await createRequestAPI(
        { title, description, reward, location },
        token
      );
    }

    onSuccess(); // refresh list

  } catch (error) {
    console.log("Error submitting form");
  }
};
return (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
    <h3 className="text-lg font-semibold text-gray-800 mb-4">
      Create New Request
    </h3>

    <div className="space-y-4">
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <input
        type="number"
        placeholder="Reward"
        value={reward}
        onChange={(e) => setReward(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <input
        type="text"
        placeholder="Location"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <button
        disabled={loading}
        onClick={handleSubmit}
        className="w-full bg-green-500 hover:bg-green-600 transition text-white py-2 rounded-md text-sm font-medium"
      >
        {loading ? "Creating..." : "Submit Request"}
      </button>
    </div>
  </div>
);
}

export default CreateRequestForm;