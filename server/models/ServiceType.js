const sequelize = require('../db')

const { DataTypes } = require('sequelize')

// модель услуги из прайса
const ServiceType = sequelize.define('ServiceType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false
  },

  priceMin: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  priceMax: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
})

module.exports = ServiceType
