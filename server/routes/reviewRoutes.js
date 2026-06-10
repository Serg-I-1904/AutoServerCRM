const Router = require('express')

const router = new Router()

const authMiddleware = require('../middleware/authMiddleware')

const { Review, ServiceRequest, User } = require('../models')

// получить все отзывы
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        {
          model: User,
          attributes: ['email']
        },
        {
          model: ServiceRequest,
          attributes: ['problem', 'status']
        }
      ],
      order: [['createdAt', 'DESC']]
    })

    return res.json(reviews)
  } catch (e) {
    console.log(e)

    return res.status(500).json({
      message: 'Ошибка получения отзывов'
    })
  }
})

// создать отзыв по завершенной заявке
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { rating, comment, ServiceRequestId } = req.body

    if (!rating || !comment || !ServiceRequestId) {
      return res.status(400).json({
        message: 'Заполните все поля'
      })
    }

    // ищем только заявку текущего клиента
    const service = await ServiceRequest.findOne({
      where: {
        id: Number(ServiceRequestId),
        UserId: req.user.id
      }
    })

    if (!service) {
      return res.status(404).json({
        message: 'Заявка не найдена'
      })
    }

    if (service.status !== 'Завершена') {
      return res.status(400).json({
        message: 'Отзыв можно оставить только на завершенную заявку'
      })
    }

    // не даем оставить второй отзыв
    const existingReview = await Review.findOne({
      where: {
        ServiceRequestId: service.id
      }
    })

    if (existingReview) {
      return res.status(400).json({
        message: 'Отзыв уже оставлен'
      })
    }

    const review = await Review.create({
      rating: Number(rating),
      comment,
      UserId: req.user.id,
      ServiceRequestId: service.id
    })

    return res.json(review)
  } catch (e) {
    console.log(e)

    return res.status(500).json({
      message: 'Ошибка создания отзыва'
    })
  }
})

module.exports = router
