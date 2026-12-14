---
title: Install the Pi adapter
description: "Connect Pi to Kei on your own machine: run kei connect, then install the skills and the Pi adapter with a checksum check."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 212
---

# Install the Pi adapter

This is the Pi part of [Set up your coding agent](/kei/connect-your-harness/harness-setup), for Pi without the [sandbox quickstart](/quickstart/pi).

## 1. Connect the machine

Run `kei connect pi --workspace Default`.

## 2. Install the skills and the adapter

Review extensions before installing: they execute with your full system permissions. Run this on the same machine:

```sh
pi install git:github.com/HaikeiLabs/skills

( set -e
  version=0.1.4
  dir="$HOME/.local/share/kei-lime-pi/$version"
  file="haikeilabs-kei-lime-pi-$version.tgz"
  url="https://kei-cli-releases.s3.us-east-1.amazonaws.com/kei-lime-pi/$version"
  mkdir -p "$dir"
  cd "$dir"
  curl -fsSLO "$url/$file"
  curl -fsSLO "$url/$file.sha256"
  shasum -a 256 -c "$file.sha256"
  tar -xzf "$file" --strip-components=1
  pi install "$dir" )

pi list
```

The commands check the download's checksum. Pi loads the adapter from that folder, so keep it.

## 3. Start the daemon and Pi

Pi asks the local runtime about each call, so `kei-proxy serve` must be running on the machine. `kei connect` does not start it: see [Start the daemon](/agentware/build/runtime-setup#start-the-daemon-and-check-readiness). Then restart Pi or run `/reload`. Next: [what the adapter checks, and how to update it](/kei/connect-your-harness/pi-adapter).
