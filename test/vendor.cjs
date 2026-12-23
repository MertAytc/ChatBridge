require('esbuild').buildSync({stdin:{contents:"export {unzipSync} from 'fflate'",resolveDir:process.cwd()},bundle:true,globalName:'Zip',outfile:'extension/zip.js'})
