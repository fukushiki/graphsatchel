// Copy documented fictional app captures and original opening artwork.
import {copyFileSync, mkdirSync} from 'node:fs';
const sources = {
  'graphsatchel-logo.png': '../../frontend/public/graphsatchel-icon.png',
  'datacenter-morgan-v1.png': 'source-art/datacenter-morgan-v1.png',
  'cover-orientation.png': '../demo-slides/assets/cover-orientation.png',
  'manager.png': '../demo-slides/assets/manager.png',
  'destination.png': '../demo-slides/assets/destination.png',
  'local-graph-focused.png': '../demo-slides/ja/assets/local-graph.png',
  'rack-front.png': '../demo-slides/assets/rack-front.png',
  'uplink-a.png': '../demo-slides/assets/uplink-a.png',
  'tablet-ai.png': 'source-captures/tablet-ai.png',
  'tablet-destination.png': 'source-captures/tablet-destination.png',
  'tablet-menu.png': 'source-captures/tablet-menu.png',
};
mkdirSync('public/assets', {recursive: true});
for (const [name, source] of Object.entries(sources)) copyFileSync(source, 'public/assets/' + name);
