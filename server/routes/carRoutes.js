const Router = require('express')
const router = new Router()

const { Car } = require('../models')

const authMiddleware = require('../middleware/authMiddleware')

// получить машины пользователя
router.get('/', authMiddleware, async (req, res) => {
    try {

        const cars = await Car.findAll({
            where: {
                UserId: req.user.id
            },
            order: [['createdAt', 'DESC']]
        })

        return res.json(cars)

    } catch (e) {
        console.log(e)

        return res.status(500).json({
            message: 'Ошибка получения машин'
        })
    }
})

// создать машину
router.post('/', authMiddleware, async (req, res) => {
    try {

        const { brand, model, year } = req.body

        if (!brand || !model || !year) {
            return res.status(400).json({
                message: 'Заполните все поля'
            })
        }

        const car = await Car.create({
            brand,
            model,
            year: Number(year),
            UserId: req.user.id
        })

        return res.json(car)

    } catch (e) {
        console.log(e)

        return res.status(500).json({
            message: 'Ошибка создания машины'
        })
    }
})

module.exports = router
