const {
  ServiceRequest,
} = require("../models");

const jwt = require("jsonwebtoken");

class ServiceController {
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
        problem,
        phone,
      } = req.body;

      const service =
        await ServiceRequest.create(
          {
            problem,
            phone,
            status: "Новая",
            UserId: decoded.id,
          }
        );

      return res.json(service);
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

      let services;

      if (
        decoded.role === "ADMIN"
      ) {
        services =
          await ServiceRequest.findAll(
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
        services =
          await ServiceRequest.findAll(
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

      return res.json(
        services
      );
    } catch (e) {
      console.log(e);

      return res.status(500).json(e);
    }
  }
}

module.exports =
  new ServiceController();