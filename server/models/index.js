const User = require('./User')
const Car = require('./Car')
const ServiceRequest = require('./ServiceRequest')
const ServiceType = require('./ServiceType')
const Review = require('./Review')


// связи между таблицами

User.hasMany(Car)
Car.belongsTo(User)

User.hasMany(ServiceRequest)
ServiceRequest.belongsTo(User)

Car.hasMany(ServiceRequest)
ServiceRequest.belongsTo(Car)

ServiceType.hasMany(ServiceRequest)
ServiceRequest.belongsTo(ServiceType)

User.hasMany(Review)
Review.belongsTo(User)

ServiceRequest.hasOne(Review)
Review.belongsTo(ServiceRequest)

module.exports = {
    User,
    Car,
    ServiceRequest,
    ServiceType,
    Review
}
