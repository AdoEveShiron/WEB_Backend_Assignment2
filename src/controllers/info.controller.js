const { student, resource, basePath } = require('../config');

function info(req, res) {
  res.status(200).json({
    data: {
      fullName: student.fullName,
      group: student.group,
      variant: student.variant,
      resource,
      endpoints: [
        'GET /',
        `GET ${basePath}`,
        `GET ${basePath}/:id`,
        `POST ${basePath}`,
        `PUT ${basePath}/:id`,
        `PATCH ${basePath}/:id`,
        `DELETE ${basePath}/:id`,
      ],
    },
  });
}

module.exports = { info };
