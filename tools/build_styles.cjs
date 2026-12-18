// Reproduce the utility CSS for each of the six existing design configurations.
// Dependencies and invocation are documented in README.
const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');
const tailwind = require('tailwindcss');
process.chdir(path.resolve(__dirname,'..'));
const files = ['index.html', ...fs.readdirSync('pages').filter(f=>f.endsWith('.html')).map(f=>'pages/'+f)];
const batches = new Map();
for (const file of files) {
  const source = fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
  if (!source.includes('id="tailwind-config"') && source.includes('location.replace(')) continue; // Trang redirect tương thích, không có layout Tailwind.
  const cfg = source.match(/<script id="tailwind-config">([\s\S]*?)<\/script>/)[1];
  const output = source.match(/assets\/styles\/[\w-]+\.css/)[0];
  if (!batches.has(output)) batches.set(output, {cfg, files:[]});
  const batch = batches.get(output);
  if (batch.cfg !== cfg) throw Error('Configs differ for '+file+' and '+batch.files[0]+'. Assign a new CSS filename.');
  batch.files.push(file);
}
async function build() {
  fs.mkdirSync('assets/styles',{recursive:true});
  for (const [output,batch] of batches) {
    const scope = {};
    require('node:vm').runInNewContext(batch.cfg,scope);
    const config = {...scope.tailwind.config, content: [...batch.files,'js/*.js'],plugins:[require('@tailwindcss/forms'),require('@tailwindcss/container-queries')]};
    const result = await postcss([tailwind(config)]).process('@tailwind base;\n@tailwind components;\n@tailwind utilities;\n',{from:undefined});
    fs.writeFileSync(output, result.css);
    console.log(batch.files.length,output);
  }
}
build().catch(e=>{ console.error(e); process.exitCode=1; });
