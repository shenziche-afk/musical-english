// Run after editing song packs. Only loaded on first search.
const fs = require('fs');
global.window = {};
require('../content/shows');
const tracks = [];
for (const show of window.MUSICAL_SHOWS) {
  for (const file of show.files.slice(3)) {
    require('../' + file);
    const song = window.MUSICAL_SONGS[file.split('/').pop().slice(0,-3)];
    const lines = song.sections.flatMap(s => s.lines.map(l => [
      l.id, l.text, l.zh,
      [...(l.words||[]).map(w=>[w.w,w.zh]), ...(l.phrases||[]).map(p=>[p.p,p.zh])]
    ]));
    tracks.push([show.id,song.n,song.title,lines]);
  }
}
const data = 'window.songIndex='+JSON.stringify(tracks)+';\n';
const out = __dirname+'/../js/search-data.js';
if (process.argv.includes('--check')) require('assert').strictEqual(fs.readFileSync(out,'utf8')===data,true);
else fs.writeFileSync(out,data);
console.log(tracks.length,tracks.reduce((n,t)=>n+t[3].length,0),Buffer.byteLength(data));
