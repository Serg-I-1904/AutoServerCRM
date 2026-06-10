module.exports = function(role) {

  return function(req, res, next) {

    try {

      if (!req.user) {

        return res.status(401).json({
          message: 'Не авторизован'
        })

      }

      console.log(
        'ROLE:',
        req.user.role
      )

      if (
        req.user.role !== role
      ) {

        return res.status(403).json({
          message: 'Нет доступа'
        })

      }

      next()

    } catch (e) {

      console.log(e)

      return res.status(403).json({
        message: 'Нет доступа'
      })

    }

  }

}