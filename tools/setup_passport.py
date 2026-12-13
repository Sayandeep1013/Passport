"""Run with Python 3 and a GitHub CLI session authorized to manage Passport."""
import base64
import json
import shutil
import subprocess
import sys
import time
import urllib.request
import urllib.error

REPO = 'Sayandeep1013/Passport'
BASE = 'repos/' + REPO
SITE = 'https://sayandeep1013.github.io/Passport/'
DESCRIPTION = ('A year on GitHub, bound in a pocket passport. Drag the pages, unfold '
               'the contribution calendar and catch the light on the cover. '
               'Vanilla JavaScript and Canvas 2D.')
TOPICS = 'canvas canvas2d creative-coding data-visualization flipbook github-pages github-profile interactive-portfolio javascript page-turn procedural-art vanilla-js year-in-review'.split()

def api(path='', method='GET', data=None, missing=False):
    args = ['gh', 'api', BASE + path, '-X', method]
    if data is not None:
        args.extend(['--input', '-'])
    result = subprocess.run(args, input=json.dumps(data) if data is not None else None,
                            encoding='utf-8', capture_output=True)
    if result.returncode:
        if missing and 'HTTP 404' in result.stderr:
            return None
        raise SystemExit(result.stderr.strip() or result.stdout.strip())
    return json.loads(result.stdout) if result.stdout.strip() else {}

def verify_site():
    for attempt in range(36):
        try:
            req = urllib.request.Request(SITE, headers={'Cache-Control':'no-cache'})
            with urllib.request.urlopen(req, timeout=10) as response:
                if 'Sayandeep [Rein]' in response.read().decode('utf-8'):
                    return
        except (urllib.error.URLError, TimeoutError):
            pass
        if attempt % 6 == 0:
            print('Waiting for the Pages build...', flush=True)
        time.sleep(5)
    raise SystemExit('Pages has not served the personalized site yet. Run this again after the build finishes.')

def main():
    if not shutil.which('gh'):
        sys.exit('Install GitHub CLI from https://cli.github.com/ and run gh auth login first.')
    repo = api()
    if repo['full_name'].lower()!=REPO.lower() or not repo['permissions']['admin']:
        sys.exit('Sign in to GitHub CLI with an account that administers '+REPO+'.')
    print('Configuring '+REPO+' on GitHub.')
    current = api('/pages', missing=True)
    source = {'branch':'main','path':'/'}
    if current is None:
        api('/pages','POST',{'source':source})
    elif current.get('source')!=source or current.get('build_type')=='workflow':
        sys.exit('Pages already uses another deployment source. No changes made.')
    api('', 'PATCH', {'description':DESCRIPTION})
    names = sorted(set(api('/topics')['names']) | set(TOPICS))
    if len(names)>20:
        sys.exit('Existing and proposed topics exceed the 20-topic limit. Existing topics preserved.')
    api('/topics','PUT',{'names':names})
    verify_site()
    api('', 'PATCH', {'homepage':SITE})
    readme = api('/contents/README.md')
    body = base64.b64decode(readme['content']).decode()
    if SITE not in body and '\n![Sayandeep' in body:
        live = '**Live:** [sayandeep1013.github.io/Passport]('+SITE+')'
        updated = body.replace('\n![Sayandeep','\n'+live+'\n\n![Sayandeep',1)
        api('/contents/README.md','PUT',{'branch':'main','sha':readme['sha'],
            'message':'Link the live GitHub Pages site',
            'content':base64.b64encode(updated.encode()).decode()})
    repo = api()
    if not (repo['has_pages'] and repo['homepage']==SITE and repo['description']==DESCRIPTION
            and set(TOPICS)<=set(api('/topics')['names'])):
        sys.exit('The site responded, but GitHub has not confirmed all settings yet.')
    print('Verified the deployment, About link, description and topics.')
    print(SITE)

if __name__=='__main__':
    main()
