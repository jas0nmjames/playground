"""Headless browser checks for the viewer (wave 3a: the two cities and the map sheet).

They live in tests/viewer/*.test.cjs and run under Node with the pre-installed Playwright Chromium; three.js is served
from a local copy (see tests/viewer/helper.cjs). Slow (each loads the full day), so they run with --run-slow.
"""
import os
import shutil
import subprocess

import pytest

REPO_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def _have_playwright():
    if not shutil.which("node"):
        return False
    r = subprocess.run(["node", "-e", "require('playwright')"], cwd=REPO_DIR, capture_output=True)
    return r.returncode == 0


@pytest.mark.slow
def test_viewer_headless():
    if not _have_playwright():
        pytest.skip("node with playwright is not available")
    r = subprocess.run(["node", os.path.join("tests", "viewer", "run.cjs")], cwd=REPO_DIR, capture_output=True, text=True, timeout=3600)
    assert r.returncode == 0, r.stdout[-6000:] + r.stderr[-3000:]
