const Router = require('express')

const router = new Router()

const authMiddleware = require('../middleware/authMiddleware')

const { ServiceRequest, Car, ServiceType, Review } = require('../models')


// создать заявку

router.post('/', authMiddleware, async (req, res) => {

    try {

        const {
            problem,
            phone,
            CarId,
            ServiceTypeId
        } = req.body

        if (!problem || !phone || !CarId) {

            return res.status(400).json({
                message: 'Заполните все поля'
            })

        }

        // проверяем что машина существует

        const car = await Car.findByPk(Number(CarId))

        if (!car) {

            return res.status(404).json({
                message: 'Машина не найдена'
            })

        }

        const service = await ServiceRequest.create({

            problem,

            phone,

            status: 'Новая',

            UserId: req.user.id,

            CarId: Number(CarId),

            ServiceTypeId: ServiceTypeId ? Number(ServiceTypeId) : null

        })

        return res.json(service)

    } catch (e) {

        console.log(e)

        return res.status(500).json({
            message: 'Ошибка создания заявки'
        })

    }

})


// получить свои заявки

router.get('/', authMiddleware, async (req, res) => {

    try {

        // клиент видит только свои заявки
        // все заявки доступны админу отдельно
        const services = await ServiceRequest.findAll({
            where: {
                UserId: req.user.id
            },
            include: [
                {
                    model: Car
                },
                {
                    model: ServiceType
                },
                {
                    model: Review
                }
            ],
            order: [['createdAt', 'DESC']]
        })

        return res.json(services)

    } catch (e) {

        console.log(e)

        return res.status(500).json({
            message: 'Ошибка получения заявок'
        })

    }

})

module.exports = router
