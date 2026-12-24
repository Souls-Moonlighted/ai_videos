#!/usr/bin/env python3
"""Entrypoint to synthesize the Bell Labs 2D explainer soundtrack WAV."""

from __future__ import annotations

from audio.soundtrack import render_soundtrack


def main() -> None:
    render_soundtrack()


if __name__ == "__main__":
    main()
