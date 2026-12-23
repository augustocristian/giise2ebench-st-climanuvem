#!/usr/bin/env bash
# Deploys the ClimaNuvem SUT with Docker Compose. All GIISE2EBench demonstrators share this interface.
# Documentation: https://github.com/augustocristian/giise2ebench#deployment-of-the-suts
#
# Usage: ./deploy.sh [up|down|logs|build|images|fetch] [--no-build]
#   up       fetch the SUT if needed, build, start and wait until it answers (default)
#   down     stop the SUT and delete its data
#   logs     print the logs of the SUT
#   build    build the images of the SUT
#   images   list the images built by "build"
#   fetch    download the SUT again (only for SUTs that are not committed)

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

# ── SUT configuration (the only block that differs between demonstrators) ────
PROJECT="climanuvem-test"
URL="http://localhost:5173"
COMPOSE_ARGS=(--env-file testselenium-java/test.env -f sut/backend/docker-compose.yml -f sut/backend/docker-compose.dev.override.yml -f testselenium-java/docker-compose.test.override.yml)
SERVICES=(db firebase-emulator backend frontend)
IMAGES=(climanuvem-backend:test climanuvem-frontend:test climanuvem-firebase-emulator:test)
is_ready() {
    curl -sf -o /dev/null http://localhost:8000/api/v1/ping \
        && curl -sf -o /dev/null "$URL" \
        && curl -sf -o /dev/null http://localhost:9099
}
# WITH_OLLAMA=true also starts the real image-analysis worker (downloads the model).
if [ "${WITH_OLLAMA:-false}" = "true" ]; then
    COMPOSE_ARGS+=(-f testselenium-java/docker-compose.ollama-test.yml)
fi
sut_present() { [ -f sut/backend/docker-compose.yml ]; }
fetch_sut() {
    if ! sut_present; then echo "ERROR: sut/backend/docker-compose.yml not found." >&2; exit 1; fi
}

# The suites read their accounts from accounts.local.csv: create them in the Firebase Auth emulator.
after_up() {
    local api="http://localhost:9099/identitytoolkit.googleapis.com/v1"
    local password="Test-pass-123" role email body response local_id file
    for role in login_user profile_user; do
        email="$role@example.test"
        body="{\"email\":\"$email\",\"password\":\"$password\",\"returnSecureToken\":true}"
        response=$(curl -sf -X POST "$api/accounts:signUp?key=demo-api-key" -H 'Content-Type: application/json' -d "$body" \
            || curl -sf -X POST "$api/accounts:signInWithPassword?key=demo-api-key" -H 'Content-Type: application/json' -d "$body")
        local_id=$(echo "$response" | sed -n 's/.*"localId": *"\([^"]*\)".*/\1/p')
        # Only the emulator's admin endpoint ("Bearer owner") may set emailVerified.
        curl -sf -X POST "$api/projects/demo-climanuvem/accounts:update" -H 'Content-Type: application/json' \
            -H 'Authorization: Bearer owner' -d "{\"localId\":\"$local_id\",\"emailVerified\":true}" >/dev/null
    done
    for file in testselenium-java/src/test/resources testplaywright-csharp/Resources \
                testcypress-js/cypress/fixtures testpuppeteer-python/tests/resources; do
        file="$file/accounts.local.csv"
        # Never overwrite a file with your own (real) accounts.
        if [ -f "$file" ] && ! grep -q 'login_user@example\.test' "$file"; then continue; fi
        cat > "$file" <<CSV
role,email,password,verified,description
login_user,login_user@example.test,$password,true,Existing account for login tests
profile_user,profile_user@example.test,$password,true,Verified account for profile tests
unknown_user,missing@example.test,wrong-password,false,Non-existing account for negative login tests
CSV
    done
}

# ── Common to every demonstrator ─────────────────────────────────────────────
compose() { docker compose -p "$PROJECT" "${COMPOSE_ARGS[@]}" "$@"; }

COMMAND="up"
BUILD_FLAG="--build"
for arg in "$@"; do
    case "$arg" in
        up|down|logs|build|images|fetch) COMMAND="$arg" ;;
        --no-build) BUILD_FLAG="--no-build" ;;
        -h|--help) sed -n '2,11p' "deploy.sh" | sed 's/^# \{0,1\}//'; exit 0 ;;
        *) echo "Unknown argument: $arg (see ./deploy.sh --help)" >&2; exit 1 ;;
    esac
done

case "$COMMAND" in
    images) printf '%s\n' "${IMAGES[@]}" ;;
    fetch)  fetch_sut --force ;;
    build)  fetch_sut; compose build ;;
    logs)   if sut_present; then compose logs --no-color; fi ;;
    down)   if sut_present; then compose down -v --remove-orphans; fi ;;
    up)
        fetch_sut
        compose up -d "$BUILD_FLAG" ${SERVICES[@]+"${SERVICES[@]}"}
        echo "==> Waiting for the SUT ($URL)"
        SECONDS=0
        until is_ready; do
            if [ "$SECONDS" -ge 300 ]; then
                echo "ERROR: the SUT did not become ready within 5 minutes." >&2
                compose ps -a >&2
                compose logs --no-color --tail 100 >&2
                exit 1
            fi
            sleep 5
        done
        after_up
        echo "==> SUT ready after ${SECONDS}s: $URL"
        ;;
esac
