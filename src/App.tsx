import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLogin from './pages/Login/Login'
import Products from './pages/Products/Products'
// import userProduct from './pages/User/Products'
import './App.css'

function App() {


  return (
    <Router>

      <Routes>
        <Route path="/" element={<AdminLogin />} /> 
         <Route path="/products" element={<Products />} /> 
          {/* <Route path="/userproducts" element={<userProduct/>} />  */}
      </Routes>
    </Router>
  )
}

export default App
