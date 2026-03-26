# Docker Testing Guide - Enhanced Test Suite

> Reference note: this document is kept for future Docker/testing reference. Verify commands and paths against the current Laravel `php-backend` and root `docker-compose.dev.yml` setup before treating it as the primary workflow.

This guide explains how to run the enhanced test suite using Docker with hot reload capabilities for continuous testing and development.

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Docker Compose available
- At least 4GB RAM available for Docker

### 1. Start Test Watch Mode (Hot Reload)
```powershell
# PowerShell
.\scripts\run-tests-docker-simple.ps1 -Mode watch

# Or with rebuild
.\scripts\run-tests-docker-simple.ps1 -Mode watch -Build
```

### 2. Run Coverage Tests
```powershell
.\scripts\run-tests-docker-simple.ps1 -Mode coverage
```

### 3. Run Performance Tests
```powershell
.\scripts\run-tests-docker-simple.ps1 -Mode performance
```

### 4. Run All Tests
```powershell
.\scripts\run-tests-docker-simple.ps1 -Mode all
```

### 5. Clean Up
```powershell
.\scripts\run-tests-docker-simple.ps1 -Mode clean
```

## 📁 Docker Configuration Files

### `docker-compose.test.yml`
- **test-server**: Main test container with hot reload
- **test-runner**: Coverage and continuous testing
- **test-performance**: Performance and stress testing
- **test-db**: SQLite in-memory database for tests

### `server/Dockerfile.test`
- Lightweight Node.js 18 Alpine image
- Optimized for testing with hot reload
- Includes all necessary testing dependencies
- Non-root user for security

### `server/jest.docker.config.js`
- Docker-optimized Jest configuration
- Enhanced file watching for Docker volumes
- Coverage and test result output to mounted volumes

## 🔥 Hot Reload Features

### File Watching
- **Volume Mounts**: Source code is mounted from host to container
- **Polling**: Uses `CHOKIDAR_USEPOLLING=1` for cross-platform compatibility
- **Instant Updates**: Tests re-run automatically when files change

### Test Categories
- **Unit Tests**: Fast, isolated component tests
- **Integration Tests**: Service and API integration tests
- **E2E Tests**: End-to-end workflow tests
- **Performance Tests**: Load and stress testing

### Continuous Testing
- **Watch Mode**: `npm run test:watch` with Jest
- **Coverage Mode**: `npm run test:watch:coverage` for live coverage
- **Performance Mode**: Dedicated performance testing container

## 🧪 Test Execution Modes

### Watch Mode (Default)
```bash
# Start with hot reload
docker-compose -f docker-compose.test.yml --profile test up test-server

# View logs
docker-compose -f docker-compose.test.yml --profile test logs -f test-server

# Stop
docker-compose -f docker-compose.test.yml down
```

### Coverage Mode
```bash
# Run with coverage
docker-compose -f docker-compose.test.yml --profile test up test-runner

# View coverage report
# Open coverage/lcov-report/index.html in browser
```

### Performance Mode
```bash
# Run performance tests
docker-compose -f docker-compose.test.yml --profile test up test-performance

# View performance reports
# Check performance-reports/ directory
```

## 📊 Test Output and Reports

### Coverage Reports
- **HTML**: `coverage/lcov-report/index.html`
- **LCOV**: `coverage/lcov.info`
- **JSON**: `coverage/coverage-final.json`
- **Cobertura**: `coverage/cobertura-coverage.xml`

### Test Results
- **JUnit XML**: `test-results/junit.xml`
- **Console Output**: Real-time in container logs
- **Performance Data**: `performance-reports/` directory

### Logs and Debugging
```bash
# View all logs
docker-compose -f docker-compose.test.yml --profile test logs

# View specific service logs
docker-compose -f docker-compose.test.yml --profile test logs test-server

# Follow logs in real-time
docker-compose -f docker-compose.test.yml --profile test logs -f test-server
```

## 🛠️ Advanced Usage

### Custom Test Patterns
```bash
# Run specific test files
docker exec -it invo-test-server-1 npm run test -- --testPathPattern="controllers"

# Run tests matching pattern
docker exec -it invo-test-server-1 npm run test -- --testNamePattern="Invoice"

# Run with specific Jest config
docker exec -it invo-test-server-1 npm run test -- --config=jest.docker.config.js
```

