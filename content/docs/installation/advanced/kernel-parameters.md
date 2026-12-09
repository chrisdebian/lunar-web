---
title: "Boot Parameters"
description: "Pass parameters to the kernel and the initramfs with GRUB or systemd-boot, once or for good"
category: "installation"
tags: ["installation", "advanced", "kernel", "bootloader", "grub", "systemd-boot", "dracut"]
order: 4
lastUpdated: 2026-12-09
---

Boot parameters (the kernel command line) change how the kernel and the initramfs start the system:
which disk holds `/`, how much the kernel prints, whether to stop at a rescue shell. You can add them
once, at the boot menu, or for good, in the boot loader's configuration.

To see what the running system booted with:

```bash
cat /proc/cmdline
```

## Once, at the boot menu

Handy for trying a parameter or rescuing a system that won't start. Nothing is saved.

- **GRUB:** select the entry and press **e**. Go to the line that starts with `linux` and add the
  parameters at its end. **Ctrl+X** or **F10** boots, **Esc** throws the change away.
- **systemd-boot:** select the entry and press **e**. The line shown is the command line; add the
  parameters at its end. **Enter** boots, **Esc** throws the change away.

## For good, with GRUB

Lunar regenerates `/boot/grub/grub.cfg` with `grub-mkconfig` every time you install a kernel, so
don't edit that file by hand. Set the parameters in `/etc/default/grub` instead. The file doesn't
exist on a new system (the installer only writes it for a serial console), so create it if you need
to:

```bash
GRUB_CMDLINE_LINUX="loglevel=3 nomodeset"
```

Then regenerate the configuration:

```bash
grub-mkconfig -o /boot/grub/grub.cfg
```

Without this setting, Lunar passes `loglevel=3`. Your `GRUB_CMDLINE_LINUX` replaces that, so keep
`loglevel=3` in it if you want a quiet boot. You don't need `root=`: GRUB adds it.

## For good, with systemd-boot

systemd-boot is the installer's choice on UEFI computers. Each kernel has an entry in
`/boot/loader/entries/`, named after its version, for example `lunar-7.3.6.conf`:

```ini
title   Lunar Linux 7.3.6
linux   /vmlinuz-7.3.6-x86_64
initrd  /initramfs-7.3.6-x86_64.img
options loglevel=3 root=UUID=0a1b2c3d-1234-5678-9abc-def012345678 ro
```

The `options` line is the command line. Add your parameters to it and they apply from the next boot.

That edit lasts until you install a kernel: Lunar then writes a new entry with the default
`options` line. To keep your parameters, also set `BOOT_CMDLINE` in `/etc/lunar/local/config`. It
replaces the whole `options` line of every entry Lunar writes from then on, so copy `root=` and `ro`
from your current entry:

```bash
BOOT_CMDLINE="loglevel=3 root=UUID=0a1b2c3d-1234-5678-9abc-def012345678 ro nomodeset"
```

Lunar doesn't read `/etc/kernel/cmdline`.

## Useful parameters

Kernel parameters:

| Parameter                       | What it does                                                                                                                                 |
|---------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| `root=UUID=…`                   | The filesystem to mount as `/` (`blkid` shows the UUIDs)                                                                                     |
| `ro` / `rw`                     | Mount `/` read-only at first, so it can be checked, or read-write from the start                                                             |
| `loglevel=3`                    | Print only errors while booting. Lunar's default; `loglevel=7` prints everything                                                             |
| `quiet`                         | Print even fewer messages while booting                                                                                                      |
| `nomodeset`                     | Leave the screen in a basic mode instead of loading the graphics driver's own. Try it when the screen goes black during boot                 |
| `console=ttyS0,38400n8`         | Send the console to the first serial port. The installer sets this up when you install over a serial line                                    |
| `module_blacklist=name`         | Don't load the kernel module `name` (several names separated by commas)                                                                      |
| `systemd.unit=rescue.target`    | Boot to a root shell with filesystems mounted and most services stopped. `single` does the same                                              |
| `systemd.unit=emergency.target` | Boot to a root shell with only `/` mounted, read-only                                                                                        |
| `init=/bin/bash`                | Start a shell instead of systemd. The last resort, for example for a forgotten root password: remount `/` with `mount -o remount,rw /` first |

The initramfs (dracut) has its own `rd.` parameters:

| Parameter            | What it does                                                                           |
|----------------------|----------------------------------------------------------------------------------------|
| `rd.break`           | Stop at a shell just before switching to the real root, which is mounted on `/sysroot` |
| `rd.break=pre-mount` | Stop at a shell before `/` is mounted                                                  |
| `rd.shell`           | Offer a shell if mounting `/` fails                                                    |
| `rd.debug`           | Log every step of the initramfs, for finding out why it fails                          |
| `rd.auto=1`          | Assemble software RAID (md), LVM and encrypted disks automatically                     |
| `rd.md.uuid=…`       | Wait for this software RAID array, and start it without a missing disk after a while   |
| `rd.md=0`            | Don't assemble software RAID arrays                                                    |

Lunar's initramfs doesn't record on its own which arrays to assemble, so a system with `/` on
software RAID needs `rd.auto=1`, and an `rd.md.uuid=` for each array to boot with a disk missing.
When you install onto an array, the installer builds both into the initramfs for you
([how](/docs/installation/advanced/software-raid)), so you don't have to add them to the boot
loader. If a RAID system stops at a dracut shell saying it can't find `/`, try `rd.auto=1` at the
boot menu; `mdadm --detail --scan` shows each array's UUID.

## See also

- [The kernel's parameter list](https://docs.kernel.org/admin-guide/kernel-parameters.html)
- `man dracut.cmdline` for all the `rd.` parameters
- `man kernel-command-line` for the parameters systemd reads
