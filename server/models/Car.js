const sequelize = require('../db')

const { DataTypes } = require('sequelize')

const Car = sequelize.define('Car', {

  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  brand: {
    type: DataTypes.STRING,
    allowNull: false
  },

  model: {
    type: DataTypes.STRING,
    allowNull: false
  },

  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  }

})

module.exports = Car