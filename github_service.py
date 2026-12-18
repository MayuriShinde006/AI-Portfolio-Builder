import os
import requests
from typing import Dict, Any, List

class GitHubService:
    """
    Service for fetching public GitHub profiles, repositories, commit velocity,
    stars, and language distribution via GitHub REST API.
    """

    def __init__(self, token: str = None):
        self.token = token or os.getenv("GITHUB_TOKEN", "")

    def fetch_user_repositories(self, username: str) -> List[Dict[str, Any]]:
        """
        Fetches public repositories for a given GitHub username from GitHub REST API.
        """
        if not username or not username.strip():
            return []

        clean_username = username.strip().lstrip('@')
        headers = {'User-Agent': 'AIPortfolioBuilder/1.0'}
        if self.token:
            headers['Authorization'] = f"token {self.token}"

        try:
            url = f"https://api.github.com/users/{clean_username}/repos?sort=updated&per_page=6"
            res = requests.get(url, headers=headers, timeout=6)
            if res.status_code == 200:
                raw_repos = res.json()
                parsed_repos = []
                for repo in raw_repos:
                    lang = repo.get('language') or 'Code'
                    parsed_repos.append({
                        "name": repo.get('name', 'Repository'),
                        "description": repo.get('description') or f"Public open-source repository by {clean_username}.",
                        "stars": repo.get('stargazers_count', 0),
                        "language": lang,
                        "tech": [lang, "GitHub"],
                        "html_url": repo.get('html_url', f"https://github.com/{clean_username}/{repo.get('name')}"),
                        "link": repo.get('html_url', f"https://github.com/{clean_username}/{repo.get('name')}")
                    })
                return parsed_repos
        except Exception as e:
            print(f"⚠️ [GitHub API Warning] Could not fetch repos for {clean_username}: {e}")

        return []
