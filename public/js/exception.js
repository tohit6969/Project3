const express = require('express');to
const exceptionRouter = express.Router();

exceptionRouter.use((error, req, res, next) => {
    console.error(error);
    const status = error.status || 500;
    const message = error.message || 'Something went wrong';
    res.status(status).render('error', {
        title: 'Error',
        status,
        message,
        user: req.user || null
    });
});

module.exports = exceptionRouter;