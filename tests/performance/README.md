# Performance Tests

This directory contains performance comparison tests for different Firecrawl crawling approaches.

## Test Files

### `sync-crawl.js`
Tests synchronous crawling approach using Firecrawl's blocking API calls. This test demonstrates:
- Sequential page processing
- Blocking API calls with immediate results
- Error handling for synchronous operations
- Performance metrics for sync approach

**Make Command:** `make test-sync`

### `async-crawl.js`
Tests asynchronous crawling approach using Firecrawl's non-blocking API calls. This test demonstrates:
- Concurrent page processing
- Promise-based API calls with polling
- Real-time progress monitoring
- Performance metrics for async approach

**Make Command:** `make test-async`

### `performance-comparison.js`
Comprehensive performance comparison between sync and async approaches. This test:
- Runs both sync and async tests side by side
- Measures execution time, memory usage, and throughput
- Provides detailed performance analysis
- Generates comparison reports

**Make Command:** `make test-performance`

## Purpose

These tests help evaluate:
- Which crawling approach is more efficient for different use cases
- Performance characteristics of blocking vs non-blocking operations
- Resource utilization patterns
- Optimal strategies for large-scale crawling operations

## Usage

Run individual tests:
```bash
make test-sync
make test-async
make test-performance
```

Run all performance tests:
```bash
make test-sync && make test-async && make test-performance
```
