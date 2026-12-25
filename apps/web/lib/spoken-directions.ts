/** Reads a sentence aloud. Phones without a Bengali voice stay silent. */
export function speakBengali(text: string) {
  if (!("speechSynthesis" in window)) return false
  const voice = window.speechSynthesis
    .getVoices()
    .find(({ lang }) => lang.toLowerCase().startsWith("bn"))
  if (!voice) return false
  const sentence = new SpeechSynthesisUtterance(text)
  sentence.voice = voice
  sentence.lang = voice.lang
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(sentence)
  return true
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel()
}
