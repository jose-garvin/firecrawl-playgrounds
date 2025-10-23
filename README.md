# Firecrawl Playgrounds

A comprehensive testing playground for Firecrawl2 API featuring various crawling strategies, performance comparisons, and WebSocket implementations. This repository contains test suites to evaluate different approaches to web crawling and scraping using the Firecrawl service.

## Purpose

This playground is designed to:
- Test and compare synchronous vs asynchronous crawling approaches
- Evaluate WebSocket-based real-time crawling implementations
- Benchmark performance across different crawling strategies
- Demonstrate waitfor functionality for dynamic content handling
- Provide debugging tools for WebSocket connection issues

## Quick Start

1. **Setup Environment**
   ```bash
   make quick-start
   ```

2. **Configure API Key**
   ```bash
   cp .env.example .env
   # Edit .env and add your FIRECRAWL_API_KEY
   ```

3. **Run Tests**
   ```bash
   make test-all
   ```

## Available Make Commands

### Setup Commands
- `make quick-start` - Complete setup with environment file creation
- `make setup` - Install dependencies in container
- `make install` - Install npm dependencies
- `make build` - Build Docker container
- `make up` - Start Docker container
- `make down` - Stop Docker container

### Test Commands
- `make test-all` - Run all tests
- `make test-sync` - Run synchronous crawl tests
- `make test-async` - Run asynchronous crawl tests
- `make test-performance` - Run performance comparison tests
- `make test-websocket` - Run WebSocket crawl tests
- `make test-websocket-all` - Run all WebSocket tests
- `make test-waitfor-all` - Run all waitfor tests

### Individual Test Categories
- `make test-websocket-debug` - WebSocket debugging tests
- `make test-websocket-workaround` - WebSocket workaround tests
- `make test-websocket-bug` - WebSocket bug demonstration
- `make test-waitfor-scrape` - Waitfor scrape tests
- `make test-waitfor-crawl` - Waitfor crawl tests
- `make test-waitfor-map` - Waitfor map tests
- `make test-waitfor-bmo` - Waitfor BMO tests

### Development Commands
- `make shell` - Open shell in running container
- `make dev-shell` - Start container and open development shell
- `make logs` - Show container logs
- `make status` - Show container status
- `make clean` - Clean up containers and volumes

## Test Structure

- **`tests/performance/`** - Performance comparison tests between sync/async approaches
- **`tests/websocket/`** - WebSocket-based crawling implementations and debugging
- **`tests/waitfor/`** - Tests for handling dynamic content with waitfor functionality

## Requirements

- Docker and Docker Compose
- Firecrawl API key
- Node.js (handled via Docker)

## Environment Variables

Create a `.env` file with:
```
FIRECRAWL_API_KEY=fc-your-api-key-here
```
