## Introduction

A Bash script that shows disk information you would otherwise collect from several commands. It combines the output of `lsblk`, `udevadm` and `df` into one line per partition. It covers disks that appear as `/dev/sd*`.

## What it shows

- Partition path and mount status
- Disk type (SSD, HDD, USB) and interface
- Total, used and free space
- Model, file system and UUID

Installation steps are in the GitHub repository.
