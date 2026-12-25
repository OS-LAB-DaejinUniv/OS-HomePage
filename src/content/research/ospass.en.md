## Introduction

OSPass is an authentication service we are building so members can sign in to lab services with an ID card instead of a password. It is based on the OAuth 2.0 authorization code flow.

## Development status

| Component                                                    | Status |
| ------------------------------------------------------------ | ------ |
| Card authentication, token issue and refresh, profile lookup | Built  |
| API to register services and redirect addresses              | Built  |
| API to register ID cards                                     | Built  |
| Security hardening and integration with real services        | To do  |

## Sign-in flow

1. The user starts signing in to a service.
2. The authentication server creates a challenge and passes it to the notification server.
3. The user taps their ID card on the phone.
4. The authentication server checks the card's response and issues an authorization code.
5. The service exchanges the code for an access token.

## Technology stack

- **Authentication server**: FastAPI
- **Data**: PostgreSQL, Redis
- **Notification delivery**: RabbitMQ
- **Authentication**: OAuth 2.0, JWT
- **Card encryption**: AES-128
