import { motion } from "framer-motion"

function StatCard({ title, value, color }) {
  return (
    <motion.div
      className="stat-card"
      whileHover={{ y: -5 }}
    >
      <div
        className="stat-icon"
        style={{ background: color }}
      />

      <div>
        <h2>{value}</h2>
        <p>{title}</p>
      </div>
    </motion.div>
  )
}

export default StatCard