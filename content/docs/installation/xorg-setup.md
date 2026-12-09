---
title: "Configuring X"
description: "Configure the X server on Lunar Linux: xorg.conf.d snippets, keyboard layouts, touchpad and mouse settings, monitors with xrandr, the proprietary NVIDIA driver, and reading the X log when something breaks"
category: "installation"
tags: ["xorg", "x11", "keyboard", "touchpad", "monitors", "xrandr", "nvidia", "troubleshooting"]
lastUpdated: 2026-12-01
order: 5
---

This page picks up where [Install X](/docs/installation/desktop-environments#install-x) on the
desktop page stops. You should have `XOrg7`, a video driver and `xf86-input-libinput` installed,
and X starting with `startx` or a display manager.

Everything here applies to X sessions: Xfce, i3, dwm and Enlightenment. Plasma 6.8 and sway run on
Wayland and don't read the X configuration; use their own settings instead.

Edit the files in `/etc/X11` as root. Run `xrandr`, `xinput` and `setxkbmap` as your user, inside
the running X session.

## How X finds its configuration

X configures itself. It detects your graphics card, monitors, keyboard and mouse when it starts, so
a fresh install has no `xorg.conf` and needs none.

When you want to change one thing, put a small file ending in `.conf` in `/etc/X11/xorg.conf.d/`.
X reads the files there in alphabetical order, so a number at the start of the name sets the
order. Modules install their own defaults in `/usr/share/X11/xorg.conf.d/` (for example
`xf86-input-libinput`'s catch-all for input devices). Don't edit those: reinstalling the module
overwrites them.

Each file holds one or more sections. This one blanks the screen and turns the monitor off after
30 minutes without input, instead of the default 10:

```conf
# /etc/X11/xorg.conf.d/10-blanking.conf
Section "ServerFlags"
    Option "BlankTime"   "30"
    Option "StandbyTime" "30"
    Option "SuspendTime" "30"
    Option "OffTime"     "30"
EndSection
```

X reads these files only when it starts: log out of X and start it again to apply a change.
`xset q` shows the screen saver and power settings X is using now.

You rarely need a complete `xorg.conf`. If you do, `Xorg -configure`, run as root while X isn't
running, probes the hardware and writes one to `xorg.conf.new` in root's home directory. Copy it to
`/etc/X11/xorg.conf` to use it.

## Keyboard layout

`localectl` sets the keyboard layout for X:

```bash
localectl set-x11-keymap <layout> [model] [variant] [options]
```

For a German keyboard without dead keys, with Caps Lock as an extra Ctrl:

```bash
localectl set-x11-keymap de pc105 nodeadkeys ctrl:nocaps
```

It writes `/etc/X11/xorg.conf.d/00-keyboard.conf`, and also sets the console keymap to the closest
match (add `--no-convert` to leave the console alone). These list the names you can use:

```bash
localectl list-x11-keymap-layouts
localectl list-x11-keymap-variants de
localectl list-x11-keymap-options
```

You can write the same file by hand instead. `localectl` rewrites it each time, so use one or the
other:

```conf
# /etc/X11/xorg.conf.d/00-keyboard.conf
Section "InputClass"
    Identifier "system-keyboard"
    MatchIsKeyboard "on"
    Option "XkbLayout"  "de"
    Option "XkbModel"   "pc105"
    Option "XkbVariant" "nodeadkeys"
    Option "XkbOptions" "ctrl:nocaps"
EndSection
```

For two layouts, list both and pick a key to switch between them, such as
`Option "XkbLayout" "us,de"` and `Option "XkbOptions" "grp:alt_shift_toggle"`. Separate several
options with commas.

To try a layout in the running session only, use `setxkbmap` (`lin setxkbmap` if it's missing):

```bash
setxkbmap -layout us,de -option grp:alt_shift_toggle
```

`-option` adds to the options already set. `setxkbmap -option` with nothing after it clears them.

## Touchpad and mouse

`xf86-input-libinput` drives keyboards, mice and touchpads. Its options go in an `InputClass`
section. This one turns on tap-to-click and natural scrolling for touchpads, and keeps the touchpad
quiet while you type:

```conf
# /etc/X11/xorg.conf.d/30-touchpad.conf
Section "InputClass"
    Identifier "touchpad"
    MatchIsTouchpad "on"
    MatchDriver "libinput"
    Option "Tapping" "on"
    Option "NaturalScrolling" "on"
    Option "DisableWhileTyping" "on"
EndSection
```

Pointer speed has two options:

- `AccelProfile`: `adaptive` (speed depends on how fast you move), `flat` (no acceleration) or
  `custom`
- `AccelSpeed`: a number from `-1` (slowest) to `1` (fastest), for the `adaptive` and `flat`
  profiles

For a mouse, put them in a section with `MatchIsPointer "on"` instead of `MatchIsTouchpad`.
`man 4 libinput` lists every option (plain `man libinput` opens the page for the `libinput`
command-line tool).

`xinput` (`lin xinput`) tries settings live, without restarting X. Find the device's ID, list its
properties, then change one:

```bash
xinput list
xinput list-props <id>
xinput set-prop <id> "libinput Tapping Enabled" 1
xinput set-prop <id> "libinput Accel Speed" 0.5
```

The change lasts until X stops. When you like it, put the matching option in a file in
`/etc/X11/xorg.conf.d/`.

## Monitors

`xrandr` (`lin xrandr`) shows and changes the monitor setup while X runs. On its own it lists each
output (a port on the card, such as `HDMI-1` or `DP-1`), whether something is connected, and the
modes the monitor offers. The names depend on the driver, so use the ones it prints.

```bash
xrandr
xrandr --output HDMI-1 --mode 1920x1080 --rate 60     # resolution and refresh rate
xrandr --output HDMI-1 --auto --right-of DP-1         # second monitor to the right
xrandr --output DP-1 --primary                        # mark as the primary monitor
xrandr --output HDMI-1 --off                          # turn one off
```

`--auto` picks the monitor's preferred mode and turns the output on.

**Add a missing mode.** If the monitor supports a resolution that isn't in the list, calculate its
timings with `cvt` (from `libxcvt`, which comes with `xorg-server`):

```bash
cvt 2560 1440 60
```

It prints a line starting with `Modeline "2560x1440_60.00"`. Give `xrandr --newmode` that name and
the numbers after it, then add the mode to the output and switch to it:

```bash
xrandr --newmode "2560x1440_60.00" <numbers from cvt>
xrandr --addmode HDMI-1 2560x1440_60.00
xrandr --output HDMI-1 --mode 2560x1440_60.00
```

If the monitor goes blank, it can't show that mode: `xrandr --output HDMI-1 --auto` switches back.

**Make it stick.** `xrandr` changes last until X stops. If you start X with `startx`, put the
`xrandr` line in `~/.xinitrc` before the `exec` line, because nothing after `exec` runs:

```bash
xrandr --output DP-1 --auto --output HDMI-1 --auto --right-of DP-1
exec i3
```

`~/.xinitrc` is only read by `startx`. To set the layout for a display manager's login screen and
every session, use `Monitor` sections in `/etc/X11/xorg.conf.d/`. X applies a section to the output
whose name matches its `Identifier`:

```conf
# /etc/X11/xorg.conf.d/10-monitors.conf
Section "Monitor"
    Identifier "DP-1"
    Option "Primary" "true"
    Option "PreferredMode" "2560x1440"
EndSection

Section "Monitor"
    Identifier "HDMI-1"
    Option "RightOf" "DP-1"
EndSection
```

`Option "Disable" "true"` keeps an output off. A custom mode goes in the section as the whole
`Modeline` line from `cvt`, with its name in `PreferredMode`. These options need a driver that
supports RandR 1.2; `man xorg.conf` marks them.

Xfce has its own display settings, which it applies when you log in. If you use Xfce, set up your
monitors there.

## NVIDIA

The open source `xf86-video-nouveau` driver configures itself like the others. For NVIDIA's
proprietary driver:

```bash
lin NVIDIA
```

The module name is in capitals. It builds NVIDIA's kernel module against the kernel source in
`/usr/src/linux`, and installs the X driver, NVIDIA's OpenGL, Vulkan and CUDA libraries,
`nvidia-smi` and `nvidia-xconfig`. `nvidia-settings`, the graphical settings tool, is built only if
you say yes to GTK+ 3 when `lin` asks.

It also:

- writes `blacklist nouveau` to `/usr/lib/modprobe.d/nvidia.conf`, so the kernel doesn't load the
  nouveau driver. That takes effect at the next boot, so reboot after the first install.
- puts two files in `/usr/share/X11/xorg.conf.d/` that tell X to use the `nvidia` driver. You don't
  need an `xorg.conf`.

`nvidia-xconfig` writes a complete `/etc/X11/xorg.conf` for the NVIDIA driver. You normally don't
need it; if X stops starting after you ran it, move that file out of the way.

Use one NVIDIA driver, not both: don't install `xf86-video-nouveau` next to `NVIDIA`. To go back to
nouveau, remove the proprietary driver with `lrm NVIDIA` and reboot.

**After a kernel update.** After installing a kernel, `lin linux` reinstalls `kernel-reqs`, which
recompiles the installed modules that have to match the kernel, `NVIDIA` among them. It carries on
if one of them fails, so if X doesn't start after you reboot into the new kernel, rebuild the driver
yourself:

```bash
lin -c NVIDIA
```

The build stops if the kernel was compiled with a different GCC version from the one installed
now. Rebuild the kernel with `lin linux`, reboot, then run `lin -c NVIDIA` again.

`NVIDIA-390xx` is the legacy driver for older cards. `kernel-reqs` doesn't rebuild it, so run
`lin -c NVIDIA-390xx` after every kernel update.

## Troubleshooting

### Find the log

Lunar's X server is built with the setuid wrapper (`lin` asks when it builds `xorg-server`; the
default is yes) and with systemd-logind support. When you run `startx` from a console and the
graphics driver uses kernel modesetting, the wrapper drops root and X runs as you. Its log is then
`~/.local/share/xorg/Xorg.0.log`.

When X runs as root, the log is `/var/log/Xorg.0.log`. If you're not sure which applies, look in
both. The log from the run before is next to it as `Xorg.0.log.old`.

### Read the log

Lines marked `(EE)` are errors and `(WW)` are warnings. To see only those:

```bash
grep -E '\(EE\)|\(WW\)' ~/.local/share/xorg/Xorg.0.log
```

### Black screen, or X won't start

Usually the video driver is wrong or missing. Check the log for the driver X tried to load, and
compare it with the [video driver table](/docs/installation/desktop-environments#video-driver).

If the screen goes black at boot, before X starts, add `nomodeset` to the kernel command line once
from the boot menu (see [boot parameters](/docs/installation/advanced/kernel-parameters)). That
gets you a text console to fix the driver from. Don't leave it set: it stops the kernel's graphics
drivers, which X's drivers rely on.

### Keyboard or mouse don't work in X

`xf86-input-libinput` is probably missing. It's an optional dependency of `XOrg7`, so you don't
have it if you said no when `lin` asked. Install it and start X again:

```bash
lin xf86-input-libinput
```

### Get back to a console

Press Ctrl+Alt+F2 to switch to another text console, log in and fix things from there. Ctrl+Alt+F1
and the other function keys switch between consoles too.

Ctrl+Alt+Backspace doesn't stop X by default. To turn it on, add `terminate:ctrl_alt_bksp` to your
keyboard options, for example `Option "XkbOptions" "ctrl:nocaps,terminate:ctrl_alt_bksp"` in
`00-keyboard.conf`.

## See also

- [Setting up a desktop](/docs/installation/desktop-environments): installing X, video drivers,
  desktops and display managers
- [XOrg 7 Setup Guide (2006)](/docs/installation/archive/xorg7-setup): the guide from Lunar's move
  to the modular X server, kept as history
- `man xorg.conf`: every section and option in the configuration files
- `man 4 libinput`: the input driver's options and properties
- `man xrandr`: all of `xrandr`'s options
