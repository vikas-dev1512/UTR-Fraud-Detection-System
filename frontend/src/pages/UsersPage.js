import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import AdminSidebar from "../AdminSidebar";
export default function UsersPage() {

  const [users, setUsers] = useState([]);

 const [form, setForm] = useState({
  branch: "",

  teacherName: "",
  teacherEmail: "",
  teacherPassword: "",

  adminName: "",
  adminEmail: "",
  adminPassword: ""
});

  
  const fetchUsers = async () => {
    const res = await axios.get("http://localhost:8080/users");
    setUsers(res.data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

 
  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    
    await axios.post("http://localhost:8080/users", {
      name: form.teacherName,
      email: form.teacherEmail,
      password: form.teacherPassword,
      role: "TEACHER",
      branch: form.branch
    });

    
    await axios.post("http://localhost:8080/users", {
      name: form.adminName,
      email: form.adminEmail,
      password: form.adminPassword,
      role: "ADMIN",
      branch: form.branch
    });

    toast.success("Branch Users Created 🚀");
    fetchUsers();

  } catch {
    toast.error("Error ❌");
  }
};

  
  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:8080/users/${id}`);
    toast.success("Deleted 🗑");
    fetchUsers();
  };
   
 return (
  <div className="flex min-h-screen bg-gradient-to-r from-blue-900 to-black text-white">

  
  <AdminSidebar />

  
  <div className="flex-1 ml-64 p-6">

    <div className="max-w-6xl mx-auto space-y-8">

    
    <div className="flex justify-between items-center">
      <h1 className="text-2xl font-bold">👥 Users Management</h1>
    </div>

   
    <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl shadow-xl">

      <h2 className="text-lg mb-4 font-semibold">➕ Add New User</h2>

      <form onSubmit={handleSubmit} className="space-y-6">

  
  <div>
    <h3 className="text-lg font-semibold mb-2">🏫 Branch</h3>
    <input
      placeholder="Branch (CSE/ECE)"
      required
      onChange={e => setForm({...form, branch: e.target.value})}
      className="w-full p-3 rounded-xl bg-white/10 border border-white/20"
    />
  </div>

  
  <div>
    <h3 className="text-lg font-semibold mb-2">👨‍🏫 Teacher</h3>
    <div className="grid md:grid-cols-3 gap-3">
      <input placeholder="Name"
        onChange={e => setForm({...form, teacherName: e.target.value})}
        className="p-3 rounded-xl bg-white/10 border border-white/20" />

      <input placeholder="Email"
        onChange={e => setForm({...form, teacherEmail: e.target.value})}
        className="p-3 rounded-xl bg-white/10 border border-white/20" />

      <input placeholder="Password"
        onChange={e => setForm({...form, teacherPassword: e.target.value})}
        className="p-3 rounded-xl bg-white/10 border border-white/20" />
    </div>
  </div>

  
  <div>
    <h3 className="text-lg font-semibold mb-2">👨‍💼 Admin</h3>
    <div className="grid md:grid-cols-3 gap-3">
      <input placeholder="Name"
        onChange={e => setForm({...form, adminName: e.target.value})}
        className="p-3 rounded-xl bg-white/10 border border-white/20" />

      <input placeholder="Email"
        onChange={e => setForm({...form, adminEmail: e.target.value})}
        className="p-3 rounded-xl bg-white/10 border border-white/20" />

      <input placeholder="Password"
        onChange={e => setForm({...form, adminPassword: e.target.value})}
        className="p-3 rounded-xl bg-white/10 border border-white/20" />
    </div>
  </div>

  
  <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 py-3 rounded-xl font-semibold">
    Create Branch Users 🚀
  </button>

</form>
    </div>

    
    <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl shadow-xl">

      <h2 className="text-lg mb-4 font-semibold">📋 All Users</h2>
              <h2 className="text-sm text-gray-400 mb-2">
  {localStorage.getItem("role")} - {localStorage.getItem("branch") || "ALL"}
</h2>
      <div className="overflow-x-auto">
        
        <table className="w-full text-left">

          <thead className="border-b border-white/20 text-gray-300">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Branch</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u, i) => (
              <tr
                key={u.id}
                className={`border-b border-white/10 hover:bg-white/5 ${
                  i % 2 === 0 ? "bg-white/5" : ""
                }`}
              >
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>


                
                <td className="p-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    u.role === "SUPER_ADMIN"
                      ? "bg-purple-500/20 text-purple-400"
                      : u.role === "ADMIN"
                      ? "bg-blue-500/20 text-blue-400"
                      : "bg-green-500/20 text-green-400"
                  }`}>
                    {u.role}
                  </span>
                </td>

                <td className="p-3">{u.branch}</td>

                <td className="p-3">
                 {!(u.role === "SUPER_ADMIN" && localStorage.getItem("role") !== "SUPER_ADMIN") &&
 !(u.email === localStorage.getItem("name")) && (
  <button
    onClick={() => handleDelete(u.id)}
    className="bg-red-500 px-3 py-1 rounded-lg hover:bg-red-600 transition"
  >
    Delete
  </button>
)}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
    </div>
  </div>
</div>
  
);
}