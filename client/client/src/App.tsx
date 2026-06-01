import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {

  const WS_URL = 'ws://localhost:3001'

  const [count, setCount] = useState<number>(0)
  const [status, setStatus] = useState<'disconnected' | 'connected'>('disconnected')
  const [lastMessage, setLastMessage] = useState<string>('')

  const websocketRef = useRef<WebSocket | null>(null)          //тут хранится ws соединение

  useEffect(()=>{
    websocketRef.current = new WebSocket(WS_URL)               // создаем соединение один раз при загрузке

    websocketRef.current.onopen = () => setStatus('connected')     // соединение открылось - меняем статус
    websocketRef.current.onclose = () => setStatus('disconnected') // соединение закрылось - меняем статус

    websocketRef.current.onmessage = (event) => {              // пришло сообщение (event.data -> string)
      setLastMessage(event.data)
      try {
        const message = JSON.parse(event.data)
        if(message.type === 'counter'){
          setCount(message.value)
        }
      } catch (error) {
        return
      }
    }

    return () => {                                             // без этого при hot reload будет постоянное подключение(client connected)
      websocketRef.current?.close()
      websocketRef.current = null
    }

  }, [])

  const sendPing = () => {
    if(!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) return 
    //  ↑ установленно ли соединение            ↑ в каком состоянии это соединение прямо сейчас
    websocketRef.current.send(JSON.stringify( {type: 'ping'} ))
  }

  const increment = () => {
    if(!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) return 
    websocketRef.current.send(JSON.stringify({type: 'increment'}))
  }

  return (
    <>
      <p>Статус: {status}</p>
      <p>сообщение: {lastMessage}</p>
      <p>счетчик {count}</p>

      <button onClick={sendPing} disabled={status === 'disconnected'}>PING</button>
      <button onClick={increment} disabled={status === 'disconnected'}>+1 к счетчику</button>
    </>
  )
}

export default App
