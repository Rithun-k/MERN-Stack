const express = require('express');
const dotenv = require('dotenv');
const Todo = require('./models/Todo');
const dns = require('dns');
const app = express();
const egRouter = require('./routes/egRouter');
const connectDB = require("./config/db");
const todoRouter = require('./routes/todoRouter');
dns.setServers(["8.8.4.4", "8.8.8.8"]);
dotenv.config();
app.use(express.json());
app.use(egRouter);
app.use('/todo', todoRouter);
connectDB();

app.get('/',(req,res)=>{
    res.send("Get Route is working!!!");
})

app.post('/',(req,res)=>{
    res.send("Post Route is working!");
})

app.put('/',(req,res)=>{
    res.send("Put Route is working!");
})

app.delete('/',(req,res)=>{
    res.send("Delete Route is working!");
})

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port http://localhost:${process.env.PORT}`);
})