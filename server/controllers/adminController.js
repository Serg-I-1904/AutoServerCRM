const {
  Car,
  ServiceRequest,
} = require("../models");

class AdminController {
  async deleteCar(req, res) {
    try {
      const id = Number(
        req.params.id
      );

      console.log(
        "DELETE CAR:",
        id
      );

      const deleted =
        await Car.destroy({
          where: { id },
        });

      console.log(
        "DELETED:",
        deleted
      );

      return res.json({
        success: true,
      });
    } catch (e) {
      console.log(e);

      return res.status(500).json(e);
    }
  }

  async deleteService(
    req,
    res
  ) {
    try {
      const id = Number(
        req.params.id
      );

      await ServiceRequest.destroy(
        {
          where: { id },
        }
      );

      return res.json({
        success: true,
      });
    } catch (e) {
      console.log(e);

      return res.status(500).json(e);
    }
  }

  async updateStatus(
    req,
    res
  ) {
    try {
      const id = Number(
        req.params.id
      );

      const { status } =
        req.body;

      await ServiceRequest.update(
        { status },
        {
          where: { id },
        }
      );

      return res.json({
        success: true,
      });
    } catch (e) {
      console.log(e);

      return res.status(500).json(e);
    }
  }
}

module.exports =
  new AdminController();