import React from 'react'
import Child from './Child'

const Parent = () => {
  return (
    <div>
        <Child name = "rithun"
               email = "rithun@gamil.com"
               mobile = {989387282839}
               mark = {[92,93,95,97,98]}
               dept = {{
                    PL : "JavaScript",
                    Stack : "MERN"
               }}
               isActive = {true}
               />
        <Child name = "siva"
               email = "siva@gamil.com"
               mobile = {9282728299}
               mark = {[92,93,95,97,98]}
               dept = {{
                    PL : "JavaScript",
                    Stack : "MERN"
               }}
               isActive = {false}
               />
    </div>
  )
}

export default Parent