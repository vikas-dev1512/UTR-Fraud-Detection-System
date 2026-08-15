export default function AdminSidebar({ activeTab, setActiveTab }) {
  return (
    <div className="w-64 h-screen fixed left-0 top-0 bg-black/30 backdrop-blur-lg p-6 text-white">

      <h2 className="text-xl font-bold mb-8">⚡ Admin Panel</h2>

      <ul className="space-y-4">

       <li
  onClick={() => setActiveTab ? setActiveTab("dashboard") : window.location.href="/admin"}
  className={`cursor-pointer p-2 rounded ${
    activeTab === "dashboard" ? "bg-white/20" : "hover:bg-white/10"
  }`}
>
  Dashboard
</li>

<li
  onClick={() => setActiveTab ? setActiveTab("reports") : window.location.href="/admin"}
  className={`cursor-pointer p-2 rounded ${
    activeTab === "reports" ? "bg-white/20" : "hover:bg-white/10"
  }`}
>
  Reports
</li>

<li
  onClick={() => setActiveTab ? setActiveTab("payments") : window.location.href="/admin"}
  className={`cursor-pointer p-2 rounded ${
    activeTab === "payments" ? "bg-white/20" : "hover:bg-white/10"
  }`}
>
  Payments
</li>

      </ul>
    </div>
  );
}

