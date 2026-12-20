import './style.css'
import FallAnalyzer from './fallAnalyzer'
import setMarkedTimeout from './markedTimeout'

const scoreHeader = document.getElementById("Score")!
const highScoreHeader = document.getElementById("HighScore")!
const playButton = document.getElementById("PlayButton")!
const timerVisual = document.getElementById("TimerVisual")!

let session_id: null | number = null
const session_dur = 10000
let session_curr_time = session_dur

const savedHighScore = localStorage.getItem("HighScore")
let highScore = savedHighScore === null ? 0 : Number(savedHighScore)
highScoreHeader.textContent = "Best: " + highScore.toFixed(2) + " m"
let score = 0

const fallAnalyzer = new FallAnalyzer(4.5, 10, 15)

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

  score = fallAnalyzer.getHeight()
  scoreHeader.textContent = score.toFixed(2) + " m"
}

fallAnalyzer.onLandStop = () => {

  if (score > highScore) {
    highScore = score
    highScoreHeader.textContent = "Best: " + score.toFixed(2) + " m"
    localStorage.setItem("HighScore", String(highScore))
  }
  handlePlay()
}

let lastTime: null | number = null
function animateTimer(time: number)
{
  if (lastTime === null) {lastTime = time}
  const dt = time - lastTime
  lastTime = time

  if (isPlaying)
  {
    session_curr_time -= dt
  } else {
    session_curr_time += dt * 16
    session_curr_time = Math.min(session_curr_time, session_dur)
  }

  timerVisual.setAttribute("value", String(session_curr_time/session_dur))
  requestAnimationFrame(animateTimer)
}
requestAnimationFrame(animateTimer)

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
    session_id = null
  } else {
    //Init Start
    isPlaying = true
    fallAnalyzer.start()
    session_curr_time = session_dur
    session_id = setMarkedTimeout((id) => {
      if (id === session_id) {
        handlePlay()
      }
    }, session_dur)
  }

  playButton.textContent = isPlaying ? "Stop" : "Play"
}



playButton!.addEventListener("click", handlePlay)
