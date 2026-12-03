/// <reference lib="webworker" />
/**
 * Worker que ejecuta un servicio. Se crea uno nuevo por ejecución y se termina al responder o a los 1,5 s.
 * Antes de ejecutar nada, retira del ámbito global (y de su cadena de prototipos) todo lo que permitiría salir
 * del Worker: red, almacenamiento, otros workers e importación de scripts. En Firebase Hosting, además, este
 * archivo se sirve con `Content-Security-Policy: connect-src 'none'` (firebase.json). Ver docs/adr/0004.
 */
import { executeService, type SimRequest } from './execute'

const reply = self.postMessage.bind(self)
const BLOCKED = ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'importScripts', 'indexedDB', 'caches',
  'Worker', 'SharedWorker', 'BroadcastChannel', 'Request', 'Notification', 'cookieStore', 'storageBuckets', 'FileSystemHandle',
  // la respuesta solo sale por `reply` (ya enlazado): el código del servicio no puede falsificarla
  'postMessage', 'close']

for (const name of BLOCKED) {
  for (let o: object | null = self; o; o = Object.getPrototypeOf(o)) {
    try { delete (o as Record<string, unknown>)[name] } catch { /* propiedad fija */ }
  }
  try { Object.defineProperty(self, name, { value: undefined, writable: false, configurable: false }) } catch { /* ya bloqueada */ }
}
try { Object.defineProperty(navigator, 'storage', { value: undefined }) } catch { /* sin storage */ }

self.onmessage = (e: MessageEvent<{ code: string; request: SimRequest }>) => {
  reply(executeService(e.data.code, e.data.request))
}
