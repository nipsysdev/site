"""Tests for the scripts requirements files: pinned, known package sets."""

import re
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1]

EXPECTED_RUNTIME_PACKAGES = {"numpy", "Pillow", "fontTools", "brotli"}
EXPECTED_DEV_PACKAGES = {"pytest"}

PINNED_LINE = re.compile(r"^([A-Za-z0-9_.-]+)==([A-Za-z0-9_.+-]+)$")


def read_pins(filename):
    lines = (SCRIPTS / filename).read_text().splitlines()
    pins = {}
    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        match = PINNED_LINE.match(stripped)
        assert match, f"unpinned or malformed entry in {filename}: {line!r}"
        assert match.group(2), f"empty version in {filename}: {line!r}"
        pins[match.group(1)] = match.group(2)
    return pins


def test_requirements_pins_the_expected_runtime_packages():
    pins = read_pins("requirements.txt")
    assert set(pins) == EXPECTED_RUNTIME_PACKAGES


def test_requirements_dev_pins_the_expected_dev_packages():
    pins = read_pins("requirements-dev.txt")
    assert set(pins) == EXPECTED_DEV_PACKAGES
