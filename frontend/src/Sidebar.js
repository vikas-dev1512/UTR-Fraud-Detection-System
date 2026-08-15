import { motion } from "framer-motion";

export default function Sidebar() {
  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 h-screen glass p-4"
    >
      <h2 className="text-xl font-bold mb-6">⚡ UTR System</h2>

      <ul className="space-y-3">
        <li className="hover:bg-blue-500 p-2 rounded cursor-pointer">Dashboard</li>
        <li className="hover:bg-blue-500 p-2 rounded cursor-pointer">Search</li>
        <li className="hover:bg-blue-500 p-2 rounded cursor-pointer">Payments</li>
        <li className="hover:bg-blue-500 p-2 rounded cursor-pointer">Fraud</li>
      </ul>
    </motion.div>
  );
}