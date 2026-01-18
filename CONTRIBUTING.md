# Contributing to CueMe App

Thank you for your interest in contributing to CueMe App! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/cueme-app.git`
3. Create a feature branch: `git checkout -b feat/your-feature-name`
4. Make your changes
5. Test your changes thoroughly
6. Commit your changes following our commit conventions
7. Push to your fork: `git push origin feat/your-feature-name`
8. Create a Pull Request

## Development Setup

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build
```

## Code Style

- Follow existing code style and conventions
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and concise

## Security Guidelines

When contributing to this Electron application, always follow security best practices:

- Never disable `contextIsolation`
- Never enable `nodeIntegration` in renderer processes
- Always validate IPC messages
- Use `shell.openExternal()` for external links
- Keep dependencies up to date

## Testing

Before submitting a PR:

1. Test the application on your platform
2. Verify all features work as expected
3. Check for console errors
4. Test with `cue-console` running and not running

## Pull Request Guidelines

- Provide a clear description of the changes
- Reference any related issues
- Include screenshots for UI changes
- Ensure all tests pass
- Follow the PR template

## Commit Message Convention

Use conventional commits format:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

Example: `feat: add system tray notification support`

## Questions?

Feel free to open an issue for any questions or concerns.

## License

By contributing, you agree that your contributions will be licensed under the Apache-2.0 License.
