---
title: "System Requirements"
description: "Hardware and software requirements for installing Lunar Linux"
category: "installation"
order: 1
lastUpdated: 2026-11-30
tags: [installation, requirements, hardware]
seeAlso:
  - title: "Installation Guide"
    path: "/docs/installation/installation-guide"
---

Before installing Lunar Linux, ensure your system meets these requirements.

## Minimum Hardware Requirements

### Processor
- x86_64 (64-bit) processor
- Minimum: 1 GHz
- Recommended: 2 GHz or faster

### Memory (RAM)
- Minimum: 512 MB
- Recommended: 2 GB or more

### Storage
- Minimum: 8 GB free disk space
- Recommended: 20 GB or more for comfortable usage
- Additional space needed for source code compilation

### Graphics
- Any graphics card with Linux support
- For X11/Wayland: Graphics card with appropriate driver support

## Software Requirements

### Installation Media
- A USB stick of 4 GB or larger: the ISO is about 2.1 GB, so a 2 GB stick is too small
- Or a virtual machine that boots the ISO directly

### Internet Connection
- Not needed during installation: the installer copies everything from the ISO
- Needed afterwards, to update the moonbase and download sources (`lunar update`, `lin`)
- A broadband connection helps: Lunar downloads the source of everything it builds

## Supported Architectures

Lunar Linux currently supports:
- x86_64 (AMD64/Intel 64-bit)

## UEFI vs BIOS

Lunar Linux supports both:
- **UEFI** - Modern firmware interface
- **BIOS** - Legacy boot mode

Ensure you know which boot mode your system uses before installation.

## Next Steps

Once you've verified your system meets these requirements, proceed to the [Installation Guide](/docs/installation/installation-guide).
