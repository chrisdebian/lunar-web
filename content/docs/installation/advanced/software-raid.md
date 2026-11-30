---
title: "Installing on Software RAID"
description: "Put / on a Linux software RAID array with the installer's W step, and look after the array afterwards"
category: "installation"
tags: ["installation", "advanced", "raid", "mdadm"]
order: 3
lastUpdated: 2026-11-30
---

The installer's **W** step (Setup Linux Software RAID) builds Linux software RAID arrays with
`mdadm`. When you install onto an array, the installer also writes `/etc/mdadm.conf` and
`/etc/dracut.conf.d/02-raid.conf`, which builds the boot parameter `rd.auto=1` into the initramfs.
The initramfs then assembles the array at every boot, before it mounts `/`.

**Not tested end to end yet.** The installer's `mdadm` commands work, but nobody has yet run a
whole RAID install, on real hardware or in a virtual machine. The steps around them have known
bugs, listed in [lunar-iso issue #102](https://github.com/lunar-linux/lunar-iso/issues/102), and
the steps below work around them. Try it in a virtual machine first, and keep backups.

## Choose a RAID level

The installer offers five levels:

| Level  | Disks     | What you get                                                              |
|--------|-----------|---------------------------------------------------------------------------|
| linear | 2 or more | One big device, the disks one after another. No redundancy                |
| 0      | 2 or more | Striping: faster, no redundancy. Losing one disk loses everything         |
| 1      | 2 or more | Mirroring: every disk holds a full copy. Survives losing all but one disk |
| 5      | 3 or more | Striping with parity. Survives losing one disk                            |
| 6      | 4 or more | Striping with double parity. Survives losing two disks                    |

Two disks in RAID 1 is the usual choice for a desktop or a small server. The examples below use
`/dev/sda` and `/dev/sdb`; your disks may be called `/dev/vda` or `/dev/nvme0n1` instead.

## Plan the layout

The boot loader's own partition stays outside the array; only `/` goes on it.

**UEFI** (the ISO started with the short UEFI menu):

| Partition | `/dev/sda`                                         | `/dev/sdb`                                        |
|-----------|----------------------------------------------------|---------------------------------------------------|
| 1         | 512 MB, type "EFI System": `/boot`, formatted vfat | 512 MB, left unused, so both disks match          |
| 2         | The rest, type "Linux RAID": member of `/dev/md0`  | The rest, type "Linux RAID": member of `/dev/md0` |

**BIOS** (the ISO started with the `boot:` prompt), with GPT disks:

| Partition | `/dev/sda`                                        | `/dev/sdb`                                        |
|-----------|---------------------------------------------------|---------------------------------------------------|
| 1         | 1 MB, type "BIOS boot", unformatted               | 1 MB, type "BIOS boot", unformatted               |
| 2         | The rest, type "Linux RAID": member of `/dev/md0` | The rest, type "Linux RAID": member of `/dev/md0` |

`/dev/md0` gets an ext4 filesystem and becomes `/`. Under BIOS, `/boot` is simply a folder on it;
each disk has a [BIOS boot partition](/docs/faq#what-is-a-bios-boot-partition) so that GRUB can be
installed on either one.

Don't put the EFI system partition, or any vfat `/boot`, on a RAID array. The firmware reads that
partition directly and knows nothing about RAID, and `bootctl` recognises it by its partition type,
which an array doesn't have.

For swap, the simplest choice is a swapfile (**S** in the installer), which then lives on the array.

## Install

Follow the [installation guide](/docs/installation/installation-guide) up to the partitions, then:

1. **P** (Partition discs): partition each disk by hand with `cfdisk`, `fdisk` or `parted`, as
   planned above. Run **P** once per disk. Don't use `express_mkpart`: it handles only one disk, and
   erases it.
2. **W** (Setup Linux Software RAID):
   1. Choose **Create** and pick a level. The new array, `md0`, appears in the list.
   2. Choose `md0`, then **Add disc**, and pick the first member, `/dev/sda2`. Do the same for
      `/dev/sdb2` and any other members. **Add spare** adds a disk that stays idle until a member
      fails.
   3. Choose **start**, and pick metadata version **1.2** (don't cancel this menu: without a
      version, `mdadm` fails).
   4. `mdadm` may ask whether to enable a write-intent bitmap. Either answer works; with a bitmap,
      a disk that drops out briefly resyncs faster.
   5. When the installer reports that `md0` succeeded, choose **Exit**.

   Adding a member brings up a warning that its partition type isn't 0xFD (Linux RAID
   Autodetect). Ignore it: the check is wrong, GPT has no such type, and the array is assembled by
   the initramfs, not by the kernel's old autodetection.

   The new array starts copying data between its members (a resync) in the background. You can
   carry on installing meanwhile.
3. **M** (Select target partitions): choose `/dev/md0`, filesystem ext4, mount point `/`, and let it
   format. On UEFI, also choose `/dev/sda1`: vfat, mount point `/boot`.

   Don't go back to **P** after **W**: partitioning again drops the arrays from the list (they keep
   running). If `/dev/md0` is missing from **M**, choose **New** and type `/dev/md0`.
