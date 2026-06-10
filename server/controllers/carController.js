const { Car } =
  require("../models");

const jwt = require("jsonwebtoken");

class CarController {
  async create(req, res) {
    try {
      const authHeader =
        req.headers.authorization;

      const token =
        authHeader.split(" ")[1];

      const decoded =
        jwt.verify(
          token,
          process.env.SECRET_KEY
        );

      const {
        brand,
        model,
        year,
      } = req.body;

      const car = await Car.create(
        {
          brand,
          model,
          year,
          UserId: decoded.id,
        }
      );

      return res.json(car);
    } catch (e) {
      console.log(e);

      return res.status(500).json(e);
    }
  }

  async getAll(req, res) {
    try {
      const authHeader =
        req.headers.authorization;

      const token =
        authHeader.split(" ")[1];

      const decoded =
        jwt.verify(
          token,
          process.env.SECRET_KEY
        );

      let cars;

      if (
        decoded.role === "ADMIN"
      ) {
        cars = await Car.findAll(
          {
            order: [
              [
                "createdAt",
                "DESC",
              ],
            ],
          }
        );
      } else {
        cars = await Car.findAll(
          {
            where: {
              UserId:
                decoded.id,
            },
            order: [
              [
                "createdAt",
                "DESC",
              ],
            ],
          }
        );
      }

      return res.json(cars);
    } catch (e) {
      console.log(e);

      return res.status(500).json(e);
    }
  }
}

module.exports =
  new CarController();