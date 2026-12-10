"""Check and package the current source delivery without changing Git state."""
from pathlib import Path
from datetime import datetime, timezone
import argparse, hashlib, json, re, subprocess, zipfile

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = [
    'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'package.json',
    'scripts/setup.mjs', 'docs/REVIEWER_GUIDE.md', 'docs/SUBMISSION.md',
    'frontend/package-lock.json', 'backend/requirements.txt', 'backend/requirements.lock.txt',
    'frontend/public/story.html', 'frontend/public/story.ja.html',
    'frontend/public/license.txt', 'docs/submission/devpost-thumbnail.png',
    'docs/submission/devpost-entry.md', '.github/workflows/verify.yml',
]
SELECTED = [f'graphsatchel-demo-{lang}-calm-{version}' for lang, version in [('en', 'v3'), ('ja', 'v1')]] + [
    f'graphsatchel-{role}-guide-{lang}-v1' for role in ['alex', 'manager'] for lang in ['en', 'ja']
]
FORBIDDEN_PARTS = {'.git', '.venv', 'node_modules', '__pycache__', '.pytest_cache', 'artifacts'}
TEXT_SUFFIXES = {'.md', '.json', '.mjs', '.ts', '.tsx', '.py', '.html', '.txt', '.yaml', '.yml', '.ttl', '.css'}


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def source_files():
    if (ROOT / '.git').exists():
        result = subprocess.run(['git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], cwd=ROOT, check=True, capture_output=True)
        names = sorted(set(result.stdout.decode().strip('\0').split('\0')))
    elif (ROOT / 'submission-manifest.json').exists():
        names = sorted(json.loads((ROOT / 'submission-manifest.json').read_text())['files'])
    else:
        raise SystemExit('Use a Git checkout or an extracted submission ZIP with its manifest.')
    return [name for name in names if name and (ROOT / name).is_file()]


def check(names):
    errors = []
    selected = set(names)
    for name in REQUIRED:
        if name not in selected:
            errors.append(f'Missing delivery file: {name}')
    secret_pattern = re.compile(rb'(?:AKIA|ASIA)[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}')
    for name in names:
        path = Path(name)
        file = ROOT / path
        if FORBIDDEN_PARTS.intersection(path.parts) or path.name.startswith('.env') and path.name != '.env.example':
            errors.append(f'Local/environment file in delivery: {name}')
        if path.suffix in {'.sqlite', '.db', '.wav', '.pcm'} or '.sqlite-' in path.name:
            errors.append(f'Local database or audio cache in delivery: {name}')
        if name.startswith(('frontend/dist/', 'backend/data/', 'docs/demo-video/out/')):
            errors.append(f'Generated/local output in delivery: {name}')
        if file.is_symlink():
            errors.append(f'Delivery must contain regular files, not symlinks: {name}')
        if file.stat().st_size >= 100 * 1024 * 1024:
            errors.append(f'File reaches the 100 MiB source-delivery limit: {name}')
        if path.suffix in TEXT_SUFFIXES and file.stat().st_size < 3 * 1024 * 1024 and secret_pattern.search(file.read_bytes()):
            errors.append(f'Possible credential/private key in: {name} (content withheld)')
    for stem in SELECTED:
        for suffix in ['.mp4', '.vtt', '.en.vtt' if '-ja-' in stem else '.ja.vtt']:
            name = f'frontend/public/media/{stem}{suffix}'
            if name not in selected:
                errors.append(f'Missing selected media: {name}')
    for lang in ['en', 'ja']:
        page = ROOT / f'frontend/public/story{".ja" if lang == "ja" else ""}.html'
        if not page.exists():
            continue
        html = page.read_text()
        if 'data-style' in html or 'energetic' in html:
            errors.append(f'Unselected concept variant is exposed in {page.name}')
        for src in re.findall(r'(?:src|href)="(/media/[^"#]+)"', html):
            if 'frontend/public' + src not in selected:
                errors.append(f'Broken media reference: {src}')
        if '© 2026 fukushiki' not in html or 'href="/license.txt"' not in html:
            errors.append(f'Copyright/license footer missing: {page.name}')
    for name in ['README.md', 'THIRD_PARTY_NOTICES.md', 'docs/REVIEWER_GUIDE.md', 'docs/SUBMISSION.md']:
        if not (ROOT / name).exists():
            continue
        for target in re.findall(r'\]\(([^)]+)\)', (ROOT / name).read_text()):
            if re.match(r'(?:https?://|#)', target):
                continue
            relative = target.split('#')[0]
            if not (ROOT / name).parent.joinpath(relative).exists():
                errors.append(f'Broken documentation link in {name}: {target}')
    if (ROOT / 'LICENSE').read_bytes() != (ROOT / 'frontend/public/license.txt').read_bytes():
        errors.append('The served license differs from the root LICENSE.')
    if errors:
        raise SystemExit('\n'.join(errors))
    size = sum((ROOT / name).stat().st_size for name in names)
    print(f'PASS: {len(names)} source files, {size / 1024 / 1024:.1f} MiB; six selected movies, paired pages, links and local-file checks.')
    return size


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    names = source_files()
    size = check(names)
    if args.check:
        return
    out = ROOT / 'artifacts'
    out.mkdir(exist_ok=True)
    manifest = {
        'project': 'GraphSatchel', 'createdAt': datetime.now(timezone.utc).isoformat(),
        'fileCount': len(names), 'sourceBytes': size, 'license': 'MIT',
        'files': {name: {'bytes': (ROOT / name).stat().st_size, 'sha256': digest(ROOT / name)} for name in names},
    }
    data = json.dumps(manifest, indent=2) + '\n'
    archive = out / 'graphsatchel-submission.zip'
    temporary = out / 'graphsatchel-submission.tmp.zip'
    with zipfile.ZipFile(temporary, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as bundle:
        for name in names:
            bundle.write(ROOT / name, 'graphsatchel/' + name)
        bundle.writestr('graphsatchel/submission-manifest.json', data)
    temporary.replace(archive)
    (out / 'submission-manifest.json').write_text(data)
    (out / 'graphsatchel-submission.zip.sha256').write_text(digest(archive) + '  ' + archive.name + '\n')
    print(f'Created {archive} ({archive.stat().st_size / 1024 / 1024:.1f} MiB)')


if __name__ == '__main__':
    main()
