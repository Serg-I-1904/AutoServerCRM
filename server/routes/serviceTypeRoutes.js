const Router = require('express')

const router = new Router()

const authMiddleware = require('../middleware/authMiddleware')
const checkRoleMiddleware = require('../middleware/checkRoleMiddleware')

const { ServiceType } = require('../models')

// получить все услуги
router.get('/', async (req, res) => {
  try {
    const serviceTypes = await ServiceType.findAll({
      order: [['createdAt', 'DESC']]
    })

    return res.json(serviceTypes)
  } catch (e) {
    console.log(e)

    return res.status(500).json({
      message: 'Ошибка получения услуг'
    })
  }
})

// создать услугу может только админ
router.post('/', authMiddleware, checkRoleMiddleware('ADMIN'), async (req, res) => {
  try {
    const { name, priceMin, priceMax } = req.body

    if (!name || !priceMin || !priceMax) {
      return res.status(400).json({
        message: 'Заполните все поля'
      })
    }

    const serviceType = await ServiceType.create({
      name,
      priceMin: Number(priceMin),
      priceMax: Number(priceMax)
    })

    return res.json(serviceType)
  } catch (e) {
    console.log(e)

    return res.status(500).json({
      message: 'Ошибка создания услуги'
    })
  }
})

// удалить услугу может только админ
router.delete('/:id', authMiddleware, checkRoleMiddleware('ADMIN'), async (req, res) => {
  try {
    const serviceType = await ServiceType.findByPk(req.params.id)

    if (!serviceType) {
      return res.status(404).json({
        message: 'Услуга не найдена'
      })
    }

    await serviceType.destroy()

    return res.json({
      message: 'Услуга удалена'
    })
  } catch (e) {
    console.log(e)

    return res.status(500).json({
      message: 'Ошибка удаления услуги'
    })
  }
})

module.exports = router
