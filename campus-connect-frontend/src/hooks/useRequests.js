import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/request";

function useRequests(token) {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
const [pages, setPages] = useState(1);

  const fetchRequests = async () => {
    try {
      setLoading(true);

      let url =`${API_URL}?page=${page}`;
      if (filter === "open") {
  url = `${API_URL}?status=open&page=${page}`;
}

     if (filter === "completed") {
  url = `${API_URL}?status=completed&page=${page}`;
}

      if (filter === "myCreated") {
        url = `${API_URL}/my-requests`;
      }

      if (filter === "myAccepted") {
        url = `${API_URL}/my-accepted`;
      }

     

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();
    if (Array.isArray(data)) {
  setRequests(data);
  setPages(1);
} else if (Array.isArray(data.requests)) {
  setRequests(data.requests);
  setPages(data.pages || 1);
} else {
  setRequests([]);
  setPages(1);
}
    } catch (error) {
      console.log("Error fetching requests");
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  setPage(1);
}, [filter]);
  useEffect(() => {
    if (token) {
      fetchRequests();
    }
  }, [filter, token, page]);

 return {
  requests,
  loading,
  filter,
  setFilter,
  fetchRequests,
  page,
  setPage,
  pages
};
}

export default useRequests;