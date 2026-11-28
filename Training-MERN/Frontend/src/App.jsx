import React from 'react'
import Navbar from './component/Navbar'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Service from './pages/Service'
import Parent from './component/Parent'
import Counter from './component/Counter'
import Login from './Auth/Login'
import Effect from './Hooks/Effect'
import FetchApi from './Hooks/FetchApi'
import Reducer from './Hooks/Reducer'
import NameContext from './Hooks/NameContext'

const App = () => {
  // message = "<script>alert('Hacked!!!')</script>"
//   const message = "<image src = x onError = {alert('xss')}>"
//   return (
//     <div dangerouslySetInnerHTML={{
//       __html : message
//     }}>
//       </div>
//   )
// }
  return (
  <>  {/* Fragment Trag */}

  
  {/* <p className="text-5xl font-bold bg-blue-600">Welcome</p> */}
  
  
 
 
  

      <Navbar></Navbar>
       <Login />
      {/* <Counter /> */}
      {/* <Effect /> */}
      {/* <FetchApi /> */}
    
      {/* <Reducer /> */}
      {/* <Parent /> */}
      
      {/* <Home  name = "abdul"/>
      <Contact /> */}
      {/* <About />
      <Contact />
      <Service /> */}
</> 

 
  )
}

export default App