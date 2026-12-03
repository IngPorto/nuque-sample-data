import type { SimRequest, SimResponse } from './execute'

export const TIME_LIMIT_MS = 1500

/** Ejecuta un servicio en un Worker nuevo. Si no responde a tiempo, lo termina (bucle infinito o código pesado). */
export function runService(code: string, request: SimRequest): Promise<SimResponse> {
  return new Promise(resolve => {
    const worker = new Worker(new URL('./service.worker.ts', import.meta.url), { type: 'module', name: 'service' })
    const timer = setTimeout(() => {
      worker.terminate()
      resolve({ responded: false, status: 500, type: 'text', body: '', logs: [], warnings: [], steps: 0, error: { kind: 'timeout', message: `> ${TIME_LIMIT_MS} ms` } })
    }, TIME_LIMIT_MS)
    worker.onmessage = (e: MessageEvent<SimResponse>) => { clearTimeout(timer); worker.terminate(); resolve(e.data) }
    worker.onerror = ev => {
      clearTimeout(timer); worker.terminate()
      resolve({ responded: false, status: 500, type: 'text', body: '', logs: [], warnings: [], steps: 0, error: { kind: 'other', message: ev.message || 'worker error' } })
    }
    worker.postMessage({ code, request })
  })
}
