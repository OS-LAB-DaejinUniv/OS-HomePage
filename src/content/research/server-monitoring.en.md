## Introduction

A Python program that helps us notice server problems early. It runs continuously, checks resource usage and sends messages through a webhook.

## Alert settings

| Item           | Default         |
| -------------- | --------------- |
| CPU            | 80%             |
| Memory         | 85%             |
| Disk           | 80%             |
| Check interval | 60 seconds      |
| Daily summary  | 09:00 every day |

Each item alerts at most once a day to avoid repeated messages. Thresholds and intervals can be changed in the settings file.

## Technology stack

Python, psutil, schedule
