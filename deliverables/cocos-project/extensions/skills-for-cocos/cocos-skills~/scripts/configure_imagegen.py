#!/usr/bin/env python3
"""Configure the image-generation credential without putting it in argv/history."""

import argparse
import getpass
import json
import os
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def load_instances():
    registry = os.path.join(os.path.expanduser('~'), '.cocos_skills', 'registry.json')
    try:
        with open(registry, 'r', encoding='utf-8') as f:
            return list((json.load(f) or {}).values())
    except (OSError, ValueError):
        return []


def select_instance(port, target):
    instances = load_instances()
    if target:
        instances = [item for item in instances if item.get('id') == target or item.get('name') == target]
    if port:
        instances = [item for item in instances if item.get('port') == port]
    if not instances:
        detail = f" matching target={target!r}, port={port!r}" if target or port else ''
        raise RuntimeError(f'No active Cocos Skills instance found{detail}. Open the project and enable the extension.')
    if len(instances) > 1 and not target and not port:
        names = ', '.join(f"{item.get('name')}:{item.get('port')}" for item in instances)
        raise RuntimeError(f'Multiple Cocos instances are active ({names}); pass --target or --port.')
    return instances[0]


def configure(instance, payload):
    project_path = instance.get('path')
    port = instance.get('port')
    if not project_path or not port:
        raise RuntimeError('Registry entry is missing project path or port.')
    token_file = os.path.join(project_path, 'temp', 'cocos-skills', 'access-token')
    try:
        with open(token_file, 'r', encoding='utf-8') as f:
            token = f.read().strip()
    except OSError as exc:
        raise RuntimeError(f'Cannot read REST access token: {token_file}: {exc}') from exc
    if not token:
        raise RuntimeError(f'REST access token is empty: {token_file}')

    body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    request = Request(
        f"http://127.0.0.1:{port}/skill/imagegen_config",
        data=body,
        method='POST',
        headers={
            'Content-Type': 'application/json; charset=utf-8',
            'X-Cocos-Skills-Token': token,
            'X-Agent-Id': 'ImageGenSetup',
        },
    )
    try:
        with urlopen(request, timeout=30) as response:
            data = json.loads(response.read().decode('utf-8'))
    except HTTPError as exc:
        detail = exc.read().decode('utf-8', errors='replace')
        raise RuntimeError(f'Cocos Skills HTTP {exc.code}: {detail}') from exc
    except (URLError, ValueError) as exc:
        raise RuntimeError(f'Failed to configure Cocos Skills: {exc}') from exc
    if data.get('status') != 'success':
        raise RuntimeError(data.get('error', 'imagegen_config failed'))
    return data.get('result') or {}


def main() -> int:
    parser = argparse.ArgumentParser(description='Securely configure Cocos image generation.')
    parser.add_argument('--port', type=int, default=None, help='Cocos Skills port (auto-discovered by default).')
    parser.add_argument('--target', default=None, help='Project name or instance id from the registry.')
    parser.add_argument('--endpoint', default=None, help='OpenAI-compatible endpoint base URL.')
    parser.add_argument('--model', default=None, help='Default image model name.')
    args = parser.parse_args()

    key = getpass.getpass('Image API key (input hidden): ').strip()
    if not key:
        print('API key was empty; nothing changed.', file=sys.stderr)
        return 2

    payload = {'apiKey': key}
    if args.endpoint is not None:
        payload['endpoint'] = args.endpoint
    if args.model is not None:
        payload['model'] = args.model

    try:
        result = configure(select_instance(args.port, args.target), payload)
    except RuntimeError as exc:
        key = ''
        print(str(exc), file=sys.stderr)
        return 1
    key = ''  # Drop the local reference before producing any output.

    safe = {
        'success': True,
        'endpoint': result.get('endpoint'),
        'model': result.get('model'),
        'apiKeySet': result.get('apiKeySet'),
        'apiKey': result.get('apiKey'),
        'apiKeySource': result.get('apiKeySource'),
    }
    print(json.dumps(safe, ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
