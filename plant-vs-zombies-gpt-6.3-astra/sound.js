// All sample playback uses the local Sound recordings, even when offline.
import { Vector3 } from 'three'
import { zAt } from './level.js'
import { cues } from './assets/audio/cues.js'

const spacing = {
  shot: 0.075,
  hit: 0.08,
  step: 0.32,
  bite: 0.31,
  fall: 0.25,
  groan: 3.8,
  sprout: 0.6,
  mower: 0.42,
}
const samples = {
  shot: ['pop', 'puff'],
  groan: ['snarl', 'moan', 'grunt'],
  step: ['left', 'right'],
}

export function lawnSound(camera, button) {
  const storageKey = 'lawn-muted-v1'
  let muted = false
  try {
    muted = localStorage.getItem(storageKey) === '1'
  } catch {}
  let ctx,
    master,
    buffers,
    bed,
    playing = false,
    unavailable = false,
    generation = 0
  const voices = new Set(),
    last = new Map(),
    indices = new Map(),
    point = new Vector3()
  const data = Promise.all(
    ['effects.wav', 'backyard.wav'].map(async (name) => {
      const response = await fetch('./assets/audio/' + name)
      if (!response.ok) throw Error('Could not load ' + name)
      return response.arrayBuffer()
    }),
  ).catch(failed)
  function failed(error) {
    unavailable = true
    console.error('Game audio unavailable', error)
    label()
  }
  function label() {
    button.setAttribute('aria-pressed', String(!muted && !unavailable))
    button.title = unavailable
      ? 'Audio unavailable'
      : muted
        ? 'Unmute (M)'
        : 'Mute (M)'
    button.setAttribute('aria-label', button.title)
    button.disabled = unavailable
  }
  function unlock() {
    if (muted || unavailable) return
    if (!ctx) {
      try {
        ctx = new AudioContext({ latencyHint: 'interactive' })
        master = ctx.createGain()
        const limiter = ctx.createDynamicsCompressor()
        limiter.threshold.value = -10
        limiter.knee.value = 5
        limiter.ratio.value = 8
        limiter.attack.value = 0.003
        limiter.release.value = 0.17
        master.connect(limiter).connect(ctx.destination)
        buffers = data
          .then(
            (files) =>
              files &&
              Promise.all(files.map((file) => ctx.decodeAudioData(file))),
          )
          .catch(failed)
      } catch (error) {
        failed(error)
        return
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(failed)
  }
  function stopAll() {
    generation++
    last.clear()
    if (!ctx) return
    const now = ctx.currentTime
    for (const voice of voices) {
      voice.volume.gain.cancelScheduledValues(now)
      voice.volume.gain.setTargetAtTime(0, now, 0.007)
      voice.source.stop(now + 0.04)
    }
    bed = null
  }
  function emit(
    buffer,
    volume,
    pan,
    rate,
    offset,
    duration,
    delay = 0,
    loop = false,
    sweep = 0,
  ) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      stereo = ctx.createStereoPanner()
    const when = ctx.currentTime + delay
    gain.gain.value = loop ? 0 : volume
    if (loop) gain.gain.linearRampToValueAtTime(volume, when + 0.55)
    source.buffer = buffer
    source.loop = loop
    source.playbackRate.value = rate
    stereo.pan.setValueAtTime(pan, when)
    if (sweep) stereo.pan.linearRampToValueAtTime(-pan, when + sweep)
    source.connect(gain).connect(stereo).connect(master)
    const voice = { source, volume: gain }
    voices.add(voice)
    source.onended = () => {
      voices.delete(voice)
      source.disconnect()
      gain.disconnect()
      stereo.disconnect()
    }
    if (loop) source.start(when)
    else source.start(when, offset, duration)
    return voice
  }
  async function ambient() {
    if (!playing || muted || unavailable || bed || !buffers) return
    const id = generation,
      clips = await buffers
    if (id === generation && clips && !bed && playing && !muted)
      bed = emit(clips[1], 0.4, 0, 1, 0, 0, 0, true)
  }
  async function cue(name, x = 0, row = 1, options = {}) {
    if (!ctx || muted || unavailable || document.hidden) return
    const id = generation,
      start = ctx.currentTime
    if (start - (last.get(name) ?? -Infinity) < (spacing[name] ?? 0.035)) return
    last.set(name, start)
    const clips = await buffers
    if (
      !clips ||
      id !== generation ||
      document.hidden ||
      ctx.currentTime - start > 0.4
    )
      return
    const variants = samples[name] || [name],
      index = indices.get(name) || 0
    indices.set(name, (index + 1) % variants.length)
    const [offset, len, gain, variation] = cues[variants[index]]
    const rate = (options.rate ?? 1) * (1 + (Math.random() - 0.5) * variation)
    point.set(x, 0.68, zAt(row)).project(camera)
    const pan = options.center
      ? 0
      : Math.max(-0.81, Math.min(0.81, point.x * 0.9))
    emit(
      clips[0],
      gain * (options.gain ?? 1),
      pan,
      rate,
      offset,
      len,
      options.delay,
      false,
      name === 'mower' ? len / rate : 0,
    )
  }
  function wave(active) {
    if (playing === active) return
    playing = active
    if (active) ambient()
    else stopAll()
  }
  function toggle() {
    muted = !muted
    try {
      localStorage.setItem(storageKey, muted ? '1' : '0')
    } catch {}
    label()
    if (muted) stopAll()
    else {
      unlock()
      ambient()
      cue('select', 0, 1, { center: true })
    }
  }
  function finish(won) {
    wave(false)
    if (won) {
      cue('collect', 0, 1, { center: true, gain: 1.15 })
      cue('sprout', 0, 1, { delay: 0.23, center: true, rate: 1.18 })
    } else {
      cue('drum', 0, 1, { center: true, rate: 0.69 })
      cue('moan', 0, 1, { center: true, delay: 0.13, rate: 0.8 })
    }
  }
  label()
  button.onclick = toggle
  addEventListener('pointerdown', unlock, { capture: true })
  addEventListener(
    'keydown',
    (e) => {
      if (
        e.key.toLowerCase() === 'm' &&
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !unavailable
      ) {
        toggle()
        return
      }
      unlock()
    },
    { capture: true },
  )
  addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll()
  })
  return { cue, wave, finish, stopAll }
}
