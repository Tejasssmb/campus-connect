import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  acceptRequestAPI,
  completeRequestAPI,
  confirmRequestAPI,
  createRequestAPI,
  cancelRequestAPI,
  getSingleRequestAPI
} from "./services/requestService";
import RequestCard from "./components/RequestCard";
import CreateRequestForm from "./components/CreateRequestForm";
import FilterBar from "./components/FilterBar";
import EarningsCard from "./components/EarningsCard";
import useRequests from "./hooks/useRequests";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import { useLocation } from "react-router-dom";
import { deleteRequestAPI } from "./services/requestService";
function Dashboard() {
 const { token, user, logout } = useAuth();
 const {
  requests,
  loading,
  filter,
  setFilter,
  fetchRequests,
  page,
  setPage,
  pages
} = useRequests(token);
const [selectedRequest, setSelectedRequest] = useState(null);
const [editingRequest, setEditingRequest] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
   const [profile, setProfile] = useState(null);
const location = useLocation();
  

  useEffect(() => {
    fetchRequests();
    fetchProfile();
  }, [filter]);

  useEffect(() => {
  const handleOpenRequest = (event) => {
    const requestId = event.detail;

    const found = requests.find(r => r._id === requestId);
    if (found) {
      setSelectedRequest(found);
    }
  };

  window.addEventListener("openRequestModal", handleOpenRequest);

  return () => {
    window.removeEventListener("openRequestModal", handleOpenRequest);
  };
}, [requests]);

  useEffect(() => {
  const params = new URLSearchParams(location.search);
  const requestId = params.get("open");

  if (requestId) {
    const fetchRequest = async () => {
      const data = await getSingleRequestAPI(requestId, token);
      setSelectedRequest(data);
    };

    fetchRequest();
  }
}, [location.search]); 
  const acceptRequest = async (id) => {
  try {
    setActionLoading(id);

    const response = await fetch(
      `http://localhost:5000/api/request/accept/${id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      toast.error(data.message || "Failed to accept request");
      return;
    }

    toast.success("Request accepted 🤝");
    fetchRequests();

  } catch (error) {
    toast.error("Something went wrong");
  } finally {
    setActionLoading(null);
  }
};
   const completeRequest = async (id) => {
  console.log("COMPLETE CLICKED");

  try {
    setActionLoading(id);

   await completeRequestAPI(id, token);

    toast.success("Waiting for creator confirmation ⏳");
    fetchRequests();

  } catch (error) {
    console.log("Error completing request");
  } finally {
    setActionLoading(null);
  }
};

  const confirmRequest = async (id) => {
  try {
    setActionLoading(id);

    await confirmRequestAPI(id, token);
    toast.success("Delivery confirmed ✅ Earnings added 💰");
    fetchRequests();

  } catch (error) {
    console.log("Error confirming request", error);
  } finally {
    setActionLoading(null);
  }
};

  const cancelRequest = async (id) => {
    try {
      setActionLoading(id);

     await cancelRequestAPI(id, token);
      toast.success("Request cancelled ❌");
      fetchRequests();
    } catch (error) {
      console.log("Error cancelling request");
    } finally {
      setActionLoading(null);
    }
  };
const deleteRequest = async (id) => {
  try {
    await deleteRequestAPI(id, token);
    toast.success("Request deleted 🗑️");
    setSelectedRequest(null);   // 👈 closes modal if open
    fetchRequests();
  } catch (error) {
    toast.error("Failed to delete request");
  }
};
 

 

  const getButtonStyle = (value) => ({
    marginLeft: "10px",
    padding: "6px 12px",
    backgroundColor: filter === value ? "#333" : "#eee",
    color: filter === value ? "#fff" : "#000",
    border: "none",
    cursor: "pointer",
    borderRadius: "6px"
  });

  const primaryBtn = {
    padding: "6px 14px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontSize: "14px"
  };

  const successBtn = {
    ...primaryBtn,
    backgroundColor: "#16a34a"
  };

  const dangerBtn = {
    ...primaryBtn,
    backgroundColor: "#dc2626"
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    padding: "20px",
    marginBottom: "15px",
    borderRadius: "8px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)"
  };

  const sectionStyle = {
    backgroundColor: "#f5f7fa",
    minHeight: "100vh",
    padding: "40px",
    fontFamily: "Segoe UI, Roboto, Helvetica, Arial, sans-serif"
  };
  const fetchProfile = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/request/profile",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();
    setProfile(data);
  } catch (error) {
    console.log("Error fetching profile");
  }
};

  return (
    <Layout>
    <div style={sectionStyle}>
      <h1>Dashboard 🎯</h1>
      <EarningsCard profile={profile} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
    <p className="text-xs text-gray-500">Total Requests</p>
    <p className="text-xl font-semibold text-gray-800">
      {requests.length}
    </p>
  </div>

  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
    <p className="text-xs text-gray-500">Open</p>
    <p className="text-xl font-semibold text-blue-600">
      {requests.filter(r => r.status === "open").length}
    </p>
  </div>

  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
    <p className="text-xs text-gray-500">Completed</p>
    <p className="text-xl font-semibold text-green-600">
      {requests.filter(r => r.status === "completed").length}
    </p>
  </div>

  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
    <p className="text-xs text-gray-500">Pending Confirm</p>
    <p className="text-xl font-semibold text-purple-600">
      {requests.filter(r => r.status === "pending_confirmation").length}
    </p>
  </div>

</div>

      <div style={{ marginBottom: "20px" }}>
        <button
          style={primaryBtn}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "+ Create Request"}
        </button>
      </div>

     {showForm && (
  <CreateRequestForm
    token={token}
    onSuccess={() => {
      fetchRequests();
      setShowForm(false);
      setEditingRequest(null); 
        // 👈 THIS IS STEP 4
    }}
    selectedRequest={editingRequest}
  />
)}

     <FilterBar filter={filter} setFilter={setFilter} />
      <h2>Requests</h2>

      {loading ? (
        <div className="space-y-4">
  {[1, 2, 3].map((item) => (
    <div
      key={item}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse"
    >
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-2/3 mb-4"></div>
      <div className="h-8 bg-gray-200 rounded w-24"></div>
    </div>
  ))}
</div>
      ) : requests.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-10 text-center">
    <div className="text-4xl mb-3">📭</div>

    <h3 className="text-lg font-semibold text-gray-800 mb-2">
      No {filter === "all" ? "" : filter} Requests Found
    </h3>

    <p className="text-sm text-gray-500">
      {filter === "all"
        ? "Create a request to get started."
        : "No requests match this filter."}
    </p>
  </div>
      ) : (
        <div className="space-y-5">
       { requests.map((req) => (
          
 <RequestCard
  key={req._id}
  req={req}
  user={user}
  actionLoading={actionLoading}
  primaryBtn={primaryBtn}
  successBtn={successBtn}
  dangerBtn={dangerBtn}
  acceptRequest={acceptRequest}
  completeRequest={completeRequest}
  confirmRequest={confirmRequest}
  cancelRequest={cancelRequest}
  onSelect={setSelectedRequest}
  deleteRequest={deleteRequest}
/>
))}
</div>

        
      )}
      {pages > 1 && (
  <div className="flex justify-center items-center gap-3 mt-8">

    <button
      disabled={page === 1}
      onClick={() => setPage(page - 1)}
      className="px-4 py-2 bg-gray-200 rounded-md disabled:opacity-50"
    >
      Previous
    </button>

    <span className="text-sm text-gray-600">
      Page {page} of {pages}
    </span>

    <button
      disabled={page === pages}
      onClick={() => setPage(page + 1)}
      className="px-4 py-2 bg-gray-200 rounded-md disabled:opacity-50"
    >
      Next
    </button>

  </div>
)}
    </div>
    {selectedRequest && (
 <div
  onClick={() => setSelectedRequest(null)}
  className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 transition-opacity duration-200"
>
    <div
    onClick={(e) => e.stopPropagation()} 
    className="bg-white rounded-xl shadow-lg p-6 w-[400px] relative transform transition-all duration-200 scale-100 opacity-100 animate-[fadeIn_0.2s_ease-out]">
      <button
        onClick={() => setSelectedRequest(null)}
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
      >
        ✕
      </button>

      <h2 className="text-xl font-semibold mb-3 text-gray-800">
        {selectedRequest.title}
      </h2>

      <p className="text-gray-600 mb-4">
        {selectedRequest.description}
      </p>

     <div className="space-y-2 text-sm">

  <p>📍 Location: {selectedRequest.location}</p>

  <p>💰 Reward: ₹{selectedRequest.reward}</p>

  <p>
    📌 Status:
    <span className="ml-2 font-medium text-blue-600">
      {selectedRequest.status.replace("_", " ")}
    </span>
  </p>

  <hr className="my-3" />

  <p>
    👤 Created By:
    <span className="ml-2 font-medium text-gray-800">
      {selectedRequest.createdBy?.name || "Unknown"}
    </span>
  </p>

  {selectedRequest.acceptedBy && (
    <p>
      🤝 Accepted By:
      <span className="ml-2 font-medium text-gray-800">
        {selectedRequest.acceptedBy?.name}
      </span>
    </p>
  )}

  <p className="text-xs text-gray-400 mt-2">
    📅 Created on:{" "}
    {new Date(selectedRequest.createdAt).toLocaleString()}
  </p>

</div>
<hr className="my-4" />

<div className="space-y-3 text-sm">

  <h3 className="font-semibold text-gray-700">Request Timeline</h3>

  <div className="flex items-center gap-3">
    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
    <p>Created</p>
  </div>

  {selectedRequest.status !== "open" && (
    <div className="flex items-center gap-3">
      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
      <p>Accepted</p>
    </div>
  )}

  {selectedRequest.status === "pending_confirmation" && (
    <div className="flex items-center gap-3">
      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
      <p>Waiting for Confirmation</p>
    </div>
  )}

  {selectedRequest.status === "completed" && (
    <div className="flex items-center gap-3">
      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
      <p>Completed & Confirmed</p>
    </div>
  )}

  {selectedRequest.status === "cancelled" && (
    <div className="flex items-center gap-3">
      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
      <p>Cancelled</p>
    </div>
  )}

</div>
{selectedRequest.status === "open" &&
  selectedRequest.createdBy?._id === user?.id && (
    <button
      onClick={() => {
  setEditingRequest(selectedRequest);
  setSelectedRequest(null);
  setShowForm(true);
}}
      className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
    >
      Edit Request
    </button>
)}

    </div>

  </div>
)}
    </Layout>
  );
}

export default Dashboard;