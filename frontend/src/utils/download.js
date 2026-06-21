export function resultToText(result, filename = 'video') {
  const lines = []
  lines.push('AI CAPTION & HOOK GENERATOR — RESULTS')
  lines.push(`Source: ${filename}`)
  lines.push('='.repeat(48))
  lines.push('')
  lines.push(`LANGUAGE: ${result.language || '—'}`)
  lines.push(`CATEGORY: ${result.category || '—'}`)
  lines.push(`TARGET AUDIENCE: ${result.target_audience || '—'}`)
  lines.push('')
  lines.push('SUMMARY')
  lines.push('-'.repeat(48))
  lines.push(result.summary || '—')
  lines.push('')
  lines.push('VIRAL HOOKS')
  lines.push('-'.repeat(48))
  ;(result.hooks || []).forEach((h, i) => lines.push(`${i + 1}. ${h}`))
  lines.push('')
  lines.push('ENGAGING CAPTIONS')
  lines.push('-'.repeat(48))
  ;(result.captions?.engaging || []).forEach((c, i) => lines.push(`${i + 1}. ${c}`))
  lines.push('')
  lines.push('SHORT CAPTIONS')
  lines.push('-'.repeat(48))
  ;(result.captions?.short || []).forEach((c, i) => lines.push(`${i + 1}. ${c}`))
  lines.push('')
  lines.push('LONG CAPTIONS')
  lines.push('-'.repeat(48))
  ;(result.captions?.long || []).forEach((c, i) => lines.push(`${i + 1}. ${c}`))
  lines.push('')
  lines.push('HASHTAGS')
  lines.push('-'.repeat(48))
  lines.push((result.hashtags || []).join(' '))
  lines.push('')

  return lines.join('\n')
}

export function downloadTextFile(text, filename) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function resultToFlatCopyText(result) {
  // Used for "Copy all" — same shape as the TXT export, minus headers noise.
  return resultToText(result)
}
