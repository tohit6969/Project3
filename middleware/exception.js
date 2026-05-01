const express = require('express');
const exceptionRouter = express.Router();

exceptionRouter.use((error, req, res, next) => {
    console.log(error);
    res.status(500).json({ message: 'Something went wrong' });
});

module.exports = exceptionRouter;