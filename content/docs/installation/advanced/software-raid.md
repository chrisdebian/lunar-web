---
title: "Installing on Software RAID"
description: "Put / on a Linux software RAID array with the installer's W step, and look after the array afterwards"
category: "installation"
tags: ["installation", "advanced", "raid", "mdadm"]
order: 3
lastUpdated: 2026-12-09
---

The installer's **W** step (Setup Linux Software RAID) builds Linux software RAID arrays with
`mdadm`. When you install onto an array, the installer also writes `/etc/mdadm.conf` and
`/etc/dracut.conf.d/02-raid.conf`. That file builds the md driver and the arrays' IDs into the
initramfs, which then assembles the array at every boot, before it mounts `/`. If a disk is
missing, it starts the array without it, so the computer still boots.

RAID 1 and RAID 5 installs are tested in virtual machines, under BIOS and UEFI, and so is booting
them again with a disk removed. Under UEFI, though, only the first disk can boot: see
[Known problems](#known-problems). Keep backups: RAID protects you from a failed disk, not from a
deleted file.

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

`/dev/md0` gets an ext4 filesystem and becomes `/`. Under BIOS, `/boot` is simply a folder on it.
The installer puts GRUB on every disk of the array, so the computer can boot from any of them; for
that, each disk needs its own [BIOS boot partition](/docs/faq#what-is-a-bios-boot-partition).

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
   3. Choose **start**, and keep metadata version **1.2**, the default.
   4. When the installer reports that `md0` succeeded, choose **Exit**.

   The new array starts copying data between its members (a resync) in the background. You can
   carry on installing meanwhile. It has a write-intent bitmap, so a disk that drops out for a
   moment later catches up quickly instead of copying everything again.
3. **M** (Select target partitions): choose `/dev/md0`, filesystem ext4, mount point `/`, and let it
   format. On UEFI, also choose `/dev/sda1`: vfat, mount point `/boot`.
4. **L** (Select boot loader):
   - **UEFI:** choose **systemd** (systemd-boot). It asks no further questions.
   - **BIOS:** choose **grub2**, and keep the device it suggests: the array's disks, such as
     `/dev/sda,/dev/sdb`. GRUB goes on each of them.
5. **T** (Install lunar), then finish as the installation guide describes.

If the boot loader can't be installed, the installer says so instead of carrying on, and the step
turns red. The usual cause under BIOS is a disk without a BIOS boot partition. The system is
installed but can't boot yet: fix the disks from a shell (**Settings**, then **Temporarily run a
shell**), then run **L** again, which installs only the boot loader. The details are in
`/var/log/lunar-install.log`, which **Alt+F7** shows.

## After the first boot

Check that the array is assembled and healthy:

```bash
cat /proc/mdstat
mdadm --detail /dev/md0
```

`/proc/mdstat` shows `[UU]` for a healthy two-disk mirror; an underscore in place of a `U` is a
missing disk. While the first resync runs, it also shows its progress.

**UEFI:** the EFI system partition is on the first disk only. If that disk fails, the array still
holds your data, but the computer can't boot from the other disks until one of them has an EFI
system partition with systemd-boot and the kernels on it.

## Look after the array

See the state of every array:

```bash
cat /proc/mdstat
```

Details of one array, including which members are active, faulty or spare:

```bash
mdadm --detail /dev/md0
```

### When a disk is missing

The computer still boots, but slowly: the initramfs waits for the missing disk for about two and a
half minutes before it starts the array without it. The console looks stuck meanwhile. Once the
system is up, `/proc/mdstat` shows the array as degraded, with an underscore for the missing disk.

### Replace a failed disk

1. Mark the failed member as faulty (if the kernel hasn't already) and remove it from the array:

   ```bash
   mdadm /dev/md0 --fail /dev/sdb2 --remove /dev/sdb2
   ```

2. Swap the disk. Partition the new one like the old one, BIOS boot partition included; its RAID
   partition must be at least as large as the other members.
3. Add the new partition. The array rebuilds onto it, which `/proc/mdstat` shows:

   ```bash
   mdadm /dev/md0 --add /dev/sdb2
   ```

4. **BIOS:** install GRUB on the new disk with `grub-install /dev/sdb`. The installer did this for
   the original disks only.

### Add a spare

On a healthy array, a partition you add becomes a spare, which takes over as soon as a member fails:

```bash
mdadm /dev/md0 --add /dev/sdc2
```

## Known problems

These are tracked in [lunar-iso issue #102](https://github.com/lunar-linux/lunar-iso/issues/102):

- **Under UEFI, only the first disk can boot.** The installer sets up systemd-boot and the kernels
  on the first disk's EFI system partition only. The array survives losing any disk, but the
  computer doesn't boot without the first one.
- **Under BIOS, GRUB reads the array through the firmware,** so the firmware has to offer enough of
  the disks: one for RAID 1, all but one for RAID 5. Some firmware only offers the disks in its
  boot order. If the computer stops at `grub rescue>` with `disk 'mduuid/…' not found`, add the
  other disks to the boot order.
- Booting with a disk missing waits about two and a half minutes (see
  [When a disk is missing](#when-a-disk-is-missing)).
- Nothing stops you from putting the EFI system partition (`/boot`) on an array under UEFI.

## See also

- [Boot Parameters](/docs/installation/advanced/kernel-parameters), for `rd.auto=1` and the other
  initramfs parameters
- `man mdadm` and `man md`
