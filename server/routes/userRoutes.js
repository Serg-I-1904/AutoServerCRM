const Router = require('express')

const router = new Router()

const bcrypt = require('bcrypt')

const jwt = require('jsonwebtoken')

const { User } = require('../models')

const generateAccessToken = (
  id,
  email,
  role
) => {

  return jwt.sign(

    {
      id,
      email,
      role
    },

    process.env.JWT_SECRET,

    {
      expiresIn: '15m'
    }

  )

}

const generateRefreshToken = (
  id,
  email,
  role
) => {

  return jwt.sign(

    {
      id,
      email,
      role
    },

    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,

    {
      expiresIn: '7d'
    }

  )

}

const setRefreshCookie = (res, token) => {

  res.cookie('refreshToken', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000
  })

}


// регистрация

router.post(
  '/register',

  async (req, res) => {

    try {

      const {
        email,
        password,
        role
      } = req.body

      if (!email || !password) {

        return res.status(400).json({
          message: 'Введите email и пароль'
        })

      }

      const candidate =
        await User.findOne({
          where: { email }
        })

      if (candidate) {

        return res.status(400).json({
          message:
            'Пользователь уже существует'
        })

      }

      const hashPassword =
        await bcrypt.hash(password, 5)

      const user =
        await User.create({

          email,

          role: role || 'CLIENT',

          password: hashPassword

        })

      const token = generateAccessToken(
        user.id,
        user.email,
        user.role
      )

      const refreshToken = generateRefreshToken(
        user.id,
        user.email,
        user.role
      )

      setRefreshCookie(res, refreshToken)

      return res.json({

        token,

        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }

      })

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message: 'Ошибка сервера'
      })

    }

  }
)


// логин

router.post(
  '/login',

  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body

      const user =
        await User.findOne({
          where: { email }
        })

      if (!user) {

        return res.status(404).json({
          message:
            'Пользователь не найден'
        })

      }

      const comparePassword =
        bcrypt.compareSync(
          password,
          user.password
        )

      if (!comparePassword) {

        return res.status(400).json({
          message:
            'Неверный пароль'
        })

      }

      const token = generateAccessToken(
        user.id,
        user.email,
        user.role
      )

      const refreshToken = generateRefreshToken(
        user.id,
        user.email,
        user.role
      )

      setRefreshCookie(res, refreshToken)

      return res.json({

        token,

        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }

      })

    } catch (e) {

      console.log(e)

      return res.status(500).json({
        message: 'Ошибка сервера'
      })

    }

  }
)

// обновление access-токена

router.post(
  '/refresh',

  async (req, res) => {

    try {

      const refreshToken = req.cookies?.refreshToken

      if (!refreshToken) {

        return res.status(401).json({
          message: 'Не авторизован'
        })

      }

      const decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
      )

      const user =
        await User.findByPk(decoded.id)

      if (!user) {

        return res.status(401).json({
          message: 'Не авторизован'
        })

      }

      const token = generateAccessToken(
        user.id,
        user.email,
        user.role
      )

      const newRefreshToken = generateRefreshToken(
        user.id,
        user.email,
        user.role
      )

      setRefreshCookie(res, newRefreshToken)

      return res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      })

    } catch (e) {

      console.log(e)

      return res.status(401).json({
        message: 'Не авторизован'
      })

    }

  }
)

// выход из аккаунта

router.post(
  '/logout',

  async (req, res) => {

    res.clearCookie('refreshToken')

    return res.json({
      message: 'Выход выполнен'
    })

  }
)

module.exports = router
