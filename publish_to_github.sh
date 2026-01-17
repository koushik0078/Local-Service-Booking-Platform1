#!/bin/bash

# 1. Check if gh is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI ('gh') is not installed."
    echo "👉 Please install it by running: sudo apt install gh"
    exit 1
fi

# 2. Check if logged in
if ! gh auth status &> /dev/null; then
    echo "⚠️ You are not logged in to GitHub."
    echo "👉 Starting login process..."
    gh auth login
fi

# 3. Create repo if remote doesn't exist
if ! git remote | grep -q origin; then
    echo "🚀 Creating repository 'local-service-platform' on GitHub..."
    gh repo create "local-service-platform" --public --source=. --remote=origin
else
    echo "ℹ️ Remote 'origin' already exists."
fi

# 4. Push code
echo "⬆️ Pushing code to GitHub..."
git push -u origin main

echo "✅ Done! Project published to GitHub."
