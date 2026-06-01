import express, { Express } from "express"
import { createServer } from "http"
import WebSocket, { WebSocketServer } from "ws"


const app = express()                                    // создаёт приложение Express — объект для обычных HTTP-маршрутов(get/post...)
const httpServer = createServer(app)                     // создает сервер и передает ему express как обработчик этих запросов
const wss = new WebSocketServer ({server: httpServer})   // создаёт сервер WebSocket, привязанный к уже существующему HTTP-серверу
const PORT = 3001                                        // номер порта, на котором будет слушать httpServer (и HTTP /health, и ws://localhost:3001)
let counter = 0


app.get('/health', (req, res) => {                       // маршрут для проверки http
    res.send('ok')
})

wss.on('connection', (socket) => {                       // обработчик WebSocket
    console.log('client connected')

    socket.send(JSON.stringify({type: 'welcome'})) //отправка данных

    socket.on('message', (data) => {
        const text = String(data)
        try {
            const message = JSON.parse(text)

            if(message.type === 'ping') {
                socket.send(JSON.stringify({type: 'pong'}))
            }

            if(message.type === 'increment'){
                counter++
                sendAllUsers()
            }
            
        } catch (error) {
            return
        }
    })

    socket.on('close', () => console.log('client disconnected'))// реакция на отключение
})

httpServer.listen(PORT, () => {                          //запуск сервера
    console.log(`http and wss server running on http://localhost:${PORT}`)
})


const sendAllUsers = () => {
    wss.clients.forEach((client) => {
        if(client.readyState === WebSocket.OPEN){
            client.send(JSON.stringify({type: 'counter', value: counter}))
        }
    })
}
