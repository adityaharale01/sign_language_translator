export default function Features(){

return(

<section className="bg-gray-900 text-white py-24">

<div className="max-w-6xl mx-auto px-6">

<h2 className="text-4xl font-bold text-center mb-16">

Features

</h2>

<div className="grid md:grid-cols-3 gap-10">

<div className="bg-gray-800 p-8 rounded-xl">

<h3 className="text-2xl font-semibold">
Real-Time Detection
</h3>

<p className="mt-4 text-gray-400">
AI detects sign language gestures instantly using your webcam.
</p>

</div>

<div className="bg-gray-800 p-8 rounded-xl">

<h3 className="text-2xl font-semibold">
Multi-Language Support
</h3>

<p className="mt-4 text-gray-400">
Translate detected signs into English or Marathi in real time.
</p>

</div>

<div className="bg-gray-800 p-8 rounded-xl">

<h3 className="text-2xl font-semibold">
Emergency Alert
</h3>

<p className="mt-4 text-gray-400">
Send instant help alerts when emergency signs are detected.
</p>

</div>

</div>

</div>

</section>

)

}