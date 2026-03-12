import { Link } from "react-router-dom"

export default function Navbar(){

return(

<nav className="flex justify-between items-center px-12 py-6 bg-black text-white">

<h1 className="text-2xl font-bold tracking-wide">
SignAI
</h1>

<div className="flex gap-8 text-gray-300">

<Link to="/" className="hover:text-white">Home</Link>

<Link to="/translator" className="hover:text-white">
Translator
</Link>

</div>

</nav>

)

}