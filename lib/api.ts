// ── API Helper with Retry, Timeout, and Error Classification ──

export class ApiError extends Error {
  status: number
  retryable: boolean

  constructor(message: string, status: number, retryable = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryable = retryable
  }
}

interface FetchOptions {
  method?: string
  body?: any
  timeoutMs?: number
  maxRetries?: number
  retryDelayMs?: number
  signal?: AbortSignal
}

const DEFAULT_TIMEOUT = 30_000
const DEFAULT_MAX_RETRIES = 2
const DEFAULT_RETRY_DELAY = 1_000

/**
 * Fetch wrapper with automatic retry for transient errors,
 * timeout support, and structured error handling.
 */
export async function apiFetch<T = any>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const {
    method = 'POST',
    body,
    timeoutMs = DEFAULT_TIMEOUT,
    maxRetries = DEFAULT_MAX_RETRIES,
    retryDelayMs = DEFAULT_RETRY_DELAY,
    signal: externalSignal,
  } = options

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), timeoutMs)

    // Link external signal
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timeout)
        throw new ApiError('요청이 취소되었어요.', 0, false)
      }
      externalSignal.addEventListener('abort', () => controller.abort(), { once: true })
    }

    try {
      const response = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      })

      clearTimeout(timeout)

      if (response.ok) {
        return (await response.json()) as T
      }

      const data = await response.json().catch(() => ({}))
      const errorMsg = data?.error || `서버 오류가 발생했어요 (${response.status})`
      const retryable = response.status >= 500 || response.status === 429

      if (response.status === 429) {
        const retryAfter = parseInt(response.headers.get('Retry-After') || '5', 10) * 1000
        if (attempt < maxRetries) {
          await delay(retryAfter)
          continue
        }
      }

      lastError = new ApiError(errorMsg, response.status, retryable)

      if (!retryable || attempt >= maxRetries) {
        throw lastError
      }
    } catch (err: any) {
      clearTimeout(timeout)

      if (err instanceof ApiError) {
        if (!err.retryable || attempt >= maxRetries) throw err
        lastError = err
      } else if (err?.name === 'AbortError') {
        if (externalSignal?.aborted) {
          throw new ApiError('요청이 취소되었어요.', 0, false)
        }
        lastError = new ApiError('응답 시간이 초과되었어요. 다시 시도해주세요.', 408, true)
        if (attempt >= maxRetries) throw lastError
      } else {
        // Network error
        lastError = new ApiError(
          navigator.onLine
            ? '서버와 연결할 수 없어요. 잠시 후 다시 시도해주세요.'
            : '인터넷 연결을 확인해주세요. 📡',
          0,
          true
        )
        if (attempt >= maxRetries) throw lastError
      }
    }

    // Wait before retrying (exponential backoff)
    if (attempt < maxRetries) {
      await delay(retryDelayMs * Math.pow(2, attempt))
    }
  }

  throw lastError || new ApiError('알 수 없는 오류가 발생했어요.', 0, false)
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
