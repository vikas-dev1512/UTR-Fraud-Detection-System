import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
export default function LoginPage() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const handleLogin = async () => {
    try {
    const res = await axios.post("http://localhost:8080/payments/login", {
  email,
  password
});
console.log("FULL RESPONSE:", res.data);   
console.log("ROLE:", res.data.role);       
    if (res.data.status === "SUCCESS") {
let role = res.data.role?.trim().toUpperCase();
if (role === "SUPER_ADMIN") {
  role = "ADMIN";
}

localStorage.setItem("token", res.data.token);
localStorage.setItem("role", role);
localStorage.setItem("branch", res.data.branch);
localStorage.setItem("name", res.data.name);
toast.success("Login success 🔥");

if (role === "SUPER_ADMIN" || role === "ADMIN") {
  window.location.href = "/admin";   
} else if (role === "TEACHER") {
  window.location.href = "/teacher"; 
}

    } else {
      toast.error("Invalid credentials ❌");
    }

  } catch (err) {
    toast.error("Server error ❌");
  }
};
 return (
  <div className="min-h-screen relative text-white">

    <div
      className="absolute inset-0 bg-cover bg-center"
      style={{
        backgroundImage: "url('/college_bg3.jpg')"
      }}
    />

  
    <div className="absolute inset-0 bg-black/70 backdrop-sm" />

    
    <div className="relative z-10 w-full flex justify-center pt-4">
      <img
        src="/college_banner.jpg"
        alt="University Banner"
        className="w-[100%] md:w-[50%] rounded-lg"/>
    </div>

    <div className="relative z-10 flex items-center justify-center mt-16">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-80 border border-white/20 text-center">
      <h2 className="text-2xl mb-6 font-bold tracking-wide">
          🔐 Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-3 rounded-xl bg-white/20 border border-white/30 placeholder-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 mb-4 rounded-xl bg-white/20 border border-white/30 placeholder-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 py-2 rounded-xl font-semibold shadow-lg hover:scale-105 transition"
        >
          Login 🚀
        </button>

      </div>
    </div>
  </div>
);
}