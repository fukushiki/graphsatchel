// Copy only existing, documented fictional app captures into Remotion's public dir.
import {copyFileSync, mkdirSync} from 'node:fs';
const sources = {
  'cover-orientation.png': '../demo-slides/assets/cover-orientation.png',
  'manager.png': '../demo-slides/assets/manager.png',
  'destination.png': '../demo-slides/assets/destination.png',
  'local-graph-focused.png': '../demo-slides/ja/assets/local-graph.png',
};
mkdirSync('public/assets', {recursive: true});
for (const [name, source] of Object.entries(sources)) copyFileSync(source, 'public/assets/' + name);
