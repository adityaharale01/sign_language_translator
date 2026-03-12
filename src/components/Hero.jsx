import { Link } from "react-router-dom"

export default function Hero(){

return(

<section className="min-h-screen flex items-center justify-center bg-gradient-to-b from-black to-gray-900 text-white">

<div className="text-center max-w-3xl px-6">

<h1 className="text-6xl font-bold leading-tight">

AI Sign Language Translator

</h1>

<p className="mt-6 text-xl text-gray-400">

Break communication barriers with real-time AI powered sign language translation.

</p>

<Link to="/translator">

<button className="mt-10 bg-blue-600 hover:bg-blue-700 px-10 py-4 rounded-xl text-lg shadow-lg">

Start Translating

</button>

</Link>

</div>

</section>

)

}