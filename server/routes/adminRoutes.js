const Router = require('express')

const router = new Router()

const authMiddleware =
  require('../middleware/authMiddleware')

const checkRoleMiddleware =
  require('../middleware/checkRoleMiddleware')

const {
  Car,
  ServiceRequest,
  User,
  ServiceType,
  Review
} = require('../models')



// все машины

router.get(
  '/cars',

  authMiddleware,

  checkRoleMiddleware('ADMIN'),

  async (req, res) => {

    try {

      const cars =
        await Car.findAll({

          include: [
            {
              model: User,
              attributes: ['email']
            }
          ],

          order: [
            ['createdAt', 'DESC']
          ]

        })

      return res.json(cars)

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message:
          'Ошибка получения машин'
      })

    }

  }
)



// удаление машины

router.delete(
  '/car/:id',

  authMiddleware,

  checkRoleMiddleware('ADMIN'),

  async (req, res) => {

    try {

      const car =
        await Car.findByPk(
          req.params.id
        )

      if (!car) {

        return res.status(404).json({
          message:
            'Машина не найдена'
        })

      }

      await car.destroy()

      return res.json({
        message:
          'Машина удалена'
      })

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message:
          'Ошибка удаления машины'
      })

    }

  }
)



// все заявки

router.get(
  '/services',

  authMiddleware,

  checkRoleMiddleware('ADMIN'),

  async (req, res) => {

    try {

      const services =
        await ServiceRequest.findAll({

          include: [
            {
              model: Car
            },
            {
              model: User,
              attributes: ['email']
            },
            {
              model: ServiceType
            },
            {
              model: Review
            }
          ],

          order: [
            ['createdAt', 'DESC']
          ]

        })

      return res.json(services)

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message:
          'Ошибка получения заявок'
      })

    }

  }
)



// изменение статуса

router.put(
  '/service/:id',

  authMiddleware,

  checkRoleMiddleware('ADMIN'),

  async (req, res) => {

    try {

      console.log('BODY:', req.body)

      const status = req.body.status

      if (!status) {

        return res.status(400).json({
          message:
            'Статус не передан'
        })

      }

      const service =
        await ServiceRequest.findByPk(
          req.params.id
        )

      if (!service) {

        return res.status(404).json({
          message:
            'Заявка не найдена'
        })

      }

      await service.update({
        status
      })

      return res.json({
        message:
          'Статус обновлен',
        service
      })

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message:
          'Ошибка изменения статуса'
      })

    }

  }
)



// удаление заявки

router.delete(
  '/service/:id',

  authMiddleware,

  checkRoleMiddleware('ADMIN'),

  async (req, res) => {

    try {

      const service =
        await ServiceRequest.findByPk(
          req.params.id
        )

      if (!service) {

        return res.status(404).json({
          message:
            'Заявка не найдена'
        })

      }

      await service.destroy()

      return res.json({
        message:
          'Заявка удалена'
      })

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message:
          'Ошибка удаления заявки'
      })

    }

  }
)

module.exports = router
