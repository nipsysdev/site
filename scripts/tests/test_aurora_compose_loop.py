"""Tests for scripts/aurora-compose-loop.py: CLI guards and loop composition."""

import subprocess
import sys
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "aurora-compose-loop.py"


def run_script(*args):
    return subprocess.run(
        [sys.executable, str(SCRIPT), *args],
        capture_output=True,
        text=True,
        cwd=REPO,
        timeout=120,
    )


def write_frame(path, color):
    image = Image.new("RGBA", (4, 4), color)
    image.save(path)


def test_help_flag_prints_usage_and_exits_zero():
    result = run_script("--help")
    assert result.returncode == 0
    assert "Usage:" in result.stdout


def test_short_help_flag_prints_usage_and_exits_zero():
    result = run_script("-h")
    assert result.returncode == 0
    assert "Usage:" in result.stdout


def test_wrong_argument_count_exits_two_with_usage_on_stderr():
    result = run_script("only-one-arg")
    assert result.returncode == 2
    assert "Usage:" in result.stderr


def test_composes_loop_frames_from_rendered_timeline(tmp_path):
    frames_dir = tmp_path / "frames"
    frames_dir.mkdir()
    colors = [
        (255, 0, 0, 255),
        (0, 255, 0, 255),
        (0, 0, 255, 255),
        (255, 255, 0, 255),
    ]
    for index, color in enumerate(colors):
        write_frame(frames_dir / f"frame-{index}.png", color)

    out_dir = tmp_path / "loop"
    result = run_script(str(frames_dir), str(out_dir), "2", "2", "1")

    assert result.returncode == 0
    assert "done:" in result.stdout
    loop_frames = sorted(out_dir.glob("frame-*.png"))
    assert len(loop_frames) == 4
    for frame in loop_frames:
        assert Image.open(frame).mode == "RGBA"
    # Frames before the fade window pass the timeline through untouched.
    assert Image.open(out_dir / "frame-0.png").getpixel((0, 0)) == colors[0]
    assert Image.open(out_dir / "frame-2.png").getpixel((0, 0)) == colors[2]
