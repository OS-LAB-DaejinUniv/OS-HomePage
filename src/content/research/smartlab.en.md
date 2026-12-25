## Introduction

SmartLab automates our lab. A wall pad at the entrance shows who is in and what is new, and records attendance when a member taps an ID card. Development began in May 2024, and version 2.0 of the wall pad followed in May 2026.

## Components

| Component       | Role                                                    | Technology                 |
| --------------- | ------------------------------------------------------- | -------------------------- |
| Wall pad screen | Shows presence and lab news                             | Next.js                    |
| Wall pad server | Handles check-ins, members and records                  | Node.js, Socket.IO, SQLite |
| Card reader     | Authenticates ID cards                                  | Arduino, PN532             |
| ID card         | Identifies members, stores usage history                | Java Card 3.0.5            |
| Companion app   | Card history, personal settings, web two-factor sign-in | Flutter                    |

## How it works

1. A member taps an ID card on the reader.
2. The reader and the card verify each other with a challenge-response exchange.
3. The server records the check-in or check-out and updates the screen immediately.
4. Any registered extension modules run next.

## Extension modules

Actions that follow a check-in or check-out can be added as modules, such as unlocking the door for the first arrival or turning off the lights after the last departure. Personal settings stored on the card decide which ones run.
