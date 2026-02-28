.PHONY: init init-reset up down logs

init:
	powershell -NoProfile -ExecutionPolicy Bypass -File scripts/init.ps1

init-reset:
	powershell -NoProfile -ExecutionPolicy Bypass -File scripts/init.ps1 -ResetData

up:
	docker compose --env-file .env.docker up -d --build --remove-orphans

down:
	docker compose --env-file .env.docker down

logs:
	docker compose --env-file .env.docker logs -f nginx backend reverb
