import { useState } from "react";
import { useAuth } from "./context/AuthContext";
import toast from "react-hot-toast";


function Login() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!email || !password || (isRegister && !name)) {
    toast.error("Please fill all fields");
    return;
  }

  try {
    setLoading(true);

    const url = isRegister
      ? "http://localhost:5000/api/auth/register"
      : "http://localhost:5000/api/auth/login";

    const body = isRegister
      ? { name, email, password }
      : { email, password };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    if (isRegister) {
      toast.success("Registered successfully 🎉 Please login.");
      setIsRegister(false);
      setName("");
      setEmail("");
      setPassword("");
    } else {
      login(data.token);
      toast.success("Login successful 🚀");
    }

  } catch (error) {
    toast.error(error.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

        <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Campus Connect
        </h2>

        <p className="text-sm text-gray-500 text-center mb-8">
          Sign in to continue
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
  <div>
    <label className="block text-sm font-medium text-gray-600 mb-1">
      Name
    </label>
    <input
      type="text"
      placeholder="Your name"
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
      value={name}
      onChange={(e) => setName(e.target.value)}
    />
  </div>
)}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-2 rounded-lg font-medium disabled:opacity-50"
          >
           {loading
  ? "Processing..."
  : isRegister
  ? "Register"
  : "Login"}
          </button>

        </form>
        <div className="mt-6 text-center text-sm text-gray-600">
  {isRegister ? (
    <>
      Already have an account?{" "}
      <button
        type="button"
        onClick={() => setIsRegister(false)}
        className="text-blue-600 hover:underline"
      >
        Login
      </button>
    </>
  ) : (
    <>
      New here?{" "}
      <button
        type="button"
        onClick={() => setIsRegister(true)}
        className="text-blue-600 hover:underline"
      >
        Create Account
      </button>
    </>
  )}
</div>

      </div>
    </div>
  );
}

export default Login;