### Environment Variables
```bash
# Set test environment
docker-compose -f docker-compose.test.yml --profile test up \
  -e TEST_DEBUG=true \
  -e TEST_VERBOSE=true \
  -e NODE_ENV=test
```

### Debug Mode
```bash
# Start with debug enabled
.\scripts\run-tests-docker-simple.ps1 -Mode watch -Debug

# Or manually
docker-compose -f docker-compose.test.yml --profile test up \
  -e TEST_DEBUG=true \
  test-server
```

## 🔧 Troubleshooting

### Common Issues

#### Docker Not Running
```bash
# Check Docker status
docker info

# Start Docker Desktop
# Ensure Docker service is running
```

#### Port Conflicts
```bash
# Check what's using port 5001
netstat -ano | findstr :5001

# Kill process or change port in docker-compose.test.yml
```

#### Permission Issues
```bash
# Clean up and rebuild
.\scripts\run-tests-docker-simple.ps1 -Mode clean
.\scripts\run-tests-docker-simple.ps1 -Mode watch -Build
```

#### Memory Issues
```bash
# Increase Docker memory limit in Docker Desktop
# Recommended: 4GB+ for testing
```

### Performance Optimization

#### Container Resources
```yaml
# In docker-compose.test.yml
services:
  test-server:
    deploy:
      resources:
        limits:
          memory: 2G
          cpus: '1.0'
```

#### Jest Configuration
```javascript
// In jest.docker.config.js
maxWorkers: '50%',  // Use 50% of available CPU cores
testTimeout: 60000,  // 60 second timeout
```

## 📈 Monitoring and Metrics

### Container Health
```bash
# Check container status
docker-compose -f docker-compose.test.yml --profile test ps

# View resource usage
docker stats
```

### Test Performance
```bash
# Run performance tests
.\scripts\run-tests-docker-simple.ps1 -Mode performance

# View performance metrics
docker-compose -f docker-compose.test.yml --profile test logs test-performance
```

### Coverage Trends
```bash
# Generate coverage report
.\scripts\run-tests-docker-simple.ps1 -Mode coverage

# View coverage trends over time
# Check coverage/ directory for historical data
```

## 🚀 CI/CD Integration

### GitHub Actions
```yaml
# .github/workflows/test.yml
- name: Run Tests with Docker
  run: |
    docker-compose -f docker-compose.test.yml --profile test up \
      --abort-on-container-exit \
      --exit-code-from test-runner
```

### Local CI
```bash
# Run tests in CI mode
docker-compose -f docker-compose.test.yml --profile test up \
  --abort-on-container-exit \
  --exit-code-from test-runner
```

## 📚 Additional Resources

### Scripts
- `scripts/run-tests-docker-simple.ps1`: PowerShell test runner
- `scripts/run-tests.ps1`: Enhanced PowerShell test runner
- `scripts/run-tests.sh`: Bash test runner (Linux/macOS)

### Configuration
- `server/jest.config.js`: Base Jest configuration
- `server/jest.docker.config.js`: Docker-optimized Jest config
- `server/tests/setup.ts`: Global test setup

### Documentation
- `server/docs/TESTING_README.md`: Backend testing guide
- `server/docs/ENHANCED_TESTING_README.md`: Enhanced testing guide
- `server/docs/TESTING_INFRASTRUCTURE_SETUP_GUIDE.md`: Setup guide

## 🎯 Best Practices

### Development Workflow
1. **Start watch mode** for continuous testing
2. **Make code changes** - tests run automatically
3. **View results** in real-time
4. **Check coverage** periodically
5. **Run performance tests** before deployment

### Testing Strategy
1. **Unit tests** for business logic
2. **Integration tests** for services
3. **E2E tests** for workflows
4. **Performance tests** for scalability
5. **Coverage targets** (90%+ for critical paths)

### Docker Best Practices
1. **Use multi-stage builds** for production
2. **Mount volumes** for development
3. **Health checks** for container monitoring
4. **Resource limits** for performance
5. **Security** with non-root users

## 🆘 Support

### Getting Help
- Check container logs for errors
- Verify Docker and Docker Compose versions
- Ensure sufficient system resources
- Review test configuration files

### Debugging
- Enable debug mode with `-Debug` flag
- Check container health status
- Monitor resource usage
- Review Jest configuration

---

**Happy Testing! 🧪✨**
