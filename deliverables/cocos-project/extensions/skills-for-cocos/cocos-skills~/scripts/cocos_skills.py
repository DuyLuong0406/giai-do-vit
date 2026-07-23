#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Cocos Skills Python Helper — client for the Cocos Creator 3.8 skills REST API.
# Mirrors the Unity unity_skills.py client (call_skill / workflow_context /
# async job polling / multi-instance discovery), adapted to Cocos.

import sys
if sys.platform == 'win32':
    import codecs
    if hasattr(sys.stdout, 'buffer'):
        sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'replace')
    if hasattr(sys.stderr, 'buffer'):
        sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'replace')

import requests
import time
import json
import os
import re
import threading
from typing import Any, Dict, List, Optional
from urllib.parse import urlencode, urlparse

__version__ = "1.1.0"

COCOS_URL = "http://127.0.0.1:1921"
PORT_RANGE_START = 1921
PORT_RANGE_END = 1931

DEFAULT_CALL_TIMEOUT = 900
HEALTH_TIMEOUT = 2
SCAN_TIMEOUT = 1


def get_registry_path():
    return os.path.join(os.path.expanduser("~"), ".cocos_skills", "registry.json")


def _load_registry():
    reg_path = get_registry_path()
    if not os.path.exists(reg_path):
        return {}
    try:
        with open(reg_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (IOError, json.JSONDecodeError):
        return {}


def _is_retryable_transport_error(result: Dict[str, Any]) -> bool:
    if not isinstance(result, dict) or result.get('success'):
        return False
    if result.get('transportError') in {'connection', 'timeout'}:
        return True
    text = str(result.get('error', '')).lower()
    return ('cannot connect' in text or 'timed out' in text
            or 'read timed out' in text or 'connection aborted' in text)


class CocosSkills:
    """Client for one Cocos Creator editor instance."""

    def __init__(self, port: int = None, target: str = None, url: str = None,
                 agent_id: str = None, timeout: int = None):
        self.url = url
        self.agent_id = agent_id or 'Python'
        self.timeout = timeout or DEFAULT_CALL_TIMEOUT
        self._session = requests.Session()
        self._session.headers.update({
            'X-Agent-Id': self.agent_id,
            'User-Agent': f'cocos-skills-python/{__version__}',
        })

        if not self.url:
            if port:
                self.url = f"http://127.0.0.1:{port}"
            elif target:
                found = self._find_port_by_target(target)
                if not found:
                    raise ValueError(f"No Cocos instance matching '{target}' in registry.")
                self.url = f"http://127.0.0.1:{found}"
            else:
                self.url = f"http://127.0.0.1:{self._find_first_available()}"

        token = self._find_access_token()
        if token:
            self._session.headers.update({'X-Cocos-Skills-Token': token})

        if not timeout:
            self._sync_timeout_from_server()

    def _find_access_token(self) -> Optional[str]:
        from_environment = os.environ.get('COCOS_SKILLS_TOKEN', '').strip()
        if from_environment:
            return from_environment

        try:
            port = urlparse(self.url).port
        except (TypeError, ValueError):
            port = None
        for info in _load_registry().values():
            if port and info.get('port') != port:
                continue
            project_path = info.get('path')
            if not project_path:
                continue
            token_file = os.path.join(project_path, 'temp', 'cocos-skills', 'access-token')
            try:
                with open(token_file, 'r', encoding='utf-8') as f:
                    token = f.read().strip()
                if token:
                    return token
            except IOError:
                continue
        return None

    def _sync_timeout_from_server(self):
        try:
            resp = self._session.get(f"{self.url}/health", timeout=HEALTH_TIMEOUT)
            if resp.status_code == 200:
                minutes = resp.json().get('requestTimeoutMinutes')
                if minutes and minutes > 0:
                    self.timeout = int(minutes) * 60
        except Exception:
            pass

    def _find_first_available(self) -> int:
        for port in range(PORT_RANGE_START, PORT_RANGE_END + 1):
            try:
                resp = requests.get(f"http://127.0.0.1:{port}/health", timeout=SCAN_TIMEOUT)
                if resp.status_code == 200:
                    return port
            except (requests.exceptions.RequestException, ValueError):
                continue
        raise ConnectionError(
            f"No Cocos instance found on ports {PORT_RANGE_START}-{PORT_RANGE_END}. "
            "Is the Skills For Cocos extension server running?")

    def _find_port_by_target(self, target: str) -> Optional[int]:
        data = _load_registry()
        for info in data.values():
            if info.get('id') == target or info.get('name') == target:
                return info.get('port')
        return None

    def call(self, skill_name: str, verbose: bool = False, _retries: int = 3,
             _retry_delay: float = 2.0, **kwargs) -> Dict[str, Any]:
        """Call a skill with retry on connection errors. Returns a flat dict."""
        for attempt in range(_retries + 1):
            try:
                kwargs['verbose'] = verbose
                payload = json.dumps(kwargs, ensure_ascii=False)
                resp = self._session.post(
                    f"{self.url}/skill/{skill_name}",
                    data=payload.encode('utf-8'),
                    headers={'Content-Type': 'application/json; charset=utf-8'},
                    timeout=self.timeout)
                resp.encoding = 'utf-8'
                try:
                    data = resp.json()
                except ValueError:
                    return {'success': False, 'error': f"Invalid JSON: {resp.text}"}

                if resp.status_code == 401:
                    return {
                        'success': False,
                        'error': data.get('error', 'Unauthorized'),
                        'suggestion': data.get('hint', 'Set COCOS_SKILLS_TOKEN or read the project access-token file.'),
                    }

                if data.get('status') == 'success':
                    result = data.get('result', {})
                    out = {'success': True}
                    if isinstance(result, dict):
                        out.update(result)
                    else:
                        out['result'] = result
                    return out
                if data.get('status') == 'error':
                    return {'success': False, 'error': data.get('error', 'Unknown error'),
                            'message': data.get('message', '')}
                return data

            except requests.exceptions.Timeout as e:
                if attempt < _retries:
                    time.sleep(_retry_delay * (attempt + 1))
                    continue
                return {'success': False, 'error': f"Request to {self.url} timed out.",
                        'transportError': 'timeout', 'retryable': True}
            except requests.exceptions.ConnectionError:
                if attempt < _retries:
                    time.sleep(_retry_delay * (attempt + 1))
                    continue
                return {'success': False,
                        'error': f"Cannot connect to {self.url}. Extension server may be down.",
                        'transportError': 'connection', 'retryable': True,
                        'suggestion': 'Cocos may be reloading the extension. Wait 2-3s and retry.'}
            except Exception as e:
                return {'success': False, 'error': str(e)}


# ---- Module-level default client ------------------------------------------
_default_client = None
_workflow_lock = threading.Lock()


def _get_default_client() -> CocosSkills:
    global _default_client
    if _default_client is None:
        _default_client = CocosSkills()
    return _default_client


def connect(port: int = None, target: str = None) -> CocosSkills:
    return CocosSkills(port=port, target=target)


def list_instances() -> list:
    return [dict(info) for info in _load_registry().values()]


def call_skill(skill_name: str, _async_wait: bool = True, _async_timeout: float = 600.0,
               _async_poll: float = 0.4, **kwargs) -> Dict[str, Any]:
    """Call a skill. If the server is in Auto-Async mode, transparently poll the
    resulting job until terminal and return the underlying result."""
    result = _get_default_client().call(skill_name, **kwargs)
    if (_async_wait and isinstance(result, dict)
            and result.get('_autoAsync') and result.get('jobId')):
        return _await_auto_async(result, _async_timeout, _async_poll)
    return result


def _await_auto_async(start: Dict[str, Any], timeout: float, poll: float) -> Dict[str, Any]:
    job_id = start.get('jobId')
    final = wait_job(job_id, timeout=timeout, poll_interval=poll)
    if not isinstance(final, dict):
        return start
    status = final.get('status')
    data = final.get('resultData') or {}
    if status == 'completed':
        if isinstance(data.get('parsed'), dict):
            return data['parsed']
        raw = data.get('raw')
        if isinstance(raw, str):
            try:
                return json.loads(raw)
            except (TypeError, ValueError):
                pass
        return {'success': True, 'jobId': job_id, 'resultData': data}
    if status == 'failed':
        return {'success': False, 'error': final.get('error') or 'Job failed.', 'jobId': job_id}
    if status == 'cancelled':
        return {'success': False, 'error': 'Job was cancelled.', 'jobId': job_id}
    return {'success': False, 'error': 'Async wait timed out.', 'jobId': job_id, 'snapshot': final}


class WorkflowContext:
    """Group multiple operations into a single undoable workflow task."""

    def __init__(self, tag: str, description: str = ''):
        self.tag = tag
        self.description = description
        self._started = False

    def __enter__(self):
        res = _get_default_client().call('workflow_task_start', tag=self.tag, description=self.description)
        if not res.get('success'):
            raise RuntimeError(res.get('error', 'workflow_task_start failed'))
        self._started = True
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self._started:
            _get_default_client().call('workflow_task_end')
        self._started = False
        return False


def workflow_context(tag: str, description: str = '') -> WorkflowContext:
    return WorkflowContext(tag, description)


def get_skills(category: str = None, operation: str = None, tags: str = None,
               read_only: bool = None, q: str = None) -> Dict[str, Any]:
    try:
        client = _get_default_client()
        params = {}
        if category is not None: params["category"] = category
        if operation is not None: params["operation"] = operation
        if tags is not None: params["tags"] = tags
        if read_only is not None: params["readOnly"] = str(read_only).lower()
        if q is not None: params["q"] = q
        qs = f"?{urlencode(params)}" if params else ""
        resp = client._session.get(f"{client.url}/skills{qs}", timeout=client.timeout)
        resp.encoding = 'utf-8'
        return resp.json()
    except Exception as e:
        return {"status": "error", "error": str(e)}


def find_skills(intent: str, top_n: int = 10) -> Dict[str, Any]:
    try:
        client = _get_default_client()
        params = {"intent": intent, "topN": str(top_n)}
        resp = client._session.get(f"{client.url}/skills/recommend?{urlencode(params)}", timeout=client.timeout)
        resp.encoding = 'utf-8'
        return resp.json()
    except Exception as e:
        return {"status": "error", "error": str(e)}


def health() -> bool:
    try:
        client = _get_default_client()
        resp = client._session.get(f"{client.url}/health", timeout=HEALTH_TIMEOUT)
        return resp.json().get("status") == "ok"
    except (requests.exceptions.RequestException, ValueError):
        return False


def wait_for_cocos(timeout: float = 10.0, check_interval: float = 1.0) -> bool:
    start = time.time()
    while time.time() - start < timeout:
        if health():
            return True
        time.sleep(check_interval)
    return False


# ---- Async job helpers (/jobs/*) ------------------------------------------

def _base() -> str:
    return _get_default_client().url


def list_jobs(limit: int = 50) -> Dict[str, Any]:
    return _get_default_client()._session.get(f"{_base()}/jobs?limit={int(limit)}", timeout=HEALTH_TIMEOUT).json()


def get_job(job_id: str) -> Dict[str, Any]:
    return _get_default_client()._session.get(f"{_base()}/jobs/{job_id}", timeout=HEALTH_TIMEOUT).json()


def get_job_progress(job_id: str, offset: int = 0) -> Dict[str, Any]:
    return _get_default_client()._session.get(
        f"{_base()}/jobs/{job_id}/progress?offset={int(offset)}", timeout=HEALTH_TIMEOUT).json()


def cancel_job(job_id: str) -> Dict[str, Any]:
    return _get_default_client()._session.post(f"{_base()}/jobs/{job_id}/cancel", timeout=HEALTH_TIMEOUT).json()


def clear_jobs(all: bool = False) -> Dict[str, Any]:
    qs = "?all=true" if all else ""
    return _get_default_client()._session.delete(f"{_base()}/jobs{qs}", timeout=HEALTH_TIMEOUT).json()


def wait_job(job_id: str, timeout: float = 300.0, poll_interval: float = 0.4,
             on_progress=None, survive_reload: bool = True) -> Dict[str, Any]:
    deadline = time.time() + max(1.0, float(timeout))
    last_progress, last_stage, last = -1, None, {}
    while time.time() < deadline:
        try:
            snap = get_job(job_id)
            last = snap
        except requests.exceptions.ConnectionError:
            if not survive_reload:
                raise
            time.sleep(max(0.5, poll_interval * 2))
            continue
        except (requests.exceptions.RequestException, ValueError):
            time.sleep(poll_interval)
            continue

        progress = snap.get('progress', 0) if isinstance(snap, dict) else 0
        stage = snap.get('currentStage') if isinstance(snap, dict) else None
        if on_progress and (progress != last_progress or stage != last_stage):
            try:
                on_progress(snap)
            except Exception:
                pass
            last_progress, last_stage = progress, stage

        if isinstance(snap, dict) and snap.get('terminal'):
            return snap
        time.sleep(poll_interval)
    return last


# ---- CLI -------------------------------------------------------------------
_INT = re.compile(r'^[+-]?\d+$')
_FLOAT = re.compile(r'^[+-]?(?:\d+\.\d*|\.\d+|\d+[eE][+-]?\d+)$')


def _parse_value(value: str) -> Any:
    low = value.lower()
    if low == 'true':
        return True
    if low == 'false':
        return False
    if _INT.fullmatch(value):
        return int(value)
    if _FLOAT.fullmatch(value):
        return float(value)
    return value


def main():
    import argparse
    parser = argparse.ArgumentParser(
        description='Cocos Skills Python CLI',
        usage='python cocos_skills.py [options] <skill_name> [param1=value1] ...')
    parser.add_argument('--list', action='store_true', help='List all skills')
    parser.add_argument('--list-instances', action='store_true', help='List active Cocos instances')
    parser.add_argument('--port', type=int, default=None)
    parser.add_argument('skill_name', nargs='?')
    parser.add_argument('params', nargs='*')
    args = parser.parse_args()

    if args.port:
        global _default_client
        _default_client = CocosSkills(port=args.port)

    if args.list:
        print(json.dumps(get_skills(), ensure_ascii=False, indent=2))
        return
    if args.list_instances:
        print(json.dumps(list_instances(), ensure_ascii=False, indent=2))
        return
    if not args.skill_name:
        parser.print_help()
        sys.exit(1)

    params = {}
    for arg in args.params:
        if '=' in arg:
            k, v = arg.split('=', 1)
            params[k] = _parse_value(v)
    print(json.dumps(call_skill(args.skill_name, **params), ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
