import request from './request'

function aesEncrypt(plaintext, keyBase64, ivBase, randomPrefixLength = 4) {
  const keyBytes = Uint8Array.from(atob(keyBase64), c => c.charCodeAt(0))
  const ivBytes = new Uint8Array(16)
  const ivSrc = new TextEncoder().encode(ivBase)
  for (let i = 0; i < 16 && i < ivSrc.length; i++) ivBytes[i] = ivSrc[i]
  const prefixBytes = new Uint8Array(randomPrefixLength)
  crypto.getRandomValues(prefixBytes)
  const plaintextBytes = new TextEncoder().encode(plaintext)
  const fullPlaintext = new Uint8Array(prefixBytes.length + plaintextBytes.length)
  fullPlaintext.set(prefixBytes, 0)
  fullPlaintext.set(plaintextBytes, prefixBytes.length)
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['encrypt'])
    .then(key => crypto.subtle.encrypt({ name: 'AES-CBC', iv: ivBytes }, key, fullPlaintext))
    .then(encrypted => btoa(String.fromCharCode(...new Uint8Array(encrypted))))
}

export const authApi = {
  getEncryptionConfig: () => request.get('/auth/encryption-config'),
  login: async (credentials) => {
    let password = credentials.password
    let keyId = null
    try {
      const config = await authApi.getEncryptionConfig()
      if (config?.aesKey) {
        password = await aesEncrypt(password, config.aesKey, config.ivBase || 'AutoWinStudioIV1', config.randomPrefixLength || 4)
        keyId = config.keyId
      }
    } catch (e) { /* fallback to plain text */ }
    const body = { username: credentials.username, password }
    if (keyId) body.keyId = keyId
    return request.post('/auth/login', body)
  },
  logout: () => request.post('/auth/logout'),
  rotateKey: () => request.post('/auth/admin/rotate-key'),
}
