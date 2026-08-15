import React, { useState, useEffect } from "react";
import axios from "axios";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

import CountUp from "react-countup";
function TeacherDashboard() {
   const [activeTab, setActiveTab] = useState("dashboard");
const [loading, setLoading] = useState(true);

useEffect(() => {
  setTimeout(() => {
    setLoading(false);
  }, 1200);
}, []);
const [expandedId, setExpandedId] = useState(null);
const [filter, setFilter] = useState("ALL");
const [sortType, setSortType] = useState("LATEST");
  const navigate = useNavigate();
  // 📝 FORM DATA
  const [formData, setFormData] = useState({
    utr: "",
    amount: "",
    name: "",
    email: "",
    phone: "",
    branch: "",
    semester:"",
    sec: "",
    usn: "",
    purpose: ""
  });
  const [searchUtr, setSearchUtr] = useState("");
  const [searchedUser, setSearchedUser] = useState(null);
 

  
  const [payments, setPayments] = useState([]);
  const [statementFile, setStatementFile] = useState(null);

  const fetchData = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await axios.get("http://localhost:8080/payments/all", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
       setPayments(res.data);
     } catch (err) {
      console.error(err);
     }
  };
  useEffect(() => {
    fetchData();
  }, []);



useEffect(() => {
  const client = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
    reconnectDelay: 5000,
  });

  client.onConnect = () => {
    console.log("✅ Teacher connected");

   
    client.subscribe("/topic/payments", (msg) => {
      const data = JSON.parse(msg.body);

      setPayments(prev => {
        const exists = prev.find(p => p.id === data.id);

        if (exists) {
          return prev.map(p => p.id === data.id ? data : p);
        } else {
          return [data, ...prev]; 
        }
      });

      setSearchedUser(prev => {
  if (prev && prev.id === data.id) {

  
    if (data.status === "SAFE") {
      return null;
    }
    return data;
  }
  return prev;
});

      if (data.status === "FRAUD") {
        toast.error(`Fraud 🚨 ${data.utr}`);
      } 
      if (data.status === "SAFE") {
        toast.success(`Fixed by Admin ✅ ${data.utr}`);
        }else {
        toast.success(`Updated ✅ ${data.utr}`);
       }
     });
  };
    client.activate();
    return () => client.deactivate();
    }, []);


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

const handleSearch = async () => {
  try {
    const token = localStorage.getItem("token");
    const cleanUTR = searchUtr.trim();
    const res = await axios.get(`http://localhost:8080/payments/get/${cleanUTR}`, 
      {
        headers: {
          Authorization: `Bearer ${token}` 
        }
      }
    );
     console.log("API DATA:", res.data);
    setSearchedUser(res.data);
    toast.success("User found ✅");

  } catch (err) {
    console.error(err);
    setSearchedUser(null);
    toast.error("No record found ❌");
  }
};


