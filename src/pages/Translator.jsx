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

// 🔥 stability + duplicate control
const predictionHistoryRef = useRef([])
const lastLetterRef = useRef("")

/////////////////////////
// 🎥 Camera start
/////////////////////////

useEffect(()=>{

navigator.mediaDevices
.getUserMedia({video:true})
.then(stream=>{
if(videoRef.current){
videoRef.current.srcObject = stream
}
})

},[])

/////////////////////////
// 🔁 Detection loop
/////////////////////////

useEffect(()=>{

const interval = setInterval(()=>{
captureFrame()
},500)   // ⚡ faster response

return ()=>clearInterval(interval)

},[])

function captureFrame(){

const video = videoRef.current
const canvas = canvasRef.current

if(!video || video.readyState !== 4) return

canvas.width = video.videoWidth
canvas.height = video.videoHeight

const ctx = canvas.getContext("2d")
ctx.drawImage(video,0,0)

const image = canvas.toDataURL("image/jpeg")

sendFrame(image)
}

/////////////////////////
// 🚀 Send frame
/////////////////////////

async function sendFrame(image){

try{

const base64 = image.split(",")[1]

const response = await fetch("http://127.0.0.1:8000/predict",{
method:"POST",
headers:{ "Content-Type":"application/json" },
body:JSON.stringify({image:base64})
})

const data = await response.json()

console.log("Backend:", data)

if(!data.letter) return

handleStablePrediction(data)

}catch(err){
console.error("Error:",err)
}

}

/////////////////////////
// 🧠 Stability logic
/////////////////////////

function handleStablePrediction(data){

const current = data.letter

// add to buffer
predictionHistoryRef.current.push(current)

// keep last 5 predictions
if(predictionHistoryRef.current.length > 5){
predictionHistoryRef.current.shift()
}

// count frequency
const freq = {}
predictionHistoryRef.current.forEach(l=>{
freq[l] = (freq[l] || 0) + 1
})

// find most frequent letter
let stable = ""
let max = 0

for(let key in freq){
if(freq[key] > max){
max = freq[key]
stable = key
}
}

// 🔥 accept only stable predictions
if(max >= 3 && stable !== lastLetterRef.current){

setSign(stable)

// 🔥 update sentence in sync
setSentence(prev => prev + stable)

lastLetterRef.current = stable

}

}

/////////////////////////
// 🔊 Voice (optional)
/////////////////////////

function speak(text){

const speech = new SpeechSynthesisUtterance(text)
speech.lang = language==="Marathi" ? "mr-IN" : "en-US"

window.speechSynthesis.cancel()
window.speechSynthesis.speak(speech)

}

/////////////////////////
// 🧹 Clear sentence
/////////////////////////

function clearSentence(){

if(sentence.trim() !== ""){
setHistory(prev => [sentence, ...prev])
}

setSentence("")
lastLetterRef.current = ""
predictionHistoryRef.current = []

}

/////////////////////////
// 🧹 Clear history
/////////////////////////

function clearHistory(){
setHistory([])
}

/////////////////////////
// 🎨 UI
/////////////////////////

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
<h3 className="text-gray-400">Detected Letter</h3>
<p className="text-3xl font-bold">
{sign || "Waiting..."}
</p>
</div>

<div>
<h3 className="text-gray-400">Word / Sentence</h3>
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