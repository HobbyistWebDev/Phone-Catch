import './style.css'
import FallAnalyzer from './fallAnalyzer'

const scoreHeader = document.getElementById("Score")!
const highScoreHeader = document.getElementById("HighScore")!
const playButton = document.getElementById("PlayButton")!

const fallAnalyzer = new FallAnalyzer(2.5, 10, 15)

let isPlaying = false

let hasListener = false
async function requestMotion()
{
  if (typeof (DeviceMotionEvent as any)?.requestPermission === 'function') {
    const perm = await (DeviceMotionEvent as any).requestPermission()
    return perm === "granted" ? true : false
  } else {return true}
}

function handleMotion(e: DeviceMotionEvent)
{
  if (!isPlaying) {return}
  if (!e.accelerationIncludingGravity) {return}
  fallAnalyzer.push(e.accelerationIncludingGravity, e.interval)

  scoreHeader.textContent = fallAnalyzer.getHeight().toFixed(3) + " m"
}

fallAnalyzer.onLandStop = () => {
  handlePlay()
}

async function handlePlay()
{
  if (!await requestMotion()) {return}
  if (!hasListener) {
    window.addEventListener("devicemotion", handleMotion)
    hasListener = true
  }

  if (isPlaying) {
    //Init Stop
    isPlaying = false
  } else {
    //Init Start
    isPlaying = true
    fallAnalyzer.start()
  }

  playButton.textContent = isPlaying ? "Stop" : "Play"
}



playButton!.addEventListener("click", handlePlay)
