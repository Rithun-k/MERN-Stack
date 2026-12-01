const express = require('express');
const { getTodo, getTodobyId, createTodo, editTodo, deleteTodo } = require('../controllers/todoController');
const todoRouter = express.Router();
todoRouter.get('/', getTodo);
todoRouter.get('/:id', getTodobyId);
todoRouter.post('/', createTodo);
todoRouter.put('/:id', editTodo);
todoRouter.delete('/:id', deleteTodo);
module.exports = todoRouter;