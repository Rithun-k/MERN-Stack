import React,{createContext} from 'react'


const NameContext = createContext();
export const ConstProvider = ({children}) => {
    let data = {name : "abdul"};
  return (
    
        <NameContext.Provider value ={data}>
            {children}
        </NameContext.Provider>
  )
}

export default NameContext