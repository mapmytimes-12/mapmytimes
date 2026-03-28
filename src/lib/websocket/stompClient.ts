import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL
let client: Client | null = null

export function getStompClient(): Client {
  if (!client) {
    client = new Client({
      webSocketFactory: () =>
        new SockJS(`${WS_URL}/ws`),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onStompError: (f) =>
        console.error('STOMP error:', f.headers?.message),
    })
  }
  return client
}

export function connectStomp(
  token?: string, onConnect?: () => void
): Client {
  const c = getStompClient()
  if (token) c.connectHeaders = {
    Authorization: `Bearer ${token}`
  }
  c.onConnect = () => { onConnect?.() }
  if (!c.active) c.activate()
  return c
}

export function disconnectStomp() {
  client?.deactivate()
  client = null
}

export function publishMessage(dest: string, body: object) {
  const c = getStompClient()
  if (c.active) c.publish({
    destination: dest,
    body: JSON.stringify(body)
  })
}