const markFraud = async (utr) => {
  try {
    const cleanUtr = utr.trim();

    await axios.put(
      `http://localhost:8080/payments/mark-fraud/${cleanUtr}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    
    let history =
      JSON.parse(localStorage.getItem("fraudHistory")) || [];

    if (!history.includes(cleanUtr)) {
      history.push(cleanUtr);
      localStorage.setItem("fraudHistory", JSON.stringify(history));
    }

    toast.success("Marked as FRAUD 🚨");

   
    fetchData();   
    handleSearch();    

  } catch (err) {
    console.error(err);
    toast.error("Failed ❌");
  }
};

const totalPayments = payments.length;

const totalAmount = payments.reduce(
  (sum, p) => sum + Number(p.amount || 0),
  0
);

const currentFraud = payments.filter(
  (p) => p.status === "FRAUD"
).length;

const fraudHistory =
  JSON.parse(localStorage.getItem("fraudHistory")) || [];

const totalFraudEver = fraudHistory.length;

const handleSubmit = async (e) => {
  e.preventDefault();

  const error = validateForm();
  if (error) {
    toast.error(error);
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const payload = {
      ...formData,
      amount: Number(formData.amount)
    };

    await axios.post("http://localhost:8080/payments", payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    toast.success("Payment submitted ✅");
    fetchData();

    setFormData({
      utr: "",
      amount: "",
      name: "",
      email: "",
      phone: "",
      branch: "",
      semester: "",
      sec: "",
      usn: "",
      purpose: ""
    });

  } catch (err) {
    if (err.response?.status === 409) {
      toast.error("Duplicate UTR 🚨");
      return;
    }
    toast.error("Error occurred");
  }
};
 
const uploadStatement = async () => {

  if (!statementFile) {
    toast.error("Select PDF first ❌");
    return;
  }

  const formData = new FormData();

  formData.append("file", statementFile);

  try {

    await axios.post(
      "http://localhost:8080/statement/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    toast.success("Statement uploaded ✅");

  } catch (err) {

    console.error(err);

    toast.error("Upload failed ❌");
  }
};
  
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    toast.success("Logged out 👋");
  };
   const [showForm, setShowForm] = useState(false);
   const filteredPayments = payments
  .filter((p) => {
    if (filter === "ALL") return true;
    return p.status === filter;
  })
  .sort((a, b) => {
    if (sortType === "AMOUNT") return b.amount - a.amount;
    return b.id - a.id; // latest first
  });
  
  const validateForm = () => {
  if (!formData.name.trim()) return "Name is required";
  if (!formData.utr.trim()) return "UTR is required";
  if (!formData.amount || formData.amount <= 0) return "Valid amount required";

  if (!/^\d{10}$/.test(formData.phone)) {
    return "Phone must be exactly 10 digits";
  }

  if (!/\S+@\S+\.\S+/.test(formData.email)) {
    return "Invalid email format";
  }

  if (!formData.semester) return "Select semester";
  if (!formData.sec.trim()) return "Section required";

  return null;
};
const chartData = payments.slice(0, 10).map((p, index) => ({
  name: `#${index + 1}`,
  amount: p.amount,
}));
const SkeletonCard = () => (
  <div className="bg-gradient-to-br from-white/10 to-white/5 
  backdrop-blur-xl border border-white/10 
  p-4 rounded-xl shadow-md animate-pulse">

    <div className="flex justify-between mb-3">
      <div className="h-4 w-32 bg-white/20 rounded"></div>
      <div className="h-4 w-16 bg-white/20 rounded"></div>
    </div>

    <div className="space-y-2">
      <div className="h-3 w-full bg-white/20 rounded"></div>
      <div className="h-3 w-3/4 bg-white/20 rounded"></div>
      <div className="h-3 w-1/2 bg-white/20 rounded"></div>
    </div>

    <div className="mt-4 h-8 w-full bg-white/20 rounded"></div>
  </div>
);
 return (
  <div className="flex min-h-screen bg-gradient-to-r from-blue-900 to-black text-white">

   
   <div className="w-64 h-screen fixed left-0 top-0 
bg-gradient-to-b from-blue-950 to-black 
backdrop-blur-xl p-6 border-r border-white/10
shadow-[0_0_40px_rgba(59,130,246,0.2)]">

      <h2 className="text-xl font-bold mb-8">⚡ UTR System</h2>

      <ul className="space-y-3 text-sm">

        {[
          ["dashboard", "📊 Dashboard"],
          ["search", "🔍 Search"],
          ["form", "📝 Entry"],
          ["payments", "📋 Payments"],
        ].map(([tab, label]) => (
          <li
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer p-2 rounded-lg transition ${
              activeTab === tab
  ? "bg-blue-500/20 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                : "hover:bg-white/10"
            }`}
          >
            {label}
          </li>
        ))}
      </ul>
    </div>

   
    <div className="flex-1 ml-64 p-6 space-y-8">

      <div className="max-w-5xl mx-auto space-y-8">
       

         
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">👨‍🏫 Teacher Dashboard</h1>

        <div className="text-sm text-gray-300">
          👋 {localStorage.getItem("name")} ({localStorage.getItem("branch")})
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition"
        >
          Logout
        </button>
      </div>
      
      {activeTab === "dashboard" && (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

    <div className="bg-white/10 backdrop-blur-xl border border-white/10 
    p-4 rounded-xl shadow-lg hover:shadow-2xl 
    hover:scale-[1.02] transition duration-300">
      <p className="text-gray-400 text-sm">Total Payments</p>
      <h2 className="text-xl font-bold">
        <CountUp end={totalPayments} duration={1.5} />
      </h2>
    </div>

    <div className="bg-blue-500/10 backdrop-blur-xl border border-white/10 
    p-4 rounded-xl shadow-lg hover:shadow-2xl 
    hover:scale-[1.02] transition duration-300">
      <p className="text-gray-400 text-sm">Total Amount</p>
      <h2 className="text-xl font-bold">
        ₹ <CountUp end={totalAmount} duration={1.5} />
      </h2>
    </div>

    <div className="bg-red-500/10 backdrop-blur-xl border border-white/10 
    p-4 rounded-xl shadow-lg hover:shadow-2xl 
    hover:scale-[1.02] transition duration-300">
      <p className="text-gray-400 text-sm">Current Fraud</p>
      <h2 className="text-xl font-bold text-red-400">
        <CountUp end={currentFraud} duration={1.5} />
      </h2>
    </div>

    <div className="bg-yellow-500/10 backdrop-blur-xl border border-white/10 
    p-4 rounded-xl shadow-lg hover:shadow-2xl 
    hover:scale-[1.02] transition duration-300">
      <p className="text-gray-400 text-sm">Fraud History</p>
      <h2 className="text-xl font-bold">
        <CountUp end={totalFraudEver} duration={1.5} />
      </h2>
    </div>

  </div>
)}
      {activeTab === "dashboard" && (
  <div className="bg-white/10 backdrop-blur-xl border border-white/10 
  p-6 rounded-2xl shadow-lg">

    <h2 className="text-lg font-semibold mb-4">
      📈 Payment Trend
    </h2>

    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#444" />
        <XAxis dataKey="name" stroke="#aaa" />
        <YAxis stroke="#aaa" />
        <Tooltip />

        <Line
          type="monotone"
          dataKey="amount"
          stroke="#3b82f6"
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
    <div className="bg-white/10 p-6 rounded-2xl mt-6">

  <h2 className="text-xl font-bold mb-4">
    📄 Upload Bank Statement
  </h2>

  <input
    type="file"
    accept=".pdf"
    onChange={(e) =>
      setStatementFile(e.target.files[0])
    }
    className="mb-4"
  />

  <button
    onClick={uploadStatement}
    className="bg-blue-500 px-5 py-2 rounded-lg"
  >
    Upload Statement 🚀
  </button>

</div>

  </div>
)}
       

      {activeTab === "search" && (
        <motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }} className="space-y-6">

          <div className="bg-white/10 backdrop-blur-xl border border-white/10 
p-4 rounded-2xl flex gap-3 items-center 
shadow-inner shadow-white/5">
            <input
              placeholder="Enter UTR..."
              value={searchUtr}
              onChange={(e) => setSearchUtr(e.target.value)}
              className="flex-1 p-3 rounded-lg bg-transparent 
outline-none focus:ring-2 focus:ring-blue-500 
placeholder-gray-400"
            />

            <button
              onClick={handleSearch}
             className="bg-gradient-to-r from-yellow-400 to-yellow-600 
px-6 py-2 rounded-lg font-semibold 
hover:scale-105 transition"
            >
              Search
            </button>
          </div>

            {searchedUser && (
              <motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }} className="bg-white/10 p-5 rounded-xl mt-4">

                <div className="grid md:grid-cols-2 gap-4 text-sm">

                  <p><b>UTR:</b> {searchedUser.utr}</p>

                  <p><b>Status:</b>
                    <span className={`ml-2 px-2 py-1 rounded text-xs ${
                      searchedUser.status === "SAFE"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                    }`}>
                      {searchedUser.status}
                    </span>
                  </p>

                  <p><b>Name:</b> {searchedUser.name}</p>
                  <p><b>Amount:</b> ₹{searchedUser.amount}</p>

                  <p><b>Email:</b> {searchedUser.email}</p>
                  <p><b>Phone:</b> {searchedUser.phone}</p>

                  <p><b>USN:</b> {searchedUser.usn}</p>
                  <p><b>Branch:</b> {searchedUser.branch}</p>

                  <p><b>Semester:</b> {searchedUser.semester}</p>
                  <p><b>Section:</b> {searchedUser.sec}</p>

                  <p className="md:col-span-2">
                    <b>Purpose:</b> {searchedUser.purpose}
                  </p>

                </div>

                <button
                  onClick={() => markFraud(searchedUser.utr)}
                  className="mt-4 bg-red-500 px-4 py-2 rounded"
                >
                  Mark Fraud 🚨
                </button>

              </motion.div>
            )}

          </motion.div>
        )}

          
        {activeTab === "form" && (
<motion.div
  id="form"
  className="max-w-4xl mx-auto bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl p-6 rounded-2xl"
  initial={{ opacity: 0, y: 40 }}
  animate={{ opacity: 1, y: 0 }}
>

  <div className="flex justify-between items-center mb-4">
    <h2 className="text-xl font-semibold">📄 Payment Entry</h2>

    <button
      onClick={() => setShowForm(!showForm)}
      className="bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600 transition"
    >
      {showForm ? "Close" : "Add Payment"}
    </button>
  </div>

  <p className="text-sm text-gray-300 mb-4">
    Enter payment details carefully. Duplicate UTRs will be rejected 🚨
  </p>

 
  {showForm && (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
    >

     
      <div>
        <h3 className="text-lg font-semibold mb-3">👤 Basic Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="name" placeholder="Full Name *" required value={formData.name} onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />

          <input name="usn" placeholder="USN *" required value={formData.usn} onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />
        </div>
      </div>
        
   
      <div>
        <h3 className="text-lg font-semibold mb-3">💳 Payment</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="utr" placeholder="UTR *" required value={formData.utr} onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />

          <input name="amount" placeholder="Amount *" required value={formData.amount} onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />
        </div>
      </div>

    
      <div>
        <h3 className="text-lg font-semibold mb-3">📞 Contact</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="email" placeholder="Email *" required value={formData.email} onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />

          <input name="phone" placeholder="Phone *" required  value={formData.phone}
                onChange={(e) => {
                const value = e.target.value.replace(/\D/g, ""); // only numbers
               if (value.length <= 10) {
               setFormData({ ...formData, phone: value });
               }}}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />
        </div>
      </div>

      
      <div>
        <h3 className="text-lg font-semibold mb-3">🎓 Academic</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input value={localStorage.getItem("branch")} disabled className="p-3 bg-gray-700 rounded" />

                <select name="semester" required value={formData.semester} onChange={handleChange} className="p-3 bg-white/10 text-white rounded 
                 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500">
                   <option value="" className="bg-gray-800 text-white">Select Semester</option>
                   <option className="bg-gray-800 text-white">1</option>
                   <option className="bg-gray-800 text-white">2</option>
                   <option className="bg-gray-800 text-white">3</option>
                   <option className="bg-gray-800 text-white">4</option>
                   <option className="bg-gray-800 text-white">5</option>
                   <option className="bg-gray-800 text-white">6</option>
                   <option className="bg-gray-800 text-white">7</option>
                   <option className="bg-gray-800 text-white">8</option>
                </select>

          <input name="sec" placeholder="Section" required value={formData.sec} onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />
        </div>
      </div>

      
      <div>
        <h3 className="text-lg font-semibold mb-3">📝 Purpose</h3>
        <input name="purpose" placeholder="Purpose" required value={formData.purpose} onChange={handleChange}
          className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:ring-2 focus:ring-blue-400 outline-none" />
      </div>

      
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition"
      >
        Submit 🚀
      </motion.button>

    </motion.form>
  )}
</motion.div>
        )}

       {activeTab === "payments" && (
  <motion.div className="bg-gradient-to-br from-white/10 to-white/5 
backdrop-blur-xl border border-white/10 
p-6 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.4)]
hover:shadow-[0_10px_60px_rgba(59,130,246,0.25)]
transition-all duration-300">
    
    <div className="flex justify-between items-center mb-4">

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="bg-white/10 p-2 rounded"
      >
        <option value="ALL" className="bg-gray-800 text-white">All</option>
        <option value="SAFE" className="bg-gray-800 text-white">Safe</option>
        <option value="FRAUD" className="bg-gray-800 text-white">Fraud</option>
      </select>

      <select
        value={sortType}
        onChange={(e) => setSortType(e.target.value)}
        className="bg-white/10 p-2 rounded"
      >
        <option value="LATEST" className="bg-gray-800 text-white">Latest</option>
        <option value="AMOUNT" className="bg-gray-800 text-white">Amount</option>
      </select>

    </div>

   <div className="flex justify-between items-center mb-3">
  <h2 className="text-lg font-semibold tracking-wide">
    📋 Payment Records
  </h2>

  <span className="text-sm text-gray-400">
    {filteredPayments.length} records
  </span>
</div>

<div className="mt-4 space-y-4">

  {loading ? (
    
    Array.from({ length: 5 }).map((_, i) => (
      <SkeletonCard key={i} />
    ))
  ) : (
    
    filteredPayments.map((p) => {
      const isOpen = expandedId === p.id;

      return (
        <motion.div
          key={p.id}
          whileHover={{ scale: 1.02, y: -3 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 200 }}
          onClick={() => setExpandedId(isOpen ? null : p.id)}
          className={`bg-gradient-to-br from-white/10 to-white/5
          backdrop-blur-xl border p-4 rounded-xl shadow-md hover:shadow-xl
          transition-all duration-300 cursor-pointer ${
            p.status === "FRAUD"
              ? "border-red-500 shadow-[0_0_20px_rgba(255,0,0,0.4)]"
              : "border-white/10"
          }`}
        >

          
          <div className="flex justify-between">
            <div>
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-gray-300">{p.utr}</p>
            </div>

            <div className="text-right">
              <p className="font-bold">₹{p.amount}</p>

              <span className={`text-xs px-2 py-1 rounded ${
                p.status === "SAFE"
                  ? "bg-green-500/20 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                  : "bg-red-500/20 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.6)] animate-pulse"
              }`}>
                {p.status}
              </span>
            </div>
          </div>

          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 grid md:grid-cols-2 gap-3 text-sm border-t border-white/10 pt-4"
            >
              <p><b>Email:</b> {p.email}</p>
              <p><b>Phone:</b> {p.phone}</p>
              <p><b>USN:</b> {p.usn}</p>
              <p><b>Branch:</b> {p.branch}</p>
              <p><b>Sem:</b> {p.semester}</p>
              <p><b>Sec:</b> {p.sec}</p>

              <p className="md:col-span-2">
                <b>Purpose:</b> {p.purpose}
              </p>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  markFraud(p.utr);
                }}
                className="bg-gradient-to-r from-red-500 to-red-600 
                px-4 py-2 rounded-lg font-medium
                shadow-lg hover:shadow-red-500/40
                hover:scale-105 transition-all duration-200 mt-2"
              >
                Mark Fraud 🚨
              </button>
            </motion.div>
          )}

        </motion.div>
      );
    })
  )}

</div>
  </motion.div>
)}

      </div>
    </div>
  </div>
);
}

export default TeacherDashboard;