const fs = require('fs');
const path = require('path');

function processDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('res.data.data')) {
        console.log(`Fixing ${fullPath}`);
        // Be careful not to replace `res.data.data` if it's somehow correct, but in our case, api.js intercepts response.data.
        content = content.replace(/res\.data\.data/g, 'res.data');
        // Also fix `orderRes.data.data`, `hearingsRes.data.data` etc.
        content = content.replace(/(\w+)Res\.data\.data/g, '$1Res.data');
        fs.writeFileSync(fullPath, content, 'utf8');
      }
    }
  }
}

const clientSrcPath = path.join(__dirname, 'src');
console.log('Starting global find and replace for API responses...');
processDirectory(clientSrcPath);
console.log('Finished global find and replace!');
