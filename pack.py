"""Build an offline copy with fonts and source embedded."""
from pathlib import Path
import base64
def bundle():
    document=Path('index.html').read_text()
    for script in ['year.js','art.js','chapters.js','gpu.js','scene.js']:
        document=document.replace(f'<script src="{script}?v=illustrated"></script>', '<script>\n'+Path(script).read_text()+'\n</script>')
    for font in Path('assets').glob('*.ttf'):
        document=document.replace(str(font),'data:font/ttf;base64,'+base64.b64encode(font.read_bytes()).decode())
    return document+'\n<!--\n'+'\n'.join(f.read_text() for f in Path('assets').glob('*.txt'))+'\n-->'
if __name__=='__main__':
    Path('passport.html').write_text(bundle())
