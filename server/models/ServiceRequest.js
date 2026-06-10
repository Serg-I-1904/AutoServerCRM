const sequelize = require("../db");
const { DataTypes } = require("sequelize");

const ServiceRequest = sequelize.define("ServiceRequest", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  problem: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  status: {
    type: DataTypes.STRING,
    defaultValue: "Новая",
  },
});

module.exports = ServiceRequest;