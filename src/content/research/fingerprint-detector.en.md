## Introduction

Even without signing in, a browser can be recognised by details such as its screen size, fonts and graphics rendering. Fingerprint Detector is a web tool that lets you see this browser fingerprint for yourself.

## Features

- **Fingerprint collection**: Canvas, WebGL and audio differences, plus hardware, screen and font details
- **Trackability score**: how unusual each value is
- **Tamper detection**: signs of tools that falsify browser information
- **IP analysis**: VPN, proxy and Tor detection, a risk score and approximate location
- **Terminal support**: look up IP information with `curl`

## Technology stack

- **Web**: Next.js 16, TypeScript, Tailwind CSS 4
- **Fingerprinting**: FingerprintJS and a custom tamper detector
- **IP analysis**: ProxyCheck.io, ip-api.com
- **Map**: Leaflet, OpenStreetMap
