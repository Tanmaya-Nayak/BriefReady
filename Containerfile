# Podman/Containerfile for BriefReady XH-1 hackathon workspace
# Scoped to this project (XH-1). No product app code included yet.
FROM python:3.12-slim

LABEL project="briefready-xh1" \
      hackathon="XH-1" \
      purpose="dev-workspace"

WORKDIR /workspace

# Install uv for Python dependency management inside the container
RUN pip install --no-cache-dir uv

# Copy only dependency metadata first (better layer caching)
COPY pyproject.toml .python-version* ./
# Optional lock/README if present
COPY uv.lock* README.md* ./

# Sync dependencies when lock/project metadata is present
RUN if [ -f pyproject.toml ]; then uv sync --no-install-project --dev || true; fi

# Source will be mounted or copied during build-window development
COPY . .

CMD ["bash"]
