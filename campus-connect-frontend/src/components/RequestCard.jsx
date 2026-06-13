import React from "react";

function RequestCard({
  req,
  user,
  actionLoading,
  primaryBtn,
  successBtn,
  dangerBtn,
  acceptRequest,
  completeRequest,
  confirmRequest,
  cancelRequest,
  deleteRequest,  
  onSelect
}) {
    return (
  <div
  onClick={() => onSelect(req)}
  className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6 mb-5 border border-gray-100 cursor-pointer"
>
    <div className="flex justify-between items-start mb-3">
      <h3 className="text-lg font-semibold text-gray-800">
        {req.title}
      </h3>

      <span className={`px-3 py-1 text-xs font-medium rounded-full
        ${req.status === "open" ? "bg-blue-100 text-blue-700" :
          req.status === "accepted" ? "bg-yellow-100 text-yellow-700" :
          req.status === "pending_confirmation" ? "bg-purple-100 text-purple-700" :
          req.status === "completed" ? "bg-green-100 text-green-700" :
          "bg-red-100 text-red-700"}
      `}>
        {req.status.replace("_", " ")}
      </span>
    </div>

    <p className="text-gray-600 text-sm mb-4">
      {req.description}
    </p>

    <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
      <span>📍 {req.location}</span>
      <span className="font-medium text-gray-800">₹{req.reward}</span>
    </div>

    <div className="flex gap-3">

  {/* Accept */}
  {req.status === "open" &&
    req.createdBy?._id !== user?.id && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          acceptRequest(req._id);
        }}
        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-sm transition transform hover:scale-105"
      >
        Accept
      </button>
  )}

  {/* Complete */}
  {req.status === "accepted" &&
    req.acceptedBy?._id === user?.id && (
      <button
        disabled={actionLoading === req._id}
        onClick={(e) => {
          e.stopPropagation();
          completeRequest(req._id);
        }}
        className={`px-4 py-2 rounded-lg text-white transition transform hover:scale-105 shadow-sm ${
          actionLoading === req._id
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-yellow-500 hover:bg-yellow-600"
        }`}
      >
        {actionLoading === req._id ? "Processing..." : "Complete"}
      </button>
  )}

  {/* Confirm */}
  {req.status === "pending_confirmation" &&
    req.createdBy?._id === user?.id && (
      <button
        disabled={actionLoading === req._id}
        onClick={(e) => {
          e.stopPropagation();
          confirmRequest(req._id);
        }}
        className={`px-4 py-2 rounded-lg text-white transition transform hover:scale-105 shadow-sm ${
          actionLoading === req._id
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {actionLoading === req._id ? "Processing..." : "Confirm"}
      </button>
  )}

  {/* Cancel */}
  {req.status === "open" &&
    req.createdBy?._id === user?.id && (
      <button
        disabled={actionLoading === req._id}
        onClick={(e) => {
          e.stopPropagation();
          cancelRequest(req._id);
        }}
        className={`px-4 py-2 rounded-lg text-white transition transform hover:scale-105 shadow-sm ${
          actionLoading === req._id
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-red-600 hover:bg-red-700"
        }`}
      >
        {actionLoading === req._id ? "Processing..." : "Cancel"}
      </button>
  )}

  {/* DELETE BUTTON - MOVE HERE */}
  {req.createdBy?._id === user?.id &&
    req.status !== "completed" && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (window.confirm("Are you sure you want to delete this request?")) {
            deleteRequest(req._id);
          }
        }}
        className="px-4 py-2 bg-red-800 hover:bg-red-900 text-white rounded-lg shadow-sm transition transform hover:scale-105"
      >
        Delete
      </button>
  )}

</div>
  </div>
);

}

export default RequestCard;