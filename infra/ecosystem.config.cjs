// PM2: the API and the booking worker on each web server (TRD §9).
// Both inherit their environment from the shell that runs `pm2 start` (see user-data.sh).
const { join, resolve } = require( 'node:path' )

const cwd = resolve( __dirname, '../apps/api' )
// infra/cloudwatch-agent.json reads these files.
const logDir = '/var/log/event-booking'

const processFor = ( name, script ) => ( {
  name,
  script,
  cwd,
  out_file: join( logDir, `${name}.log` ),
  error_file: join( logDir, `${name}.log` ),
  merge_logs: true,
  // The API drains requests for up to 10 s before PM2 may kill it.
  kill_timeout: 15_000,
} )

module.exports = {
  apps: [
    processFor( 'api', 'dist/src/server.js' ),
    processFor( 'worker', 'dist/src/worker.js' ),
  ],
}
