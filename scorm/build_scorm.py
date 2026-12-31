"""Builds the PolitEMall (SCORM 1.2) package for the Part 2 machine vision lesson.

Run from the project folder:   python3 scorm/build_scorm.py
Output:                        scorm/E377_Part2_MachineVision_SCORM.zip

It copies vision.html and its files, takes out the links to the other pages
(they would not work inside PolitEMall), adds scorm.js and writes the manifest.
The website itself is not changed.
"""
import os, re, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'scorm', 'E377_Part2_MachineVision_SCORM.zip')

html = open(os.path.join(ROOT, 'vision.html'), encoding='utf-8').read()

# Links to other pages do not work inside the LMS.
html = html.replace('      <a href="index.html">Home</a>\n', '')
html = html.replace('      <a href="arduino.html">Part 1</a>\n', '')
html = re.sub(r'<nav class="pager".*?</nav>\s*', '', html, flags=re.S)
# Load the SCORM script before main.js.
html = html.replace('<script src="js/main.js"></script>',
                    '<script src="js/main.js"></script>\n<script src="scorm.js"></script>')
for gone in ('index.html', 'arduino.html'):
    assert gone not in html, gone + ' link still in the page'
assert 'scorm.js' in html

files = {'lesson.html': html.encode('utf-8')}
files['scorm.js'] = open(os.path.join(ROOT, 'scorm', 'scorm.js'), 'rb').read()
files['metadata.xml'] = open(os.path.join(ROOT, 'scorm', 'metadata.xml'), 'rb').read()
for xsd in sorted(os.listdir(os.path.join(ROOT, 'scorm', 'schemas'))):
    files[xsd] = open(os.path.join(ROOT, 'scorm', 'schemas', xsd), 'rb').read()
for rel in ['css/style.css', 'js/main.js'] + sorted(
        'images/' + n for n in os.listdir(os.path.join(ROOT, 'images'))
        if ('images/' + n) in html):
    files[rel] = open(os.path.join(ROOT, rel), 'rb').read()

listing = '\n'.join('      <file href="%s"/>' % name for name in files)
manifest = open(os.path.join(ROOT, 'scorm', 'imsmanifest.xml'), encoding='utf-8').read().replace('@FILES@', listing)

with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('imsmanifest.xml', manifest)   # must be at the top of the zip
    for name, data in files.items():
        z.writestr(name, data)
print('Wrote', OUT, '-', len(files) + 1, 'files')
