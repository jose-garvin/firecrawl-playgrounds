# Firecrawl2 Testing Playground Makefile
# This Makefile provides convenient commands to test Firecrawl2 features

.PHONY: help build up down shell install update-deps test-sync test-async test-websocket test-all clean logs

# Default target
help: ## Show this help message
	@echo "Firecrawl2 Testing Playground"
	@echo "============================="
	@echo ""
	@echo "Available commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "Environment Setup:"
	@echo "  Make sure to set FIRECRAWL_API_KEY in your .env file"
	@echo "  Example: echo 'FIRECRAWL_API_KEY=fc-your-api-key-here' > .env"

# Docker commands
build: ## Build the Docker container
	docker-compose build

up: ## Start the Docker container
	docker-compose up -d

down: ## Stop and remove the Docker container
	docker-compose down

shell: ## Open a shell in the running container
	docker-compose exec firecrawl-test /bin/bash

logs: ## Show container logs
	docker-compose logs -f firecrawl-test

# Setup commands
install: up ## Install dependencies in the container
	docker-compose exec firecrawl-test npm install

update-deps: up ## Update all dependencies to latest versions
	@echo "🔄 Updating all dependencies..."
	docker-compose exec firecrawl-test npm update
	@echo "✅ Dependencies updated!"

setup: install ## Complete setup (install dependencies)
	@echo "✅ Setup complete! Make sure to set your FIRECRAWL_API_KEY in .env file"

# Test commands
test-sync: up ## Run sync crawl tests
	@echo "🚀 Running Firecrawl Sync Crawl Tests..."
	docker-compose exec firecrawl-test npm run test:sync

test-async: up ## Run async crawl tests
	@echo "🚀 Running Firecrawl Async Crawl Tests..."
	docker-compose exec firecrawl-test npm run test:async

test-websocket: up ## Run WebSocket crawl tests
	@echo "🚀 Running Firecrawl WebSocket Crawl Tests..."
	docker-compose exec firecrawl-test npm run test:websocket

test-websocket-debug: up ## Run WebSocket debug tests with multiple URLs
	@echo "🔍 Running Firecrawl WebSocket Debug Tests..."
	docker-compose exec firecrawl-test node tests/websocket/websocket-debug.js

test-websocket-workaround: up ## Run WebSocket tests with workaround for sync issues
	@echo "🔧 Running Firecrawl WebSocket Workaround Tests..."
	docker-compose exec firecrawl-test node tests/websocket/websocket-workaround.js

test-websocket-bug: up ## Run minimal WebSocket bug demonstration
	@echo "🐛 Running Firecrawl WebSocket Bug Demonstration..."
	docker-compose exec firecrawl-test node tests/websocket/websocket-bug-demo.js

test-performance: up ## Run performance comparison test
	@echo "🚀 Running Firecrawl Performance Comparison Test..."
	docker-compose exec firecrawl-test npm run test:performance

test-waitfor-scrape: up ## Run waitfor scrape test
	@echo "🚀 Running Firecrawl Waitfor Scrape Test..."
	docker-compose exec firecrawl-test npm run test:waitfor-scrape

test-waitfor-crawl: up ## Run waitfor crawl test
	@echo "🚀 Running Firecrawl Waitfor Crawl Test..."
	docker-compose exec firecrawl-test npm run test:waitfor-crawl

test-waitfor-bmo: up ## Run waitfor BMO test
	@echo "🚀 Running Firecrawl Waitfor BMO Test..."
	docker-compose exec firecrawl-test npm run test:waitfor-bmo

test-waitfor-all: up ## Run all waitfor tests
	@echo "🚀 Running All Firecrawl Waitfor Tests..."
	docker-compose exec firecrawl-test npm run test:waitfor-all

test-document-parsing: up ## Run document parsing test (Excel file)
	@echo "📄 Running Firecrawl Document Parsing Test..."
	docker-compose exec firecrawl-test npm run test:document-parsing

recover-crawl-data: up ## Recover crawl data from Firecrawl using jobId (usage: make recover-crawl-data JOB_ID=abc123)
	@if [ -z "$(JOB_ID)" ]; then \
		echo "❌ Error: JOB_ID is required"; \
		echo "Usage: make recover-crawl-data JOB_ID=<jobId>"; \
		echo "Example: make recover-crawl-data JOB_ID=abc123def456"; \
		exit 1; \
	fi
	@echo "🔍 Recovering crawl data from Firecrawl..."
	@echo "Job ID: $(JOB_ID)"
	docker-compose exec -e JOB_ID=$(JOB_ID) firecrawl-test npm run recover-crawl-data $(JOB_ID)

test-websocket-all: up ## Run all websocket tests
	@echo "🚀 Running All Firecrawl WebSocket Tests..."
	docker-compose exec firecrawl-test npm run test:websocket-all

test-all: up ## Run all crawl tests
	@echo "🚀 Running All Firecrawl Tests..."
	docker-compose exec firecrawl-test npm run test:all
	@echo ""
	@echo "🎉 All tests completed!"

# Development commands
dev-shell: up install ## Start container and open shell for development
	@echo "🔧 Development environment ready!"
	@echo "Run 'make shell' to open a shell in the container"

# Utility commands
clean: down ## Clean up containers and volumes
	docker-compose down -v
	docker system prune -f

status: ## Show container status
	docker-compose ps

# Environment setup
env-example: ## Create example .env file
	@echo "Creating .env.example file..."
	@echo "FIRECRAWL_API_KEY=fc-your-api-key-here" > .env.example
	@echo "✅ Created .env.example file"
	@echo "Copy it to .env and add your actual API key"

# Quick start
quick-start: env-example build up install ## Quick start setup
	@echo "🚀 Quick start completed!"
	@echo ""
	@echo "Next steps:"
	@echo "1. Copy .env.example to .env and add your Firecrawl API key"
	@echo "2. Run 'make test-sync' to test sync crawling"
	@echo "3. Run 'make test-async' to test async crawling"
	@echo "4. Run 'make test-websocket' to test WebSocket crawling"
	@echo "5. Run 'make test-all' to run all tests"
