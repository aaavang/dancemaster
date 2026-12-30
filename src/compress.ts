/** Text made short enough to go in a link */
export async function compress(text: string): Promise<string> {
  const stream = new Response(text).body!.pipeThrough(new CompressionStream('deflate-raw'))
  let binary = ''
  for (const byte of new Uint8Array(await new Response(stream).arrayBuffer())) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** The text that was compressed. Fails if it's anything else. */
export async function decompress(encoded: string): Promise<string> {
  const binary = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = Uint8Array.from(binary, (letter) => letter.charCodeAt(0))
  return new Response(new Response(bytes).body!.pipeThrough(new DecompressionStream('deflate-raw'))).text()
}
