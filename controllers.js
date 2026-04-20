import Joystick from 'joystick'

let controller1 = null
let reconnecting = false
let connectAttempt = false

export function controllerConnect(io, gameRunState) {

    const reconnect = () => {
        if (reconnecting) return
        reconnecting = true

        if (controller1) {
            controller1.removeAllListeners()
            controller1 = null
        }

        console.log('Reconnecting in 1s...')

        setTimeout(() => {
            reconnecting = false
            controllerConnect(io, gameRunState)
        }, 1000)
    }

    try {
        controller1 = new Joystick(0, 3500, 350)

        connectAttempt = false
        console.log('player 1 controller connected')

        controller1.on('button', data => {
            if (!data.init) {
                console.log('controller 1:', data)
            }

            if (data.number == 0 && data.value == 1) {
                io.emit('controller-data', 'a')
            }
        })

        controller1.on('axis', data => {
            if (!data.init) {
                console.log('controller 1:', data)
            }

            if (data.number == 0 && data.value > 32700 && !gameRunState.gameRunning) {
                io.emit('controller-data', 'right')
            }
            if (data.number == 0 && data.value < -32700 && !gameRunState.gameRunning) {
                io.emit('controller-data', 'left')
            }
            if (data.number == 1 && data.value > 32700 && !gameRunState.gameRunning) {
                io.emit('controller-data', 'down')
            }
            if (data.number == 1 && data.value < -32700 && !gameRunState.gameRunning) {
                io.emit('controller-data', 'up')
            }
        })

        controller1.on('error', (err) => {
            if(!connectAttempt){
                console.log('player 1 controller not found')
                connectAttempt = true
            }
            reconnect()
        })

    } catch(err){
        console.log('failed to connect:', err.message)
        reconnect()
    }
}