"""Export the simple editable draw.io shapes used in the demo slides to SVG.

No network or diagram application is needed. Geometry, text and colors come
from the .drawio source. SVG exports embed that XML for diagrams.net editing.
"""
from pathlib import Path
import html
import xml.etree.ElementTree as ET

BASE = Path(__file__).resolve().parent
SOURCE = BASE / 'relate-workflow.drawio'

def export(source=SOURCE, output=None):
    source = Path(source)
    output = Path(output) if output else source.parent / 'assets'
    output.mkdir(parents=True, exist_ok=True)
    document = source.read_text()
    root = ET.fromstring(document)
    for page in root.findall('diagram'):
        model = page.find('mxGraphModel')
        width, height = model.get('pageWidth'), model.get('pageHeight')
        cells = model.find('root').findall('mxCell')
        parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" content="{html.escape(document, quote=True)}">',
                 '<defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L9 5 L0 10" fill="none" stroke="#607a95" stroke-width="1.5"/></marker></defs>']
        for cell in cells:
            if cell.get('vertex') != '1': continue
            g = cell.find('mxGeometry'); x,y,w,h = [float(g.get(k)) for k in ['x','y','width','height']]
            style = dict(pair.split('=',1) for pair in cell.get('style','').split(';') if '=' in pair)
            text = cell.get('value','').split('\n')
            if style.get('shape') == 'line':
                parts.append(f'<path d="M{x} {y+h/2} H{x+w}" fill="none" stroke="#607a95" stroke-width="2" marker-end="url(#arrow)"/>')
                continue
            fill=style.get('fillColor','#ffffff');stroke=style.get('strokeColor','#ccd9e6');color=style.get('fontColor','#17334f')
            parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
            size=float(style.get('fontSize','20'));line=size*1.45
            family=html.escape(style.get('fontFamily', 'Arial, sans-serif'), quote=True)
            first=y+h/2-(len(text)-1)*line/2+size*.35
            for i,t in enumerate(text):
                parts.append(f'<text x="{x+w/2}" y="{first+i*line}" font-family="{family}" font-size="{size}" font-weight="{700 if i==0 else 400}" text-anchor="middle" fill="{color}">{html.escape(t)}</text>')
        parts.append('</svg>')
        (output/(page.get('id')+'.svg')).write_text('\n'.join(parts))

if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', nargs='?', default=str(SOURCE))
    parser.add_argument('--output-dir')
    args = parser.parse_args()
    export(args.source, args.output_dir)
