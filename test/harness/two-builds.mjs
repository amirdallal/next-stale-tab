// Two builds behind one address, as in a rolling deploy with no sticky sessions: every Server Action goes to `other`,
// everything else to `main`. The tab's own build is never gone, but the server that hears its actions does not know them.
import http from 'node:http'

export async function twoBuilds({ port, main, other }) {
  const server = http.createServer((request, response) => {
    const to = request.headers['next-action'] ? other : main
    const onward = http.request(
      { host: '127.0.0.1', port: to, path: request.url, method: request.method, headers: request.headers },
      (answer) => {
        response.writeHead(answer.statusCode, answer.headers)
        answer.pipe(response)
      },
    )
    onward.on('error', () => response.destroy())
    request.pipe(onward)
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  return () => {
    server.closeAllConnections()
    return new Promise((resolve) => server.close(resolve))
  }
}
