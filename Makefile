.PHONY: help install dev test lint build docker-up docker-down clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install all dependencies
	cd backend && npm install
	cd frontend && npm install
	npm install

dev: ## Start both backend and frontend in dev mode
	cd backend && npm run start:dev &
	cd frontend && npm run dev &
	wait

test: ## Run all tests
	cd backend && npm test
	cd frontend && npm test

test-backend: ## Run backend tests only
	cd backend && npm test

test-frontend: ## Run frontend tests only
	cd frontend && npm test

lint: ## Lint all code
	cd backend && npm run lint
	cd frontend && npm run lint

build: ## Build all projects
	cd backend && npm run build
	cd frontend && npm run build

docker-up: ## Start all Docker services
	docker compose -f docker/docker-compose.yml up -d

docker-up-prod: ## Start with production resource limits
	docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d

docker-down: ## Stop all Docker services
	docker compose -f docker/docker-compose.yml down

docker-down-prod: ## Stop production Docker services
	docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml down

migration-run: ## Run pending database migrations
	cd backend && npm run migration:run

migration-generate: ## Generate a new migration (usage: make migration-generate NAME=MigrationName)
	cd backend && npm run migration:generate -- $(NAME)

seed: ## Seed the database
	cd backend && npm run seed

backup: ## Backup the database
	cd database && powershell -File backup-db.ps1

restore: ## Restore the database (usage: make restore FILE=backups/backup.sql)
	cd database && powershell -File restore-db.ps1 -BackupFile $(FILE)

clean: ## Clean build artifacts
	rm -rf backend/dist frontend/dist backend/coverage frontend/coverage
