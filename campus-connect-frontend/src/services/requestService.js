const API_URL = "http://localhost:5000/api/request";

export const fetchRequestsAPI = async (url, token) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.json();
};

export const acceptRequestAPI = async (id, token) => {
  return fetch(`${API_URL}/accept/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const completeRequestAPI = async (id, token) => {
  return fetch(`${API_URL}/complete/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const confirmRequestAPI = async (id, token) => {
  return fetch(`${API_URL}/confirm/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const createRequestAPI = async (data, token) => {
  return fetch(`${API_URL}/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
};
export const cancelRequestAPI = async (id, token) => {
  return fetch(`${API_URL}/cancel/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
export const getNotificationsAPI = async (token) => {
  const response = await fetch(
    "http://localhost:5000/api/request/notifications",
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.json();
};
export const markNotificationsReadAPI = async (token) => {
  const response = await fetch(
    "http://localhost:5000/api/request/notifications/read",
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.json();
};
export const getSingleRequestAPI = async (id, token) => {
  const response = await fetch(
    `http://localhost:5000/api/request/single/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.json();
};
export const deleteRequestAPI = async (id, token) => {
  const response = await fetch(
    `http://localhost:5000/api/request/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.json();
};