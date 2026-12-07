const express = require('express');

const egRouter = express.Router();
const { getController, postController, putController, deleteController } = require('../controllers/egController');

egRouter.get('/',getController);
egRouter.post('/',postController);
egRouter.put('/',putController);
egRouter.delete('/',deleteController);

module.exports = egRouter;