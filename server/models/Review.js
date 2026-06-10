const sequelize = require('../db')

const { DataTypes } = require('sequelize')

// модель отзыва клиента
const Review = sequelize.define('Review', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },

  comment: {
    type: DataTypes.STRING,
    allowNull: false
  }
})

module.exports = Review
