const getController = (req,res)=>{
    res.send("Get Route is working!!");
}

const postController = (req,res)=>{
    res.send("Post Route is working!");
}
const putController = (req,res)=>{
    res.send("Put Route is working!");
}

const deleteController = (req,res)=>{
    res.send("Delete Route is working!👍");
}

module.exports = {
    getController,
    postController,
    putController,
    deleteController
}