import express from 'express'
import path from 'path'
import fs from 'fs'
import { spawn } from 'child_process'
import { fileURLToPath } from 'url'
import {internalIpV4 } from 'internal-ip'
import { Server } from 'socket.io'
import http from 'http'
import { controllerConnect } from './controllers.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const ipAddress = await internalIpV4()
const port = process.env.PORT || 3001

app.use(express.static(path.join(__dirname, 'public')))
app.use(express.urlencoded({ extended: false }))
app.use(express.text())

const server = http.createServer(app)
const io = new Server(server)

const gameDir = '/home/will/software/games/xemu/games/'
const boxArtDir = '/home/will/software/games/xemu/box-art/'

const gameRunState = {
  gameRunning: false
}

// copy box art to public folder
let boxArt = fs.readdirSync(boxArtDir)
boxArt.forEach(image => {
  fs.copyFileSync(boxArtDir + image, './public/images/box-art/' + image)
})

let gameList = fs.readdirSync(gameDir)

gameList.forEach((game, index) => {
    gameList[index] = gameList[index].split('.xiso.iso').join('')
})

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'))
})

app.get('/game-list', (req, res) => {
  res.send(JSON.stringify(gameList))
})

app.post('/launch-game', (req, res) => {

  if(gameRunState.gameRunning) return

  gameRunState.gameRunning = true
  const gameSelection = req.body

  let child = spawn('/home/will/software/games/xemu/xemu_launch.sh', [gameSelection], { stdio: 'inherit' })
  
  child.stdout.on('close', (code) => {
    console.log(code)
    gameRunState.gameRunning = false
  })

  child.on('error', console.error)
})

server.listen(port, () => {
  console.log('http://' + ipAddress + ':' + port)
})

io.on('connection', (socket) => {
  console.log('frontend connected')

  controllerConnect(io, gameRunState)

  // setInterval(()=>{controllerConnect(io)}, 1000)
})