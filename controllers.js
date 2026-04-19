import Joystick from 'joystick'
import fs from 'fs'

let controller1
let controller2

export function controllerConnect(io, gameRunState) {

    const connectedControlers = fs.readdirSync('/dev/input').filter(f => f.startsWith('js'))

    if(connectedControlers.includes('js0') && !controller1){
        controller1 = new Joystick(0, 3500, 350)

        console.log('player 1 controller connected')

        controller1.on('button', data => {
            if(!data.init){
                console.log('controller 1:', data)
            }

            if(data.number == 0 && data.value == 1){
                io.emit('controller-data', 'a')
            }
        })

        controller1.on('axis', data => {

            if(!data.init){
                console.log('controller 1:', data)
            }
            
            if(data.number == 6 && data.value > 0 && !gameRunState.gameRunning){
                io.emit('controller-data', 'right')
            }
            if(data.number == 6 && data.value < 0 && !gameRunState.gameRunning){
                io.emit('controller-data', 'left')
            }
            if(data.number == 7 && data.value > 0 && !gameRunState.gameRunning){
                io.emit('controller-data', 'down')
            }
            if(data.number == 7 && data.value < 0 && !gameRunState.gameRunning){
                io.emit('controller-data', 'up')
            }
        })
    }

    if(connectedControlers.includes('js1') && !controller2){
        controller2 = new Joystick(1, 3500, 350)

        console.log('player 2 controller connected')

        controller2.on('button', data => {
        console.log('controller 2:', data)
        if(data.number == 0 && data.value == 1){
            io.emit('controller-data', 'a')
        }
        })

        controller2.on('axis', data => {
        console.log('controller 2:', data)
        if(data.number == 6 && data.value > 0){
            io.emit('controller-data', 'right')
        }
        if(data.number == 6 && data.value < 0){
            io.emit('controller-data', 'left')
        }
        })
    }

}