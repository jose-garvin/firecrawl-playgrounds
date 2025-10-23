# WebSocket Tests

This directory contains WebSocket-based crawling implementations and debugging tools for Firecrawl.

## Test Files

### `websocket-crawl.js`
Basic WebSocket implementation for real-time crawling. This test demonstrates:
- WebSocket connection establishment
- Real-time crawl progress monitoring
- Event-driven crawling updates
- Basic error handling

**Make Command:** `make test-websocket`

### `websocket-debug.js`
Advanced debugging tool for WebSocket connections. This test provides:
- Multiple URL testing capabilities
- Detailed connection logging
- Connection state monitoring
- Troubleshooting information

**Make Command:** `make test-websocket-debug`

### `websocket-workaround.js`
Workaround implementation for WebSocket synchronization issues. This test:
- Addresses common WebSocket timing problems
- Implements retry mechanisms
- Provides fallback strategies
- Demonstrates robust WebSocket handling

**Make Command:** `make test-websocket-workaround`

### `websocket-bug-demo.js`
Minimal reproduction of WebSocket bugs. This test:
- Demonstrates specific WebSocket issues
- Provides minimal test cases for bug reporting
- Shows problematic patterns to avoid
- Helps with debugging and issue reproduction

**Make Command:** `make test-websocket-bug`

## Purpose

These tests help with:
- Understanding WebSocket-based crawling patterns
- Debugging connection and synchronization issues
- Implementing robust real-time crawling solutions
- Identifying and working around WebSocket limitations

## Usage

Run individual tests:
```bash
make test-websocket
make test-websocket-debug
make test-websocket-workaround
make test-websocket-bug
```

Run all WebSocket tests:
```bash
make test-websocket-all
```

## Common Issues

- **Connection timeouts**: Use `websocket-workaround.js` for retry mechanisms
- **Synchronization problems**: Check `websocket-debug.js` for detailed logging
- **Bug reproduction**: Use `websocket-bug-demo.js` for minimal test cases
