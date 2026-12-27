## Introduction

OneCard lets people sign in to a company's services with a single ID card. Lab members built it in August 2025 and published the code on GitHub.

## Sign-in flow

1. A user tries to sign in to a service connected to OneCard.
2. The authentication server sends a notification to their phone.
3. The user taps their ID card on the phone.
4. The server verifies the encrypted response from the card.
5. The user returns to the service through the OAuth 2.0 flow.

The card and the server derive a shared key with ECDH (P-256) and compare a challenge encrypted with that key. The server stores only the card's public key.

## Administration

- Permissions by member and department
- Registration of cards and connected services
- A dashboard of access statistics and errors

## Technology stack

- **Authentication server and admin pages**: FastAPI
- **Notification server**: Node.js
- **Data**: PostgreSQL, Redis
- **Deployment**: Docker Compose
