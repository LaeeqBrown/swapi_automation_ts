# Use the official Playwright image matching the project's Playwright version.
FROM mcr.microsoft.com/playwright:v1.65.1-noble

# Set the working directory inside the container
WORKDIR /app

# Copy package files first to leverage Docker layer caching
COPY package*.json ./

# Install dependencies cleanly without re-downloading browsers
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN npm ci

# Copy the rest of your TypeScript framework files
COPY . .

# Default command to execute tests
CMD ["npx", "playwright", "test"]