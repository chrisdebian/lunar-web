---
title: "Advanced Installation"
description: "Writing the ISO to USB, installing offline, software RAID and boot parameters"
category: "installation"
tags: ["installation", "advanced"]
order: 20
lastUpdated: 2026-11-30
---

These pages cover what the [installation guide](/docs/installation/installation-guide) leaves out:
making a USB stick, installing on a computer with no network, putting `/` on software RAID, and
changing the parameters the kernel boots with. Read the installation guide first; each page here
starts from it.

::section-index
::

## Before you start

- Back up anything you want to keep. Partitioning and writing images erase disks.
- Try it in a virtual machine first if you can. The FAQ shows how to
  [test an ISO in QEMU](/docs/faq#how-do-i-test-a-lunar-iso-in-qemu), and a VM can have as many
  disks as you like for trying out RAID.
- Keep the USB stick at hand after installing. Booting it again gives you a rescue shell (**X** on
  the installer's first screen) for repairing a system that won't start.

## Getting help

If something here doesn't match what you see, or you get stuck:

- Ask in [#lunar on Libera.Chat](https://web.libera.chat/#lunar)
- Write to the [mailing lists](https://lists.lunar-linux.org/postorius/lists/)
- Check the [FAQ](/docs/faq)
