---
title: "Writing the ISO to USB"
description: "Download the daily ISO, check it, and write it to a USB stick from Linux, macOS or Windows"
category: "installation"
tags: ["installation", "advanced", "usb", "iso"]
order: 1
lastUpdated: 2026-11-30
---

The Lunar ISO is a hybrid image: the same file boots from a USB stick or a DVD, on BIOS and UEFI
computers alike. To make a USB stick, you copy the image onto it byte for byte. There is nothing to
unpack and no boot loader to install.

You need a USB stick of 4 GB or more. **Writing the image erases everything on the stick.**

## Download the ISO

The daily ISO is about 2.1 GB. Download it and its checksum file from the
[daily folder](https://download.lunar-linux.org/lunar/daily/), which always holds the newest build.
Both file names carry the build date:

- `lunar-1.8.0-daily-YYYYMMDD-x86_64.iso`
- `lunar-1.8.0-daily-YYYYMMDD-x86_64.iso.sha256`

## Check the download

In the folder that holds both files, run:

```bash
sha256sum -c lunar-1.8.0-daily-*-x86_64.iso.sha256
```

On macOS:

```bash
shasum -a 256 -c lunar-1.8.0-daily-*-x86_64.iso.sha256
```

`OK` means the ISO arrived intact. If it says anything else, download the ISO again.

## Write it on Linux

1. Plug in the stick and find its device name:

   ```bash
   lsblk -d -o NAME,SIZE,MODEL,TRAN
   ```

   The stick is the disk with `usb` in the TRAN column and the size you expect, for example `sdb`.
   Be sure: whatever disk you name in the next steps is erased.

2. If your desktop mounted the stick, unmount its partitions (replace `sdX` with your stick):

   ```bash
   sudo umount /dev/sdX?*
   ```

3. Write the image:

   ```bash
   sudo dd if=lunar-1.8.0-daily-YYYYMMDD-x86_64.iso of=/dev/sdX bs=4M status=progress conv=fsync
   ```

   Write to the whole device, such as `/dev/sdb`, not to a partition such as `/dev/sdb1`, or the
   stick won't boot. With `conv=fsync`, `dd` only returns once all the data is on the stick, so you
   can unplug it as soon as the prompt comes back.

## Write it on macOS

1. Plug in the stick and find it in the list. It's marked "external, physical", for example
   `/dev/disk4`:

   ```bash
   diskutil list
   ```

2. Unmount it (replace `N` with your disk's number) and write the image:

   ```bash
   diskutil unmountDisk /dev/diskN
   sudo dd if=lunar-1.8.0-daily-YYYYMMDD-x86_64.iso of=/dev/rdiskN bs=4m
   ```

   Use `rdiskN` rather than `diskN`: the raw device is much faster. Press **Ctrl+T** to see how far
   `dd` has got.

3. When `dd` is done, eject the stick:

   ```bash
   diskutil eject /dev/diskN
   ```

## Write it on Windows

Use a USB image writer that copies the image to the stick byte for byte (often called raw or DD
mode). Copying the ISO file onto the stick does not make it bootable.

## Virtual machines

A virtual machine doesn't need a USB stick: attach the ISO file as its CD/DVD drive and boot from
it. The FAQ shows how to [test an ISO in QEMU](/docs/faq#how-do-i-test-a-lunar-iso-in-qemu).

## Boot from the stick

Plug the stick into the computer you're installing on and choose it in the firmware's boot menu
(the key to open it differs per computer). The ISO isn't signed for Secure Boot, so on a UEFI
computer turn Secure Boot off in the firmware settings if the stick is refused or doesn't appear.

Then continue with the [installation guide](/docs/installation/installation-guide).
