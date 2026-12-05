#!/bin/sh
# Regenerates the mp3 samples in this folder. Needs ffmpeg. Run from the repo root after a build.
# The README players are mp4 copies of these, uploaded to GitHub as attachments by hand:
# only attached video gets a player in a README.
set -e
tmp=$(mktemp -d)
for name in coin jump bounce hit explosion laser powerup click tick win lose; do
  node dist/cli.js sfx "$name" --out "$tmp/$name.wav" > /dev/null
  ffmpeg -loglevel error -y -i "$tmp/$name.wav" -codec:a libmp3lame -q:a 4 "samples/sfx-$name.mp3"
done
for seed in 2 5 9; do
  node dist/cli.js sfx coin --seed "$seed" --out "$tmp/coin-$seed.wav" > /dev/null
  ffmpeg -loglevel error -y -i "$tmp/coin-$seed.wav" -codec:a libmp3lame -q:a 4 "samples/sfx-coin-seed$seed.mp3"
done
for mood in bright heroic tense calm spooky; do
  node dist/cli.js music --mood "$mood" --seed 1 --bars 8 --out "$tmp/$mood.wav" > /dev/null
  # Two passes of the loop, so the repeat point can be heard.
  ffmpeg -loglevel error -y -stream_loop 1 -i "$tmp/$mood.wav" -codec:a libmp3lame -q:a 5 "samples/music-$mood.mp3"
done
rm -r "$tmp"
