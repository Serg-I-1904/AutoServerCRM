import { motion } from "framer-motion"

function CarCard({ car }) {
  return (
    <motion.div
      className="car-card"
      whileHover={{ scale: 1.03 }}
    >
      <div className="car-image" />

      <h3>
        {car.brand} {car.model}
      </h3>

      <p>{car.year}</p>
    </motion.div>
  )
}

export default CarCard