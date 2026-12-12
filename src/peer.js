// Exchange complete descriptions manually so there is no signaling service,
// STUN lookup or relay. Only the two browsers exchange game traffic.
const prefix = 'KS1-'
function unpack(text, type) {
  try {
    const code = text.replace(/\s/g, '')
    if (!code.startsWith(prefix) || code.length > 32768) throw Error()
    const desc = JSON.parse(atob(code.slice(prefix.length)))
    if (
      desc.type !== type ||
      typeof desc.sdp !== 'string' ||
      !/^m=application /m.test(desc.sdp) ||
      /^m=(audio|video) /m.test(desc.sdp)
    )
      throw Error()
    return { type, sdp: desc.sdp }
  } catch {
    throw Error(
      'Paste the complete ' + (type === 'offer' ? 'invite' : 'reply') + ' code from the other player.',
    )
  }
}

export function createPeer(host, { connected, message, lost, ping }) {
  const pc = new RTCPeerConnection({ iceServers: [] })
  let channel,
    heartbeat,
    timeout,
    closed = false
  let lastMessage = performance.now()
  function close() {
    closed = true
    clearTimeout(timeout)
    clearInterval(heartbeat)
    channel?.close()
    pc.close()
  }
  function fail() {
    if (closed) return
    close()
    lost()
  }
  function send(packet) {
    if (closed || channel?.readyState !== 'open') return
    channel.send(JSON.stringify(packet))
  }
  function bind(dc) {
    if (channel || dc.label !== 'karate-slop-v1') return dc.close()
    channel = dc
    channel.onclose = channel.onerror = fail
    channel.onmessage = ({ data }) => {
      if (closed || typeof data !== 'string' || data.length > 4096) return
      let packet
      try {
        packet = JSON.parse(data)
      } catch {
        return fail()
      }
      lastMessage = performance.now()
      if (packet?.type === 'ping') send({ type: 'pong', time: packet.time })
      else if (packet?.type === 'pong') ping(Math.max(0, Math.round(lastMessage - packet.time)))
      else if (!packet || typeof packet.type !== 'string' || packet.type === 'leave') fail()
      else message(packet)
    }
    channel.onopen = () => {
      if (closed) return
      clearTimeout(timeout)
      lastMessage = performance.now()
      const pulse = () => {
        if (performance.now() - lastMessage > 15000) return fail()
        send({ type: 'ping', time: performance.now() })
      }
      heartbeat = setInterval(pulse, 1500)
      pulse()
      connected()
    }
  }
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') fail()
  }
  if (host) bind(pc.createDataChannel('karate-slop-v1'))
  else pc.ondatachannel = (e) => bind(e.channel)

  async function localCode() {
    await pc.setLocalDescription()
    if (pc.iceGatheringState !== 'complete') {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 4500)
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') {
            clearTimeout(timer)
            resolve()
          }
        }
      })
    }
    if (closed) return
    const { type, sdp } = pc.localDescription
    if (!sdp.includes('a=candidate:'))
      throw Error('No direct connection available. Check your network or try another browser.')
    return prefix + btoa(JSON.stringify({ type, sdp }))
  }
  async function accept(text) {
    const desc = unpack(text, host ? 'answer' : 'offer')
    await pc.setRemoteDescription(desc)
    if (host) timeout = setTimeout(fail, 18000)
    else return localCode()
  }
  return { localCode, accept, send, close }
}
