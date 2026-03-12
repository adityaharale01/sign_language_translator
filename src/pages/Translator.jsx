import { useRef, useEffect, useState } from "react"
import Navbar from "../components/Navbar"
import { motion } from "framer-motion"

export default function Translator(){

const videoRef = useRef(null)
const canvasRef = useRef(null)

const [sign,setSign] = useState("")
const [sentence,setSentence] = useState("")
const [history,setHistory] = useState([])
const [language,setLanguage] = useState("English")
const [lastSign,setLastSign] = useState("")

const dictionary = {

hello:{English:"Hello",Marathi:"नमस्कार"},
thanks:{English:"Thank you",Marathi:"धन्यवाद"},
help:{English:"help",Marathi:"मदत"},
yes:{English:"yes",Marathi:"हो"},
no:{English:"no",Marathi:"नाही"}

}

// camera start
useEffect(()=>{

navigator.mediaDevices
.getUserMedia({video:true})
.then(stream=>{
videoRef.current.srcObject = stream
})

},[])

// detection loop
useEffect(()=>{

const interval = setInterval(()=>{

captureFrame()

},400)

return ()=>clearInterval(interval)

},[language,lastSign])

function captureFrame(){

const video = videoRef.current
const canvas = canvasRef.current

if(!video) return

canvas.width = video.videoWidth
canvas.height = video.videoHeight

const ctx = canvas.getContext("2d")

ctx.drawImage(video,0,0)

const image = canvas.toDataURL("image/jpeg")

sendFrame(image)

}

async function sendFrame(image){

const base64 = image.split(",")[1]

const response = await fetch("http://127.0.0.1:8000/predict",{

method:"POST",
headers:{ "Content-Type":"application/json" },
body:JSON.stringify({image:base64})

})

const data = await response.json()

if(!data.sign) return

if(data.sign !== lastSign){

const translated = dictionary[data.sign]?.[language] || data.sign

setSign(translated)

buildSentence(translated)

speak(translated)

setLastSign(data.sign)

}

}

// smart sentence builder
function buildSentence(word){

setSentence(prev => {

let updated = prev + " " + word

// grammar rules
updated = updated
.replace("hello i", "Hello I")
.replace("i am", "I am")
.replace("help me", "help me")
.replace("yes i", "Yes I")

return updated

})

}

// voice
function speak(text){

const speech = new SpeechSynthesisUtterance(text)

speech.lang = language==="Marathi" ? "mr-IN" : "en-US"

window.speechSynthesis.speak(speech)

}

// clear sentence
function clearSentence(){

if(sentence.trim() !== ""){

setHistory(prev => [sentence, ...prev])

}

setSentence("")
}

// clear history
function clearHistory(){

setHistory([])

}

return(

<div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-white">

<Navbar/>

<div className="max-w-7xl mx-auto px-6 py-16">

<h1 className="text-4xl font-bold mb-10 text-center">
Live Sign Translator
</h1>

<div className="grid md:grid-cols-3 gap-8">

{/* Camera */}

<motion.div
initial={{opacity:0,y:50}}
animate={{opacity:1,y:0}}
transition={{duration:0.6}}
className="bg-gray-800 p-6 rounded-2xl shadow-xl"
>

<h2 className="mb-4 text-gray-400">
Camera
</h2>

<video
ref={videoRef}
autoPlay
className="rounded-xl w-full"
/>

<canvas ref={canvasRef} className="hidden"/>

</motion.div>

{/* Translator */}

<motion.div
initial={{opacity:0,y:50}}
animate={{opacity:1,y:0}}
transition={{duration:0.6}}
className="bg-gray-800 p-8 rounded-2xl space-y-6 shadow-xl"
>

<div>

<h3 className="text-gray-400">
Detected Sign
</h3>

<p className="text-3xl font-bold">
{sign || "Waiting..."}
</p>

</div>

<div>

<h3 className="text-gray-400">
Sentence
</h3>

<p className="text-xl min-h-[60px]">
{sentence || "..."}
</p>

</div>

<div className="flex gap-3">

<button
onClick={clearSentence}
className="bg-red-500 px-4 py-2 rounded-lg"
>
Clear Sentence
</button>

<select
value={language}
onChange={(e)=>setLanguage(e.target.value)}
className="bg-black border border-gray-700 p-2 rounded-lg"
>

<option>English</option>
<option>Marathi</option>

</select>

</div>

</motion.div>

{/* History */}

<motion.div
initial={{opacity:0,y:50}}
animate={{opacity:1,y:0}}
transition={{duration:0.6}}
className="bg-gray-800 p-6 rounded-2xl shadow-xl"
>

<h2 className="mb-4 text-gray-400">
Conversation History
</h2>

<div className="space-y-2 max-h-[300px] overflow-y-auto">

{history.length===0 && (
<p className="text-gray-500">No history yet</p>
)}

{history.map((item,index)=>(
<div key={index} className="bg-gray-700 p-2 rounded">
{item}
</div>
))}

</div>

<button
onClick={clearHistory}
className="mt-4 bg-gray-700 px-3 py-2 rounded"
>
Clear History
</button>

</motion.div>

</div>

</div>

</div>

)

}