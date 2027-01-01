import fs from 'node:fs';
import path from 'node:path';
const qaPath = path.join(process.cwd(), 'qa-preview.png');
if (fs.existsSync(qaPath)) {
    console.log('QA SUCCESS');
    process.exit(0);
} else {
    console.error('qa-preview.png missing at', qaPath);
    process.exit(1);
}