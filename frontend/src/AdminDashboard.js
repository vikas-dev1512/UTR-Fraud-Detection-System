import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Legend } from "recharts";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AdminSidebar from "./AdminSidebar";
import CountUp from "react-countup";
import { saveAs } from "file-saver";
import Papa from "papaparse";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [payments, setPayments] = useState([]);
  const totalAmount = payments.reduce(
  (sum, p) => sum + Number(p.amount || 0),
  0
);
const totalPayments = payments.length;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
 const fraudTrendData = payments.map((p, index) => ({
  index: index + 1,
  fraud: p.status === "FRAUD" ? 1 : 0
}));
  const fraudPayments = payments.filter(p => p.status === "FRAUD");

const fraudAmount = fraudPayments.reduce(
  (sum, p) => sum + Number(p.amount || 0),
  0
);

const highestPayment = payments.reduce(
  (max, p) => (p.amount > (max?.amount || 0) ? p : max),
  null
);

const fraudRate = payments.length
  ? ((fraudPayments.length / payments.length) * 100).toFixed(1)
  : 0;


const userCount = {};
payments.forEach(p => {
  if (!p.name) return;
  userCount[p.name] = (userCount[p.name] || 0) + 1;
});
  

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
    toast.success("Logged out 👋");
  };



  const fetchData = async () => {
  try {
    setLoading(true); // 🔥 start loading

    const token = localStorage.getItem("token");

    const res = await axios.get("http://localhost:8080/payments/all", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    setPayments(res.data);

  } catch (err) {
    console.error(err);
    toast.error("Failed to fetch data ❌"); 
  } finally {
    setLoading(false); 
  }
};

  useEffect(() => {
    fetchData();
  }, []);

  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

 
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000,
    });

    client.onConnect = () => {
      client.subscribe("/topic/payments", (msg) => {
        const data = JSON.parse(msg.body);

        setPayments(prev => {
          const exists = prev.find(p => p.id === data.id);

          return exists
            ? prev.map(p => p.id === data.id ? data : p)
            : [data, ...prev];
        });
      });
    };

    client.activate();
    return () => client.deactivate();
  }, []);

  
  const filteredPayments = payments.filter(p => {
    const search = debouncedSearch.toLowerCase();

    const matchesSearch =
      p.utr?.toLowerCase().includes(search) ||
      p.name?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "ALL" || p.status === statusFilter;

    const min = Number(minAmount);
const max = Number(maxAmount);

const matchesAmount =
  (!minAmount || p.amount >= min) &&
  (!maxAmount || p.amount <= max);

    return matchesSearch && matchesStatus && matchesAmount;
  });

  
  const fraud = payments.filter(p => p.status === "FRAUD").length;
  const safe = payments.filter(p => p.status === "SAFE").length;

  const chartData = [
    { name: "Fraud", value: fraud },
    { name: "Safe", value: safe }
  ];

  const COLORS = ["#ef4444", "#22c55e"];

 
  const [showModal, setShowModal] = useState(false);