4. **L** (Select boot loader):
   - **UEFI:** choose **systemd** (systemd-boot). It asks no further questions.
   - **BIOS:** choose **grub2**. The installer suggests installing it on `/dev/md`, which doesn't
     exist. Choose **C** instead and type a real disk, `/dev/sda`.
5. **T** (Install lunar), then finish as the installation guide describes.

## After the first boot

Check that the array is assembled and healthy:

```bash
cat /proc/mdstat
mdadm --detail /dev/md0
```

`/proc/mdstat` shows `[UU]` for a healthy two-disk mirror; an underscore in place of a `U` is a
missing disk. While the first resync runs, it also shows its progress.

**BIOS:** the installer put GRUB on the first disk only. Install it on the second disk too, so the
computer can boot from either:

```bash
grub-install /dev/sdb
```

**UEFI:** the EFI system partition is on the first disk only. If that disk fails, the array still
holds your data, but the computer can't boot from the second disk until it has an EFI system
partition of its own.

## Look after the array

See the state of every array:

```bash
cat /proc/mdstat
```

Details of one array, including which members are active, faulty or spare:

```bash
mdadm --detail /dev/md0
```

### Replace a failed disk

1. Mark the failed member as faulty (if the kernel hasn't already) and remove it from the array:

   ```bash
   mdadm /dev/md0 --fail /dev/sdb2 --remove /dev/sdb2
   ```

2. Swap the disk. Partition the new one like the old one; its RAID partition must be at least as
   large as the other members.
3. Add the new partition. The array rebuilds onto it, which `/proc/mdstat` shows:

   ```bash
   mdadm /dev/md0 --add /dev/sdb2
   ```

4. **BIOS:** install GRUB on the new disk with `grub-install /dev/sdb`.

### Add a spare

On a healthy array, a partition you add becomes a spare, which takes over as soon as a member fails:

```bash
mdadm /dev/md0 --add /dev/sdc2
```

## Known problems

These come from [lunar-iso issue #102](https://github.com/lunar-linux/lunar-iso/issues/102), which
has the details:

- The GRUB disk suggestion strips the digits off the root device, so `/dev/md0` becomes `/dev/md`
  (pick **C** and type the disk). The same happens on NVMe disks without RAID.
- GRUB is installed on one disk only; install it on the others yourself.
- The 0xFD partition type warning appears for every member, whatever its type.
- Running **P** after **W** drops the arrays from the **M** list.
- The metadata menu has no default; cancelling it makes `mdadm` fail.
- Nothing stops you from putting the EFI system partition (`/boot`) on an array under UEFI.

## See also

- [Boot Parameters](/docs/installation/advanced/kernel-parameters), for `rd.auto=1` and the other
  initramfs parameters
- `man mdadm` and `man md`
