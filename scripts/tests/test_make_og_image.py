"""Tests for scripts/make-og-image.py: theme tokens, hex conversion, CLI flags."""

import importlib.util
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "make-og-image.py"
OG_IMAGE = REPO / "public" / "og-image.png"


def load_script():
    spec = importlib.util.spec_from_file_location("make_og_image", SCRIPT)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_module_load_reads_theme_tokens():
    module = load_script()
    assert set(module.THEME_TOKENS) == {
        "background",
        "primary",
        "text-neutral",
        "text-secondary",
    }


def test_theme_tokens_are_six_digit_hex_colors():
    module = load_script()
    for value in module.THEME_TOKENS.values():
        assert value.startswith("#")
        assert len(value) == 7
        int(value[1:], 16)


def test_hex_to_rgb_converts_each_channel():
    module = load_script()
    assert module.hex_to_rgb("#f6f2ea") == (246, 242, 234)
    assert module.hex_to_rgb("#0077b3") == (0, 119, 179)
    assert module.hex_to_rgb("#131312") == (19, 19, 18)


def test_help_flag_prints_usage_and_exits_zero():
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--help"],
        capture_output=True,
        text=True,
        cwd=REPO,
        timeout=60,
    )
    assert result.returncode == 0
    assert "Usage:" in result.stdout


def test_short_help_flag_prints_usage_and_exits_zero():
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "-h"],
        capture_output=True,
        text=True,
        cwd=REPO,
        timeout=60,
    )
    assert result.returncode == 0
    assert "Usage:" in result.stdout


def test_check_mode_verifies_inputs_without_writing():
    before = OG_IMAGE.stat().st_mtime_ns, OG_IMAGE.stat().st_size
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--check"],
        capture_output=True,
        text=True,
        cwd=REPO,
        timeout=120,
    )
    after = OG_IMAGE.stat().st_mtime_ns, OG_IMAGE.stat().st_size
    assert result.returncode == 0
    assert "check ok" in result.stdout
    assert before == after