const [selectedPayment, setSelectedPayment] = useState(null);
const [newUTR, setNewUTR] = useState("");
 const handleEditUTR = async () => {
  if (!newUTR.trim()) {
    toast.error("Invalid UTR ❌");
    return;
  }

  try {
    await axios.put(
      `http://localhost:8080/payments/update-status/${selectedPayment.id}`,
      {
        status: "SAFE",
        utr: newUTR.trim()
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    toast.success("UTR corrected ✅");

    setShowModal(false);
    setNewUTR("");
    fetchData();

  } catch {
    toast.error("Error ❌");
  }
};

  
  const exportCSV = () => {
    const csv = Papa.unparse(filteredPayments);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "payments.csv");
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-r from-blue-900 to-black text-white p-6">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <motion.div className="flex-1 ml-64 p-6">

       
<div className="flex justify-between items-center mb-6">
  <h1 className="text-3xl font-bold">🔥 Admin Dashboard</h1>

  <div>
    👋 Welcome {localStorage.getItem("role")} ({localStorage.getItem("name")})
  </div>





  

  <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded">
    Logout
  </button>
</div>



{activeTab === "dashboard" && (
  <>
 
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">

  <div className="bg-white/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Total Amount</p>
    <h2 className="text-xl font-bold">
  ₹ <CountUp end={totalAmount} />
</h2>
  </div>

  <div className="bg-white/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Total Payments</p>
    <h2 className="text-xl font-bold">
      <CountUp end={totalPayments} />
    </h2>
  </div>


  <div className="bg-red-500/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Fraud Cases</p>
    <h2 className="text-xl font-bold text-red-400">
      <CountUp end={fraud} />
    </h2>
  </div>

  <div className="bg-green-500/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Safe Payments</p>
    <h2 className="text-xl font-bold text-green-400">
      <CountUp end={safe} />
    </h2>
  </div>

</div>

       
        <div className="bg-white/10 p-6 rounded-2xl mb-8 w-fit">

  <h2 className="text-lg mb-4">📊 Fraud vs Safe</h2>

  <PieChart width={300} height={300}>
    <Pie data={chartData} dataKey="value" outerRadius={100}>
      {chartData.map((_, i) => (
        <Cell key={i} fill={COLORS[i]} />
      ))}
    </Pie>
    <Tooltip />
    <Legend />
  </PieChart>

</div>
  </>
)}



{activeTab === "reports" && (
  <>
   
    <div className="bg-white/10 p-6 rounded-2xl mb-8">

  <h2 className="text-lg mb-4">📈 Fraud Trend (Demo)</h2>

  <LineChart width={700} height={300} data={fraudTrendData}>
    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
    
    <XAxis dataKey="index" stroke="#ccc" />
    <YAxis stroke="#ccc" />

    <Tooltip />

    <Line
      type="monotone"
      dataKey="fraud"
      stroke="#ef4444"
      strokeWidth={3}
    />
  </LineChart>

</div>

   
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">

  {/* Fraud Amount */}
  <div className="bg-red-500/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Total Fraud Amount</p>
    <h2 className="text-xl font-bold text-red-400">
      ₹ {fraudAmount}
    </h2>
  </div>

  
  <div className="bg-yellow-500/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Fraud Rate</p>
    <h2 className="text-xl font-bold">
      {fraudRate}%
    </h2>
  </div>

  
  <div className="bg-blue-500/10 p-4 rounded-xl">
    <p className="text-gray-400 text-sm">Highest Transaction</p>
    <h2 className="text-xl font-bold">
      ₹ {highestPayment?.amount || 0}
    </h2>
    <p className="text-xs text-gray-400">
      {highestPayment?.name || "-"}
    </p>
  </div>

</div>
<div className="bg-red-500/10 border border-red-500/30 p-6 rounded-2xl mb-8">

  <h2 className="text-xl mb-4">⚠️ Fraud Cases</h2>

  {payments.filter(p => p.status === "FRAUD").length === 0 ? (
    <p className="text-gray-400">No fraud cases 🎉</p>
  ) : (
    payments
      .filter(p => p.status === "FRAUD")
      .map(p => (
        <div
          key={p.id}
          className="bg-white/10 p-4 mb-3 rounded flex justify-between items-center"
        >
          <div>
            <p><b>UTR:</b> {p.utr}</p>
            <p><b>Name:</b> {p.name}</p>
            <p><b>Amount:</b> ₹ {p.amount}</p>
          </div>

          <button
            onClick={() => {
  setSelectedPayment(p);
  setShowModal(true);
}}
            className="bg-yellow-500 px-4 py-2 rounded hover:bg-yellow-600 transition"
          >
            Fix
          </button>
        </div>
      ))
  )}
</div>
  </>
)}


{activeTab === "payments" && (
  <>
        <input
          placeholder="🔍 Search UTR or Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
         className="w-full px-4 py-3 rounded-xl bg-white/10 mb-4 
focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
        />
        
       <div className="flex gap-4 mb-6 items-center">

  <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
  className="px-4 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none"
>
  <option value="ALL" className="bg-gray-800 text-white">All</option>
  <option value="SAFE" className="bg-gray-800 text-white">Safe</option>
  <option value="FRAUD" className="bg-gray-800 text-white">Fraud</option>
</select>


  <input
    type="number"
    placeholder="Min ₹"
    value={minAmount}
    onChange={(e) => setMinAmount(e.target.value)}
    className="px-4 py-2 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/20 focus:outline-none w-32"
  />

 
  <input
    type="number"
    placeholder="Max ₹"
    value={maxAmount}
    onChange={(e) => setMaxAmount(e.target.value)}
    className="px-4 py-2 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-white/20 focus:outline-none w-32"
  />

  
  <button
    onClick={exportCSV}
   className="bg-green-500 px-4 py-2 rounded-lg hover:bg-green-600 transition font-semibold"
  >
    Export CSV 📥
  </button>

</div>
   
    {loading ? (
  <p className="text-center mt-6 text-gray-300 animate-pulse">
    Loading payments...
  </p>
) : (
  <table className="w-full mt-6 border border-white/10 rounded-xl overflow-hidden">
    <thead className="bg-white/10">
      <tr className="text-left">
        <th className="p-3">UTR</th>
        <th className="p-3">Amount</th>
        <th className="p-3">Name</th>
        <th className="p-3">Status</th>
        <th className="p-3">Phone</th>
      </tr>
    </thead>

    <tbody>
      {filteredPayments.map((p) => (
        <tr
          key={p.id}
          className="border-t border-white/10 hover:bg-white/5 transition"
        >
          <td className="p-3">{p.utr}</td>
          <td className="p-3">₹ {p.amount}</td>
          <td className="p-3">{p.name}</td>
          <td
            className={`p-3 ${
              p.status === "SAFE" ? "text-green-400" : "text-red-400"
            }`}
          >
            {p.status}
          </td>
          <td className="p-3">{p.phone}</td>
        </tr>
      ))}
    </tbody>
  </table>
)}
  </>
)}
      </motion.div>
      {showModal && (
  <motion.div
  initial={{ scale: 0.8, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  transition={{ duration: 0.2 }}
 className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

    <div className="bg-gray-900 p-6 rounded-2xl w-[400px] shadow-xl border border-white/10">

      <h2 className="text-lg font-semibold mb-4">
        ✏️ Edit UTR
      </h2>

      <input
        value={newUTR}
        onChange={(e) => setNewUTR(e.target.value)}
        placeholder="Enter new UTR..."
        className="w-full px-4 py-2 rounded-lg bg-white/10 mb-4 outline-none"
      />

      <div className="flex justify-end gap-3">

        <button
          onClick={() => setShowModal(false)}
          className="px-4 py-2 rounded bg-gray-600 hover:bg-gray-700"
        >
          Cancel
        </button>

        <button
          onClick={handleEditUTR}
          className="px-4 py-2 rounded bg-green-500 hover:bg-green-600"
        >
          Save
        </button>

      </div>

    </div>

  </motion.div>
)}
    </div>
  );
}