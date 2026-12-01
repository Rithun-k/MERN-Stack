const Todo = require('../models/Todo');

exports.getTodo = async(req,res)=>{
    try{
        const data=await Todo.find();
        res.status(200).json(data);
    }catch(error){
        res.status(401).json(error);
    }
}

exports.getTodobyId = async(req,res)=>{
    try{
        
        const data=await Todo.findById(req.params.id);
        res.status(200).json(data);
    }catch(error){
        res.status(401).json(error);
    }
}

exports.createTodo = async(req,res)=>{
    try{
        
        const newTask=new Todo(req.body);
        const data=await newTask.save();
        
        res.status(201).json(   );
    }catch(error){
        res.status(401).json(error);
    }
}

exports.editTodo = async(req,res)=>{
    const data=await Todo.findByIdAndUpdate(req.params.id,req.body,{new:true});
    res.status(404).json(data);
}

exports.deleteTodo = async(req,res)=>{
    await Todo.findByIdAndDelete(req.params.id);
    res.status(200).json({
        message: "Task deleted Successfully!"});
}